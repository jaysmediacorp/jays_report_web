<?php

namespace App\Repositories;

use App\Models\AdInsightDaily;
use App\Models\Project;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AdInsightRepository
{
    /** 可以直接加總的欄位（去重指標如觸及、GA4 使用者數不在這裡，要另外即時查） */
    public const SUM_COLUMNS = [
        'spend', 'impressions', 'clicks', 'link_clicks', 'fb_leads', 'web_leads',
        'messages', 'engagements', 'video_views', 'conversions',
    ];

    /**
     * 某案子在日期區間內，依「日期 × 平台 × 廣告目標」加總。
     *
     * @return Collection<int, object{date: string, platform: string, goal: string, spend: float, impressions: int}>
     */
    public function sumByDateAndGoal(Project $project, CarbonInterface $from, CarbonInterface $to): Collection
    {
        $sums = array_map(fn (string $column) => DB::raw("SUM(i.{$column}) as {$column}"), self::SUM_COLUMNS);

        return DB::table('ad_insights_daily as i')
            ->join('project_accounts as a', 'a.id', '=', 'i.project_account_id')
            ->where('a.project_id', $project->id)
            ->whereDate('i.date', '>=', $from->toDateString())
            ->whereDate('i.date', '<=', $to->toDateString())
            ->groupBy('i.date', 'i.platform', 'i.goal')
            ->orderBy('i.date')
            ->select(['i.date', 'i.platform', 'i.goal', ...$sums])
            ->get()
            ->map(function (object $row) {
                $row->date = substr((string) $row->date, 0, 10);
                foreach (self::SUM_COLUMNS as $column) {
                    $row->{$column} = (float) $row->{$column};
                }

                return $row;
            });
    }

    /**
     * 寫入（或覆蓋）每日成效。平台會回補修正近幾天的數字，所以同一天同一活動直接覆蓋。
     *
     * @param  array<int, array<string, mixed>>  $rows  每列需含 project_account_id、date、campaign_id
     */
    public function upsertDaily(array $rows): int
    {
        if ($rows === []) {
            return 0;
        }

        $now = now();
        $rows = array_map(fn (array $row) => $row + ['created_at' => $now, 'updated_at' => $now], $rows);

        AdInsightDaily::query()->upsert(
            $rows,
            ['project_account_id', 'date', 'campaign_id'],
            ['platform', 'campaign_name', 'goal', ...self::SUM_COLUMNS, 'updated_at'],
        );

        return count($rows);
    }

    /** 最後一次同步時間（給畫面顯示「資料更新時間」） */
    public function lastSyncedAt(Project $project): ?string
    {
        return AdInsightDaily::query()
            ->whereIn('project_account_id', $project->accounts()->select('id'))
            ->max('updated_at');
    }
}
