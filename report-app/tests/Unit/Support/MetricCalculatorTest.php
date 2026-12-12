<?php

namespace Tests\Unit\Support;

use App\Support\MetricCalculator;
use PHPUnit\Framework\TestCase;

class MetricCalculatorTest extends TestCase
{
    public function test_derives_ratios_from_totals(): void
    {
        $m = MetricCalculator::derive(['spend' => 152957, 'impressions' => 429009, 'clicks' => 4880, 'fb_leads' => 70]);

        $this->assertEqualsWithDelta(356.54, $m['cpm'], 0.01);   // 與廣告管理員匯出一致
        $this->assertEqualsWithDelta(2185.1, $m['fb_cpl'], 0.1);
        $this->assertEqualsWithDelta(0.01137, $m['ctr'], 0.00001);
    }

    public function test_zero_denominator_returns_null(): void
    {
        $m = MetricCalculator::derive(['spend' => 1000]);

        $this->assertNull($m['ctr']);
        $this->assertNull($m['fb_cpl']);
        $this->assertNull(MetricCalculator::change(100, 0));
    }

    public function test_change_against_previous_period(): void
    {
        $this->assertEqualsWithDelta(0.25, MetricCalculator::change(125, 100), 1e-9);
        $this->assertEqualsWithDelta(-0.5, MetricCalculator::change(50, 100), 1e-9);
    }
}
