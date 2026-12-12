<?php

namespace App\Services\Overview;

use App\Enums\CampaignGoal;
use App\Models\Project;
use App\Repositories\AdInsightRepository;
use App\Support\LeadSummary;
use App\Support\MetricCalculator;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use Illuminate\Support\Collection;

/**
 * 整體概覽頁：全渠道總覽、依廣告目標的卡片、各媒體每日花費、每日轉換/CPA/CTR/CPC。
 * 頂部預算進度條是每頁共用的，在 Services/Report/ReportHeaderService。
 * web（Inertia 頁面）和 api（JSON）都呼叫這裡，邏輯只寫一次。
 */
class OverviewService
{
    /** 卡片順序（照參考報表） */
    private const CARD_ORDER = [
        CampaignGoal::Lead, CampaignGoal::Traffic, CampaignGoal::Message, CampaignGoal::Engagement,
        CampaignGoal::Reach, CampaignGoal::Search, CampaignGoal::Pmax, CampaignGoal::Video, CampaignGoal::Other,
    ];

    /** 花費趨勢圖的媒體分組：Meta 全部算一組，Google 依廣告類型分 */
    public const MEDIA = ['meta', 'search', 'pmax', 'video', 'other'];

    public function __construct(private readonly AdInsightRepository $insights) {}

    public function build(Project $project, CarbonImmutable $from, CarbonImmutable $to): array
    {
        $days = (int) $from->diffInDays($to) + 1;
        $prevTo = $from->subDay();
        $prevFrom = $prevTo->subDays($days - 1);

        $rows = $this->insights->sumByDateAndGoal($project, $from, $to);
        $summary = LeadSummary::fromRows($rows);
        $previous = LeadSummary::fromRows($this->insights->sumByDateAndGoal($project, $prevFrom, $prevTo));

        return [
            'period' => ['from' => $from->toDateString(), 'to' => $to->toDateString()],
            'previous_period' => ['from' => $prevFrom->toDateString(), 'to' => $prevTo->toDateString()],
            'summary' => $summary,
            'changes' => [
                'spend' => MetricCalculator::change($summary['spend'], $previous['spend']),
                'leads' => MetricCalculator::change($summary['leads'], $previous['leads']),
                'cpl' => $summary['cpl'] !== null && $previous['cpl'] !== null
                    ? MetricCalculator::change($summary['cpl'], $previous['cpl']) : null,
            ],
            'cards' => $this->cards($rows),
            'daily' => $this->daily($rows, $from, $to),
        ];
    }

    /** 每個有花費的廣告目標一張卡片 */
    private function cards(Collection $rows): array
    {
        return collect(self::CARD_ORDER)
            ->map(fn (CampaignGoal $goal) => [
                'goal' => $goal->value,
                'label' => $goal->label(),
                'metrics' => MetricCalculator::derive(LeadSummary::sum($rows->where('goal', $goal->value))),
            ])
            ->filter(fn (array $card) => $card['metrics']['spend'] > 0)
            ->values()
            ->all();
    }

    /**
     * 每日一列：各媒體花費（堆疊圖）+ 當日全渠道 CTR、CPC、總轉換、CPA（趨勢圖）。
     * 沒有資料的日期補 0（API 不回傳沒曝光的日子）。
     */
    private function daily(Collection $rows, CarbonImmutable $from, CarbonImmutable $to): array
    {
        $byDate = $rows->groupBy('date');

        return collect(CarbonPeriod::create($from, $to))
            ->map(function ($day) use ($byDate) {
                $date = $day->toDateString();
                $dayRows = $byDate->get($date, collect());
                $metrics = MetricCalculator::derive(LeadSummary::sum($dayRows));

                $spendByMedia = [];
                foreach (self::MEDIA as $media) {
                    $spendByMedia[$media] = round($dayRows->filter(fn ($r) => self::mediaOf($r) === $media)->sum('spend'), 2);
                }

                return ['date' => $date, 'spend' => $spendByMedia] + [
                    'total_spend' => round($metrics['spend'], 2),
                    'impressions' => $metrics['impressions'],
                    'clicks' => $metrics['clicks'],
                    'conversions' => $metrics['total_conversions'],
                    'cpa' => $metrics['cpa'],
                    'ctr' => $metrics['ctr'],
                    'cpc' => $metrics['cpc'],
                ];
            })
            ->all();
    }

    private static function mediaOf(object $row): string
    {
        if ($row->platform === 'meta') {
            return 'meta';
        }

        return in_array($row->goal, ['search', 'pmax', 'video'], true) ? $row->goal : 'other';
    }
}
