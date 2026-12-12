import { STATUS, useChartTokens } from '@/lib/chart-theme';
import { formatCurrency, formatNumber } from '@/lib/format';
import { useMemo } from 'react';
import { tooltipBase } from './chart-base';
import { EChart } from './e-chart';

export interface BubblePoint {
    name: string;
    cpl: number;
    leads: number;
    spend: number;
}

/** 四個象限的名稱與顏色（狀態色 + 文字，不只靠顏色） */
const QUADRANTS = {
    ace: { label: '🌟 王牌主力區（低 CPL・高名單）', color: STATUS.good },
    scale: { label: '📈 擴量觀察區（高 CPL・高名單）', color: STATUS.warning },
    test: { label: '🧪 潛力測試區（低 CPL・低名單）', color: '#2a78d6' },
    cut: { label: '⚠️ 優先淘汰區（高 CPL・低名單）', color: STATUS.critical },
};

export function quadrantOf(p: BubblePoint, avgCpl: number, avgLeads: number): keyof typeof QUADRANTS {
    const lowCpl = p.cpl <= avgCpl;
    const highLeads = p.leads >= avgLeads;
    return lowCpl ? (highLeads ? 'ace' : 'test') : highLeads ? 'scale' : 'cut';
}

/**
 * 素材四象限泡泡圖：X = CPL、Y = 名單數、泡泡大小 = 花費；以平均值畫十字線分四區。
 */
export function QuadrantBubbleChart({ points, height = 420 }: { points: BubblePoint[]; height?: number }) {
    const t = useChartTokens();

    const option = useMemo(() => {
        const avgCpl = points.reduce((s, p) => s + p.cpl, 0) / (points.length || 1);
        const avgLeads = points.reduce((s, p) => s + p.leads, 0) / (points.length || 1);
        const maxSpend = Math.max(...points.map((p) => p.spend), 1);
        const axis = (name: string, fmt: (v: number) => string) => ({
            type: 'value' as const,
            name,
            nameLocation: 'middle' as const,
            nameGap: 32,
            nameTextStyle: { color: t.muted },
            splitLine: { lineStyle: { color: t.grid } },
            axisLabel: { color: t.muted, fontSize: 11, formatter: fmt },
        });
        return {
            animationDuration: 300,
            grid: { left: 16, right: 24, top: 16, bottom: 40, containLabel: true },
            tooltip: {
                ...tooltipBase(t),
                trigger: 'item' as const,
                formatter: (p: { data: { raw: BubblePoint } }) =>
                    `<b>${p.data.raw.name}</b><br/>CPL ${formatCurrency(p.data.raw.cpl)}・名單 ${formatNumber(p.data.raw.leads)} 筆<br/>花費 ${formatCurrency(p.data.raw.spend)}<br/>${QUADRANTS[quadrantOf(p.data.raw, avgCpl, avgLeads)].label}`,
            },
            xAxis: axis('CPL（成本越低越好）', (v) => formatCurrency(v)),
            yAxis: axis('名單數', (v) => formatNumber(v)),
            series: [
                {
                    type: 'scatter' as const,
                    data: points.map((p) => ({
                        value: [p.cpl, p.leads],
                        raw: p,
                        symbolSize: 12 + Math.sqrt(p.spend / maxSpend) * 40,
                        itemStyle: { color: QUADRANTS[quadrantOf(p, avgCpl, avgLeads)].color, opacity: 0.75, borderColor: t.surface, borderWidth: 2 },
                    })),
                    markLine: {
                        silent: true,
                        symbol: 'none',
                        lineStyle: { color: t.muted, type: 'dashed' as const },
                        label: { color: t.muted, fontSize: 11 },
                        data: [
                            { xAxis: avgCpl, label: { formatter: `平均 CPL ${formatCurrency(avgCpl)}` } },
                            { yAxis: avgLeads, label: { formatter: `平均 ${avgLeads.toFixed(1)} 筆` } },
                        ],
                    },
                },
            ],
        };
    }, [points, t]);

    return (
        <div>
            <EChart option={option} height={height} ariaLabel="素材 CPL 與名單數四象限" />
            <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
                {Object.values(QUADRANTS).map((q) => (
                    <li key={q.label} className="text-muted-foreground flex items-center gap-2">
                        <span className="inline-block size-2.5 rounded-full" style={{ background: q.color }} />
                        {q.label}
                    </li>
                ))}
            </ul>
        </div>
    );
}
