<?php

namespace Tests\Unit\Integrations;

use App\Integrations\Meta\MetaClient;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Tests\TestCase;

/** 用 Http::fake 模擬 Meta 回傳，不會真的打 API */
class MetaClientTest extends TestCase
{
    public function test_normalizes_actions_into_our_columns(): void
    {
        Http::fake(['graph.facebook.com/*' => Http::response(['data' => [[
            'date_start' => '2026-11-16',
            'campaign_id' => '120250000000000001',
            'campaign_name' => '名單_1116-1130_$130,000+23,000',
            'spend' => '9876.5', 'impressions' => '30000', 'clicks' => '400',
            'actions' => [
                ['action_type' => 'onsite_conversion.lead_grouped', 'value' => '5'],
                ['action_type' => 'offsite_conversion.fb_pixel_lead', 'value' => '2'],
                ['action_type' => 'lead', 'value' => '7'],   // 合計值，不使用
                ['action_type' => 'link_click', 'value' => '320'],
            ],
        ]]])]);

        $rows = (new MetaClient('fake-token'))->campaignDailyInsights('123', '2026-11-16', '2026-11-16');

        $this->assertCount(1, $rows);
        $this->assertSame('lead', $rows[0]['goal']);
        $this->assertSame(9876.5, $rows[0]['spend']);
        $this->assertSame(5, $rows[0]['fb_leads']);
        $this->assertSame(2, $rows[0]['web_leads']);
        $this->assertSame(320, $rows[0]['link_clicks']);
        $this->assertSame(0, $rows[0]['messages']);
    }

    public function test_follows_paging_next(): void
    {
        $item = fn (string $id) => ['date_start' => '2026-11-16', 'campaign_id' => $id, 'campaign_name' => '觸及_x', 'spend' => '1', 'impressions' => '1', 'clicks' => '0'];
        Http::fake(['graph.facebook.com/*' => Http::sequence()
            ->push(['data' => [$item('1')], 'paging' => ['next' => 'https://graph.facebook.com/v24.0/next-page']])
            ->push(['data' => [$item('2')]])]);

        $rows = (new MetaClient('fake-token'))->campaignDailyInsights('123', '2026-11-16', '2026-11-16');

        $this->assertSame(['1', '2'], array_column($rows, 'campaign_id'));
    }

    public function test_throws_readable_error(): void
    {
        Http::fake(['graph.facebook.com/*' => Http::response(['error' => ['message' => 'Ad account owner has NOT grant ads_read permission']], 400)]);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('ads_read');

        (new MetaClient('fake-token'))->campaignDailyInsights('123', '2026-11-16', '2026-11-16');
    }
}
