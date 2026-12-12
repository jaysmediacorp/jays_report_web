<?php

namespace App\Integrations\Meta;

use App\Enums\CampaignGoal;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Meta Marketing API（Insights）。只負責「打 API、把回傳整理成我們的欄位」，不碰資料庫。
 * action_type 對照已和廣告管理員匯出 CSV 逐項驗證過（見專案根目錄 CLAUDE.md）。
 */
class MetaClient
{
    /** 我們的欄位 => Meta actions[] 裡的 action_type */
    public const ACTION_MAP = [
        'fb_leads' => 'onsite_conversion.lead_grouped',      // FB 表單名單（= 廣告管理員成果 leadgen.other）
        'web_leads' => 'offsite_conversion.fb_pixel_lead',   // 官網名單（像素）
        'messages' => 'onsite_conversion.messaging_conversation_started_7d',
        'engagements' => 'post_engagement',
        'video_views' => 'video_view',
        'link_clicks' => 'link_click',
    ];

    public function __construct(
        private readonly string $token,
        private readonly string $version = 'v24.0',
    ) {}

    /**
     * 某廣告帳號每日 × 每活動的成效。
     *
     * @return array<int, array<string, mixed>>
     */
    public function campaignDailyInsights(string $accountId, string $from, string $to): array
    {
        $url = "https://graph.facebook.com/{$this->version}/act_{$accountId}/insights";
        $query = [
            'access_token' => $this->token,
            'level' => 'campaign',
            'time_increment' => 1,
            'time_range' => json_encode(['since' => $from, 'until' => $to]),
            'fields' => 'campaign_id,campaign_name,spend,impressions,clicks,actions',
            'limit' => 500,
        ];

        $rows = [];
        while ($url !== null) {
            $response = Http::timeout(60)->retry(2, 2000, throw: false)->get($url, $query);
            if ($response->failed()) {
                throw new RuntimeException('Meta API 錯誤：'.$response->json('error.message', $response->body()));
            }
            foreach ($response->json('data', []) as $item) {
                $rows[] = $this->normalize($item);
            }
            $url = $response->json('paging.next');
            $query = []; // next 連結已帶完整參數
        }

        return $rows;
    }

    /** @param  array<string, mixed>  $item */
    private function normalize(array $item): array
    {
        $actions = collect($item['actions'] ?? [])->pluck('value', 'action_type');

        $row = [
            'date' => $item['date_start'],
            'campaign_id' => $item['campaign_id'],
            'campaign_name' => $item['campaign_name'],
            'goal' => CampaignGoal::fromMetaCampaignName($item['campaign_name'])->value,
            'spend' => (float) $item['spend'],
            'impressions' => (int) $item['impressions'],
            'clicks' => (int) $item['clicks'],
            'conversions' => 0,
        ];
        foreach (self::ACTION_MAP as $column => $actionType) {
            $row[$column] = (int) ($actions[$actionType] ?? 0);
        }

        return $row;
    }
}
