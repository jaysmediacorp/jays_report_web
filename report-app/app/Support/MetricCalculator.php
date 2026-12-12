<?php

namespace App\Support;

/**
 * 從加總好的數字算出比率指標（CTR、CPL…）。純函式、不碰 DB，所有功能共用同一套公式。
 * 分母是 0 時回傳 null，畫面顯示「—」。
 */
class MetricCalculator
{
    /**
     * @param  array<string, float|int>  $totals  AdInsightRepository::SUM_COLUMNS 的加總
     * @return array<string, float|int|null>
     */
    public static function derive(array $totals): array
    {
        $t = fn (string $key) => (float) ($totals[$key] ?? 0);
        $allConversions = $t('fb_leads') + $t('web_leads') + $t('messages') + $t('conversions');

        return $totals + [
            'ctr' => self::ratio($t('clicks'), $t('impressions')),
            'cpc' => self::ratio($t('spend'), $t('clicks')),
            'cpm' => self::ratio($t('spend') * 1000, $t('impressions')),
            'fb_cpl' => self::ratio($t('spend'), $t('fb_leads')),
            'web_cpl' => self::ratio($t('spend'), $t('web_leads')),
            'cost_per_message' => self::ratio($t('spend'), $t('messages')),
            'etr' => self::ratio($t('engagements'), $t('impressions')),
            'cpe' => self::ratio($t('spend'), $t('engagements')),
            'vtr' => self::ratio($t('video_views'), $t('impressions')),
            'cpv' => self::ratio($t('spend'), $t('video_views')),
            'total_conversions' => $allConversions,
            'cpa' => self::ratio($t('spend'), $allConversions),
        ];
    }

    /** 和前期比較的變化率，例 0.12 = 成長 12% */
    public static function change(float $current, float $previous): ?float
    {
        return self::ratio($current - $previous, $previous);
    }

    public static function ratio(float $numerator, float $denominator): ?float
    {
        return $denominator == 0.0 ? null : $numerator / $denominator;
    }
}
