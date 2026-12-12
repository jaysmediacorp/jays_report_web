<?php

namespace App\Support;

use App\Enums\CampaignGoal;
use App\Repositories\AdInsightRepository;
use Illuminate\Support\Collection;

/**
 * 從每日成效列算出「全渠道加總 + 名單 CPL」。整體概覽和每頁頂部的預算進度條共用。
 * CPL 規則（照參考報表）：FB CPL = 名單廣告花費 ÷ FB 名單；官網 CPL = 流量廣告花費 ÷ 官網名單；
 * 互動、觸及、影音與未分類花費不算進 CPL。
 */
class LeadSummary
{
    /** @param  Collection<int, object>  $rows  AdInsightRepository::sumByDateAndGoal() 的結果 */
    public static function fromRows(Collection $rows): array
    {
        $lead = self::sum($rows->where('goal', CampaignGoal::Lead->value));
        $traffic = self::sum($rows->where('goal', CampaignGoal::Traffic->value));
        $all = MetricCalculator::derive(self::sum($rows));

        // 用 array_merge 讓下面的 CPL 規則覆蓋 derive() 的通用公式（`+` 會保留左邊的值）
        return array_merge($all, [
            'leads' => $all['fb_leads'] + $all['web_leads'],
            'fb_cpl' => MetricCalculator::ratio($lead['spend'], $lead['fb_leads']),
            'web_cpl' => MetricCalculator::ratio($traffic['spend'], $traffic['web_leads']),
            'cpl' => MetricCalculator::ratio(
                $lead['spend'] + $traffic['spend'],
                $lead['fb_leads'] + $traffic['web_leads'],
            ),
        ]);
    }

    /** @return array<string, float> */
    public static function sum(Collection $rows): array
    {
        return collect(AdInsightRepository::SUM_COLUMNS)
            ->mapWithKeys(fn (string $column) => [$column => (float) $rows->sum($column)])
            ->all();
    }
}
