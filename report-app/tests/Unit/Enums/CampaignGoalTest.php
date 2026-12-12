<?php

namespace Tests\Unit\Enums;

use App\Enums\CampaignGoal;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class CampaignGoalTest extends TestCase
{
    #[DataProvider('metaNames')]
    public function test_meta_campaign_name_maps_to_goal(string $name, CampaignGoal $expected): void
    {
        $this->assertSame($expected, CampaignGoal::fromMetaCampaignName($name));
    }

    public static function metaNames(): array
    {
        return [
            '舊命名 名單_' => ['名單_$200,000_1012-1025', CampaignGoal::Lead],
            '新命名 名單廣告' => ['名單廣告 20261109_公設素材', CampaignGoal::Lead],
            '流量(轉換)' => ['流量(轉換)_1116-1130_$50,000', CampaignGoal::Traffic],
            '轉換 歸流量' => ['轉換_$60,000_1012-1025', CampaignGoal::Traffic],
            '互動' => ['互動(購屋節)_1116-1130_$50,000', CampaignGoal::Engagement],
            '觸及' => ['觸及_1116-1130_$15,000', CampaignGoal::Reach],
            '私訊' => ['私訊廣告 20261103_KOL素材', CampaignGoal::Message],
            '看不出來' => ['品牌形象片', CampaignGoal::Other],
        ];
    }

    public function test_google_channel_maps_to_goal(): void
    {
        $this->assertSame(CampaignGoal::Search, CampaignGoal::fromGoogleChannel('SEARCH'));
        $this->assertSame(CampaignGoal::Pmax, CampaignGoal::fromGoogleChannel('PERFORMANCE_MAX'));
        $this->assertSame(CampaignGoal::Video, CampaignGoal::fromGoogleChannel('VIDEO'));
        $this->assertSame(CampaignGoal::Other, CampaignGoal::fromGoogleChannel('DISPLAY'));
    }
}
