<?php

namespace App\Services\Report;

use App\Models\Project;
use App\Repositories\AdInsightRepository;
use App\Support\LeadSummary;
use App\Support\MetricCalculator;
use Carbon\CarbonImmutable;

/**
 * 每個報表分頁頂部共用的資料：案子名稱、預算三進度條、涵蓋媒體、資料更新時間。
 * 由 Web\ReportPageController 呼叫，所以每頁 Controller 不用自己算。
 */
class ReportHeaderService
{
    public function __construct(private readonly AdInsightRepository $insights) {}

    public function build(Project $project, CarbonImmutable $from, CarbonImmutable $to): array
    {
        $rows = $this->insights->sumByDateAndGoal($project, $from, $to);
        $summary = LeadSummary::fromRows($rows);

        return [
            'project' => $project->only(['id', 'name']),
            'filters' => ['from' => $from->toDateString(), 'to' => $to->toDateString()],
            'budget' => $this->budget($project, $summary, $to),
            'goals' => $rows->where('spend', '>', 0)->pluck('goal')->unique()->values()->all(),
            'last_synced_at' => $this->insights->lastSyncedAt($project),
        ];
    }

    private function budget(Project $project, array $summary, CarbonImmutable $to): array
    {
        $timePct = null;
        if ($project->start_date && $project->end_date) {
            $total = $project->start_date->diffInDays($project->end_date) + 1;
            $passed = min($total, max(0, $project->start_date->diffInDays($to) + 1));
            $timePct = MetricCalculator::ratio($passed, $total);
        }

        return [
            'budget' => $project->budget,
            'spend' => $summary['spend'],
            'spend_pct' => $project->budget ? MetricCalculator::ratio($summary['spend'], $project->budget) : null,
            'lead_goal' => $project->lead_goal,
            'leads' => $summary['leads'],
            'lead_pct' => $project->lead_goal ? MetricCalculator::ratio($summary['leads'], $project->lead_goal) : null,
            'cpl_limit' => $project->cpl_limit,
            'cpl' => $summary['cpl'],
            'time_pct' => $timePct,
        ];
    }
}
