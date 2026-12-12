<?php

namespace Database\Factories;

use App\Enums\CampaignGoal;
use App\Models\ProjectAccount;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<\App\Models\AdInsightDaily>
 */
class AdInsightDailyFactory extends Factory
{
    public function definition(): array
    {
        return [
            'project_account_id' => ProjectAccount::factory(),
            'date' => '2026-11-20',
            'platform' => 'meta',
            'campaign_id' => (string) fake()->unique()->numerify('1202##########'),
            'campaign_name' => '名單_測試',
            'goal' => CampaignGoal::Lead,
            'spend' => 1000,
            'impressions' => 10000,
            'clicks' => 100,
            'fb_leads' => 2,
        ];
    }
}
