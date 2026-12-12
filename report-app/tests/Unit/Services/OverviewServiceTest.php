<?php

namespace Tests\Unit\Services;

use App\Models\Project;
use App\Repositories\AdInsightRepository;
use App\Services\Overview\OverviewService;
use Carbon\CarbonImmutable;
use Mockery;
use Mockery\MockInterface;
use Tests\TestCase;

/** Service 的單元測試：把 Repository mock 掉，不用資料庫、不用網路 */
class OverviewServiceTest extends TestCase
{
    private function row(string $date, string $goal, array $values, string $platform = 'meta'): object
    {
        $base = array_fill_keys(AdInsightRepository::SUM_COLUMNS, 0.0);

        return (object) (['date' => $date, 'platform' => $platform, 'goal' => $goal] + $values + $base);
    }

    private function service(array $current, array $previous = []): OverviewService
    {
        /** @var AdInsightRepository&MockInterface $repo */
        $repo = Mockery::mock(AdInsightRepository::class);
        $repo->shouldReceive('sumByDateAndGoal')->andReturn(collect($current), collect($previous));

        return new OverviewService($repo);
    }

    public function test_cpl_only_counts_lead_and_traffic_campaigns(): void
    {
        $service = $this->service([
            $this->row('2026-11-16', 'lead', ['spend' => 10000, 'fb_leads' => 5]),
            $this->row('2026-11-16', 'traffic', ['spend' => 6000, 'web_leads' => 2]),
            $this->row('2026-11-16', 'reach', ['spend' => 4000, 'fb_leads' => 1]), // 觸及的花費不算進 CPL
        ]);

        $report = $service->build(new Project, CarbonImmutable::parse('2026-11-16'), CarbonImmutable::parse('2026-11-16'));

        $this->assertSame(20000.0, $report['summary']['spend']);
        $this->assertSame(2000.0, $report['summary']['fb_cpl']);         // 10000 / 5
        $this->assertSame(3000.0, $report['summary']['web_cpl']);        // 6000 / 2
        $this->assertEqualsWithDelta(16000 / 7, $report['summary']['cpl'], 0.01);
    }

    public function test_cards_follow_fixed_order_and_skip_goals_without_spend(): void
    {
        $service = $this->service([
            $this->row('2026-11-16', 'reach', ['spend' => 100]),
            $this->row('2026-11-16', 'lead', ['spend' => 200]),
            $this->row('2026-11-16', 'message', ['spend' => 0]),
        ]);

        $report = $service->build(new Project, CarbonImmutable::parse('2026-11-16'), CarbonImmutable::parse('2026-11-16'));

        $this->assertSame(['lead', 'reach'], array_column($report['cards'], 'goal'));
    }

    public function test_daily_groups_spend_by_media_and_fills_missing_days(): void
    {
        $service = $this->service([
            $this->row('2026-11-16', 'lead', ['spend' => 300, 'fb_leads' => 3]),
            $this->row('2026-11-16', 'reach', ['spend' => 100]),
            $this->row('2026-11-18', 'search', ['spend' => 50], 'google_ads'),
        ]);

        $report = $service->build(new Project, CarbonImmutable::parse('2026-11-16'), CarbonImmutable::parse('2026-11-18'));

        $this->assertSame(['2026-11-16', '2026-11-17', '2026-11-18'], array_column($report['daily'], 'date'));
        $this->assertSame(400.0, $report['daily'][0]['spend']['meta']);      // 名單 + 觸及都算 META
        $this->assertSame(0.0, $report['daily'][1]['total_spend']);           // 沒資料的日子補 0
        $this->assertSame(50.0, $report['daily'][2]['spend']['search']);
        $this->assertEqualsWithDelta(400 / 3, $report['daily'][0]['cpa'], 0.01);
        $this->assertNull($report['daily'][1]['cpa']);
    }

    public function test_compares_with_previous_period_of_same_length(): void
    {
        $service = $this->service(
            [$this->row('2026-11-16', 'lead', ['spend' => 150])],
            [$this->row('2026-11-15', 'lead', ['spend' => 100])],
        );

        $report = $service->build(new Project, CarbonImmutable::parse('2026-11-16'), CarbonImmutable::parse('2026-11-16'));

        $this->assertSame(['from' => '2026-11-15', 'to' => '2026-11-15'], $report['previous_period']);
        $this->assertEqualsWithDelta(0.5, $report['changes']['spend'], 1e-9);
    }
}
