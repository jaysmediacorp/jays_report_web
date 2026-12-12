<?php

namespace App\Services\Sync;

use App\Enums\Platform;
use App\Integrations\Meta\MetaClient;
use App\Models\Project;
use App\Repositories\AdInsightRepository;
use Carbon\CarbonImmutable;

/**
 * 向各平台 API 抓每日成效，寫進 ad_insights_daily。
 * 排程每小時跑近 3 天、每晚跑近 28 天（平台會回補修正），也給「強制更新」按鈕用。
 */
class InsightSyncService
{
    public function __construct(
        private readonly MetaClient $meta,
        private readonly AdInsightRepository $insights,
    ) {}

    /** @return array<string, int> 每個帳號寫入幾筆，例 ['meta:1611330183439375' => 120] */
    public function syncProject(Project $project, CarbonImmutable $from, CarbonImmutable $to): array
    {
        $result = [];

        foreach ($project->accounts as $account) {
            $rows = match ($account->platform) {
                Platform::Meta => $this->meta->campaignDailyInsights($account->external_id, $from->toDateString(), $to->toDateString()),
                // TODO: Google Ads / GA4 Client 依 ads_raw.sh 的查詢移植後加在這裡
                default => [],
            };

            $rows = array_map(fn (array $row) => $row + [
                'project_account_id' => $account->id,
                'platform' => $account->platform->value,
            ], $rows);

            $result[$account->platform->value.':'.$account->external_id] = $this->insights->upsertDaily($rows);
        }

        return $result;
    }
}
