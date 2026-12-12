import { QuadrantBubbleChart } from '@/components/charts/quadrant-bubble-chart';
import { TrendChart } from '@/components/charts/trend-chart';
import { ChartCard } from '@/components/report/chart-card';
import { ChipGroup } from '@/components/report/chip-group';
import { DataTable, type Column } from '@/components/report/data-table';
import { HeatmapTable } from '@/components/report/heatmap-table';
import { StatTile } from '@/components/report/stat-tile';
import { useTimeGrouped } from '@/hooks/use-time-grouped';
import { useChartTokens } from '@/lib/chart-theme';
import { formatCurrency, formatPercent } from '@/lib/format';
import { useMemo, useState } from 'react';
import { AUDIENCES, CREATIVES, type CreativeRow, type MetaDaily, type metaMock } from './mock';

type MetaData = ReturnType<typeof metaMock>;
const ratio = (a: number, b: number) => (b ? a / b : null);

/** META 指標總覽：總花費（含各廣告目標占比）、點擊率、互動率、總轉換 */
export function MetaSummary({ data }: { data: MetaData }) {
    const s = data.summary;
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile
                className="sm:col-span-2 xl:col-span-1"
                label="META 總花費"
                value={s.spend}
                format="currency"
                change={0.08}
                lowerIsBetter
                chips={data.goals.map((g) => ({ label: g.label, value: `${formatCurrency(g.spend)} / ${Math.round(g.share * 100)}%` }))}
            />
            <StatTile label="META 點擊率" value={ratio(s.clicks, s.impressions)} format="percent" chips={[{ label: '點擊數', value: s.clicks.toLocaleString() }, { label: 'CPC', value: formatCurrency(ratio(s.spend, s.clicks)) }]} />
            <StatTile label="META 互動率" value={ratio(s.engagements, s.impressions)} format="percent" chips={[{ label: '互動數', value: s.engagements.toLocaleString() }, { label: 'CPE', value: formatCurrency(ratio(s.spend, s.engagements)) }]} />
            <StatTile
                label="META 總轉換（名單 + 送出表單）"
                value={s.fb_leads + s.web_leads}
                format="number"
                change={0.12}
                chips={[
                    { label: 'FB 名單', value: String(s.fb_leads) },
                    { label: '官網名單', value: String(s.web_leads) },
                    { label: 'FB CPL', value: formatCurrency(ratio(data.goals[0].spend, s.fb_leads)) },
                ]}
            />
        </div>
    );
}

const DAILY_SUM: (keyof MetaDaily)[] = ['spend', 'impressions', 'clicks', 'fb_leads', 'web_leads', ...AUDIENCES.map((a) => `aud:${a}`), ...CREATIVES.map((c) => `cr:${c}`)];

/** 受眾疲勞偵測：選一個受眾，看 CTR、名單數、CPL 三條趨勢 */
export function AudienceFatigue({ daily }: { daily: MetaDaily[] }) {
    const t = useChartTokens();
    const [audience, setAudience] = useState('全部受眾');
    const rows = useTimeGrouped(daily, DAILY_SUM);

    // 示意：選特定受眾時，用該受眾名單占比縮放全體數字
    const scoped = useMemo(
        () =>
            rows.map((r) => {
                const leads = audience === '全部受眾' ? r.fb_leads : Number(r[`aud:${audience}`]);
                const share = r.fb_leads ? leads / r.fb_leads : 0;
                return { date: r.date, ctr: ratio(r.clicks, r.impressions), leads, cpl: leads ? (r.spend * share) / leads : null };
            }),
        [rows, audience],
    );

    return (
        <div className="space-y-3">
            <ChipGroup ariaLabel="選擇受眾" allLabel="全部受眾" options={AUDIENCES} value={audience} onChange={setAudience} />
            <div className="grid gap-4 md:grid-cols-3">
                <ChartCard title="CTR 趨勢">
                    <TrendChart rows={scoped} format="percent" height={220} series={[{ name: 'CTR', type: 'line', area: true, color: t.series[0], value: (r) => (r as (typeof scoped)[number]).ctr }]} />
                </ChartCard>
                <ChartCard title="名單數趨勢（FB + 官網）">
                    <TrendChart rows={scoped} format="number" height={220} series={[{ name: '名單數', type: 'bar', color: t.series[2], value: (r) => (r as (typeof scoped)[number]).leads }]} />
                </ChartCard>
                <ChartCard title="CPL 趨勢">
                    <TrendChart rows={scoped} format="currency" height={220} series={[{ name: 'CPL', type: 'line', color: t.series[7], value: (r) => (r as (typeof scoped)[number]).cpl }]} />
                </ChartCard>
            </div>
        </div>
    );
}

