import { SplitTrendChart, type SplitPanel } from '@/components/charts/split-trend-chart';
import { TrendChart } from '@/components/charts/trend-chart';
import { ChartCard } from '@/components/report/chart-card';
import { DataTable, type Column } from '@/components/report/data-table';
import { MockNotice } from '@/components/report/mock-notice';
import { Section } from '@/components/report/section';
import { StatTile } from '@/components/report/stat-tile';
import { useTimeGrouped } from '@/hooks/use-time-grouped';
import { useChartTokens, type ChartTokens } from '@/lib/chart-theme';
import type { FormatType } from '@/lib/format';
import type { ReactNode } from 'react';
import type { DimRow, MediaDaily } from './mock';

/** 一格大數字的設定 */
export interface TileDef {
    label: string;
    value: (total: DimRow) => number | null;
    format: FormatType;
    lowerIsBetter?: boolean;
}

/**
 * 一個 Google 媒體分析頁的「設定物件」：要顯示哪些大數字、趨勢、拆解維度、表格欄位。
 * 新增媒體頁 = 寫一份新設定，不用寫新元件。
 */
export interface MediaConfig {
    /** 區塊標題前綴，例「PMAX」 */
    name: string;
    /** 拆解維度的名稱，例「素材群組」「字組」 */
    dimLabel: string;
    tiles: TileDef[];
    /** 上下兩格趨勢（單位不同的兩個指標） */
    split?: (t: ChartTokens) => { title: string; top: SplitPanel<MediaDaily>; bottom: SplitPanel<MediaDaily> };
    /** 依維度堆疊的指標名稱（顯示用），例「轉換數」 */
    stackLabel: string;
    columns: Column<DimRow>[];
    /** 額外補充說明（例 PMAX 沒有受眾拆解） */
    note?: string;
    /** 頁面最下方的額外區塊（例 關鍵字頁的搜尋字詞） */
    extra?: ReactNode;
}

const SUM_KEYS = ['spend', 'impressions', 'clicks', 'conversions', 'web_leads', 'video_views'];

export function sumRows(rows: DimRow[]): DimRow {
    const s = (k: keyof DimRow) => rows.reduce((a, r) => a + (Number(r[k]) || 0), 0);
    const r = (a: number, b: number) => (b ? a / b : null);
    const [spend, impressions, clicks, conversions, web_leads, video_views] = (SUM_KEYS as (keyof DimRow)[]).map(s);
    return { name: '合計', spend, impressions, clicks, conversions, web_leads, video_views, ctr: r(clicks, impressions), cpc: r(spend, clicks), cpa: r(spend, conversions), web_cpl: r(spend, web_leads), vtr: r(video_views, impressions), cpv: r(spend, video_views) };
}

export function MediaAnalysis({ config, daily, rows }: { config: MediaConfig; daily: MediaDaily[]; rows: DimRow[] }) {
    const t = useChartTokens();
    const dims = rows.map((r) => r.name);
    const grouped = useTimeGrouped(daily, [...SUM_KEYS, ...dims.map((d) => `dim:${d}`)]);
    const total = sumRows(rows);
    const split = config.split?.(t);

    return (
        <>
            <MockNotice />
            <Section title={`${config.name} 指標總覽`} description={config.note}>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {config.tiles.map((tile) => (
                        <StatTile key={tile.label} label={tile.label} value={tile.value(total)} format={tile.format} lowerIsBetter={tile.lowerIsBetter} />
                    ))}
                </div>
            </Section>
            <Section title={`${config.name} 趨勢`}>
                <div className="grid gap-4 lg:grid-cols-2">
                    {split && (
                        <ChartCard title={split.title}>
                            <SplitTrendChart rows={grouped} top={split.top} bottom={split.bottom} />
                        </ChartCard>
                    )}
                    <ChartCard title={`各${config.dimLabel}${config.stackLabel}分布`} className={split ? '' : 'lg:col-span-2'}>
                        <TrendChart
                            rows={grouped}
                            format="number"
                            height={340}
                            showShare
                            series={dims.map((d, i) => ({ name: d, type: 'bar', stack: 'dim', color: t.series[i % t.series.length], value: (r) => Number((r as MediaDaily)[`dim:${d}`]) }))}
                        />
                    </ChartCard>
                </div>
            </Section>
            <Section title={`${config.dimLabel}成效`}>
                <ChartCard title={`各${config.dimLabel}明細`}>
                    <DataTable columns={config.columns} rows={rows} rowKey={(r) => r.name} total={{ ...total, name: '合計' }} />
                </ChartCard>
            </Section>
            {config.extra}
        </>
    );
}
