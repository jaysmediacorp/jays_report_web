<?php

namespace App\Enums;

/**
 * 廣告目標分區：整體概覽的卡片就是依這個分。
 * Meta 依活動名稱開頭判斷（優化師命名規則：名單_、流量_、互動_…），Google 依 advertising_channel_type。
 */
enum CampaignGoal: string
{
    case Lead = 'lead';
    case Traffic = 'traffic';
    case Message = 'message';
    case Engagement = 'engagement';
    case Reach = 'reach';
    case Search = 'search';
    case Pmax = 'pmax';
    case Video = 'video';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Lead => '名單廣告',
            self::Traffic => '流量廣告',
            self::Message => '私訊廣告',
            self::Engagement => '互動廣告',
            self::Reach => '觸及廣告',
            self::Search => '關鍵字',
            self::Pmax => 'PMAX',
            self::Video => 'YouTube',
            self::Other => '未分類',
        };
    }

    public static function fromMetaCampaignName(string $name): self
    {
        $prefixes = [
            '名單' => self::Lead,
            '流量' => self::Traffic,
            '轉換' => self::Traffic,
            '私訊' => self::Message,
            '互動' => self::Engagement,
            '觸及' => self::Reach,
        ];

        foreach ($prefixes as $prefix => $goal) {
            if (str_starts_with(trim($name), $prefix)) {
                return $goal;
            }
        }

        return self::Other;
    }

    public static function fromGoogleChannel(string $channelType): self
    {
        return match ($channelType) {
            'SEARCH' => self::Search,
            'PERFORMANCE_MAX' => self::Pmax,
            'VIDEO' => self::Video,
            default => self::Other,
        };
    }
}
