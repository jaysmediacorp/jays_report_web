import { SplitTrendChart } from '@/components/charts/split-trend-chart';
import { TrendChart, type TrendSeries } from '@/components/charts/trend-chart';
import { ChartCard } from '@/components/report/chart-card';
import { useTimeGrouped } from '@/hooks/use-time-grouped';
import { MEDIA, mediaColor, useChartTokens, type MediaKey } from '@/lib/chart-theme';
import type { OverviewDaily } from '@/types/report';
import { useMemo } from 'react';

type FlatRow = { date: string; total_spend: number; impressions: number; clicks: number; conversions: number } & Record<MediaKey, number>;
const SUM_KEYS: (keyof FlatRow)[] = ['total_spend', 'impressions', 'clicks', 'conversions', 'meta', 'search', 'pmax', 'video', 'other'];

const ratio = (a: number, b: number) => (b ? a / b : null);

/** 全渠道趨勢：各媒體花費堆疊、總轉換 vs CPA、CTR vs CPC。跟著時間單位（日/週/月）分組 */
export function OverviewTrends({ daily }: { daily: OverviewDaily[] }) {
    const t = useChartTokens();
    const flat = useMemo<FlatRow[]>(() => daily.map((d) => ({ ...d.spend, display: 0, date: d.date, total_spend: d.total_spend, impressions: d.impressions, clicks: d.clicks, conversions: d.conversions })), [daily]);
    const rows = useTimeGrouped(flat, SUM_KEYS);

    // 只畫有花費的媒體，顏色固定跟著媒體走
    const mediaSeries = useMemo<TrendSeries[]>(
        () =>
            (Object.keys(MEDIA) as MediaKey[])
                .filter((m) => rows.some((r) => (r[m] ?? 0) > 0))
                .map((m) => ({ name: MEDIA[m].label, value: (r) => (r as FlatRow)[m] ?? 0, type: 'bar', stack: 'spend', color: mediaColor(t, m) })),
        [rows, t],
    );

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard className="lg:col-span-2" title="各媒體花費分配趨勢" description="柱高為實際花費；滑鼠移到柱子可看各媒體金額與占比。紅字日期為假日。">
                <TrendChart rows={rows} series={mediaSeries} format="currency" showShare height={320} />
            </ChartCard>
            <ChartCard title="總轉換數 vs CPA 趨勢" description="上：每日總轉換（FB 名單 + 官網名單 + 私訊 + 轉換）；下：CPA">
                <SplitTrendChart
                    rows={rows}
                    top={{ name: '總轉換數', type: 'bar', format: 'number', color: t.series[2], value: (r) => r.conversions }}
                    bottom={{ name: 'CPA', type: 'line', format: 'currency', color: t.series[7], value: (r) => ratio(r.total_spend, r.conversions) }}
                />
            </ChartCard>
            <ChartCard title="CTR 與 CPC 趨勢" description="上：點擊率；下：每次點擊成本">
                <SplitTrendChart
                    rows={rows}
                    top={{ name: 'CTR', type: 'line', format: 'percent', color: t.series[0], value: (r) => ratio(r.clicks, r.impressions) }}
                    bottom={{ name: 'CPC', type: 'line', format: 'currency', color: t.series[3], value: (r) => ratio(r.total_spend, r.clicks) }}
                />
            </ChartCard>
        </div>
    );
}
