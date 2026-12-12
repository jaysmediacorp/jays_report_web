<?php

namespace App\Console\Commands;

use App\Models\Project;
use App\Repositories\ProjectRepository;
use App\Services\Sync\InsightSyncService;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Throwable;

/**
 * 例：php artisan report:sync --days=3
 *     php artisan report:sync --project=1 --from=2026-11-16 --to=2026-11-30
 */
class SyncInsightsCommand extends Command
{
    protected $signature = 'report:sync
        {--project= : 只同步這個案子 ID，不填 = 全部}
        {--from= : 起日 Y-m-d}
        {--to= : 訖日 Y-m-d，不填 = 今天}
        {--days=3 : 沒給 from 時，往回抓幾天}';

    protected $description = '向廣告平台 API 抓每日成效寫進資料庫';

    public function handle(InsightSyncService $sync, ProjectRepository $projects): int
    {
        $to = $this->option('to') ? CarbonImmutable::parse($this->option('to')) : CarbonImmutable::today('Asia/Taipei');
        $from = $this->option('from') ? CarbonImmutable::parse($this->option('from')) : $to->subDays((int) $this->option('days') - 1);

        $targets = $this->option('project')
            ? collect([Project::with('accounts')->findOrFail($this->option('project'))])
            : $projects->all();

        $failed = false;
        foreach ($targets as $project) {
            try {
                foreach ($sync->syncProject($project, $from, $to) as $account => $count) {
                    $this->info("✅ {$project->name} {$account}：{$count} 筆");
                }
            } catch (Throwable $e) {
                // 一個案子失敗不影響其他案子
                $failed = true;
                $this->error("❌ {$project->name}：{$e->getMessage()}");
            }
        }

        return $failed ? self::FAILURE : self::SUCCESS;
    }
}