/** 帶量主力：各受眾 / 各素材名單數堆疊，看主力有沒有轉移 */
export function LeadMix({ daily }: { daily: MetaDaily[] }) {
    const t = useChartTokens();
    const rows = useTimeGrouped(daily, DAILY_SUM);
    const stack = (prefix: string, names: string[]) =>
        names.map((n, i) => ({ name: n, type: 'bar' as const, stack: prefix, color: t.series[i % t.series.length], value: (r: { date: string }) => Number((r as MetaDaily)[`${prefix}:${n}`]) }));

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="各受眾名單數堆疊圖（主力轉移）">
                <TrendChart rows={rows} format="number" height={360} showShare series={stack('aud', AUDIENCES)} />
            </ChartCard>
            <ChartCard title="各素材名單數堆疊圖（主力轉移）">
                <TrendChart rows={rows} format="number" height={360} showShare series={stack('cr', CREATIVES)} />
            </ChartCard>
        </div>
    );
}

const CREATIVE_COLUMNS: Column<CreativeRow>[] = [
    {
        key: 'name',
        label: '素材預覽與名稱',
        render: (r) => (
            <div className="flex items-center gap-3">
                <div className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-md text-[10px]">縮圖</div>
                <div>
                    <div className="font-medium">{r.name}</div>
                    {r.fb_leads > 0 ? <span className="text-xs text-emerald-600 dark:text-emerald-400">🔥 帶量主力</span> : <span className="text-muted-foreground text-xs">有待觀察</span>}
                </div>
            </div>
        ),
    },
    { key: 'reach', label: '觸及', format: 'number' },
    { key: 'impressions', label: '曝光', format: 'number' },
    { key: 'clicks', label: '點擊', format: 'number' },
    { key: 'engagements', label: '互動', format: 'number' },
    { key: 'spend', label: '花費', format: 'currency' },
    { key: 'fb_leads', label: 'FB 名單', format: 'number' },
    { key: 'fb_cpl', label: 'CPL（FB 名單）', format: 'currency' },
    { key: 'web_leads', label: '官網名單', format: 'number' },
    { key: 'web_cpl', label: 'CPL（官網名單）', format: 'currency' },
];

/** 廣告素材成效總覽表 */
export function CreativeTable({ creatives }: { creatives: CreativeRow[] }) {
    const sum = (k: keyof CreativeRow) => creatives.reduce((s, c) => s + (Number(c[k]) || 0), 0);
    return (
        <DataTable
            columns={CREATIVE_COLUMNS}
            rows={creatives}
            rowKey={(r) => r.name}
            total={{
                name: `總計（${creatives.length} 支素材）`,
                reach: sum('reach'),
                impressions: sum('impressions'),
                clicks: sum('clicks'),
                engagements: sum('engagements'),
                spend: sum('spend'),
                fb_leads: sum('fb_leads'),
                fb_cpl: ratio(sum('spend'), sum('fb_leads')),
                web_leads: sum('web_leads'),
                web_cpl: ratio(sum('spend'), sum('web_leads')),
            }}
        />
    );
}

/** 受眾 × 素材交集熱點：格子顏色 = 花費，下方標名單數 */
export function AudienceCreativeHeatmap({ data }: { data: MetaData }) {
    return (
        <HeatmapTable
            corner="受眾＼素材"
            rowLabels={AUDIENCES}
            colLabels={CREATIVES}
            values={data.heatSpend}
            format="currency"
            note={(r, c) => `FB ${data.heatLeads[r][c]} 筆`}
        />
    );
}

/** 素材四象限 + 零名單素材觀察 */
export function CreativeQuadrant({ creatives }: { creatives: CreativeRow[] }) {
    const points = creatives.filter((c) => c.fb_cpl !== null).map((c) => ({ name: c.name, cpl: c.fb_cpl as number, leads: c.fb_leads, spend: c.spend }));
    const zero = creatives.filter((c) => c.fb_leads === 0);

    return (
        <div className="grid gap-4 lg:grid-cols-3">
            <ChartCard className="lg:col-span-2" title="素材四象限" description="X 軸：CPL（越左越省）、Y 軸：名單數、泡泡大小：花費；虛線為平均值">
                <QuadrantBubbleChart points={points} />
            </ChartCard>
            <ChartCard title="零名單素材觀察" description="有花費但沒有產生 FB 名單的素材">
                {zero.length === 0 ? (
                    <p className="text-muted-foreground py-6 text-center text-sm">目前沒有零名單素材 👍</p>
                ) : (
                    <ul className="divide-y">
                        {zero.map((c) => (
                            <li key={c.name} className="flex items-center justify-between py-2 text-sm">
                                <span>{c.name}</span>
                                <span className="tabular-nums">
                                    {formatCurrency(c.spend)}
                                    <span className="text-muted-foreground ml-2 text-xs">CTR {formatPercent(ratio(c.clicks, c.impressions))}</span>
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </ChartCard>
        </div>
    );
}
