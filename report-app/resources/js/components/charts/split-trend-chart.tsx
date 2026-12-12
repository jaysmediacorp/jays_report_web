import { useChartTokens } from '@/lib/chart-theme';
import { formatValue, type FormatType } from '@/lib/format';
import { useMemo } from 'react';
import { barStyle, dateAxis, tooltipBase, valueAxis } from './chart-base';
import { EChart } from './e-chart';

export interface SplitPanel<T> {
    name: string;
    value: (row: T) => number | null;
    format: FormatType;
    type: 'bar' | 'line';
    color: string;
}

interface SplitTrendChartProps<T extends { date: string }> {
    rows: T[];
    top: SplitPanel<T>;
    bottom: SplitPanel<T>;
    height?: number;
}

/**
 * 上下兩格、共用日期軸的趨勢圖：用來看「兩個單位不同的指標」（轉換數 vs CPA、CTR vs CPC）。
 * 參考報表用雙 y 軸畫在同一格，容易誤讀兩條線的交叉；拆成上下兩格，滑鼠停在某天會同時顯示兩個值。
 */
export function SplitTrendChart<T extends { date: string }>({ rows, top, bottom, height = 340 }: SplitTrendChartProps<T>) {
    const t = useChartTokens();

    const option = useMemo(() => {
        const dates = rows.map((r) => r.date);
        const panels = [top, bottom];
        return {
            animationDuration: 300,
            axisPointer: { link: [{ xAxisIndex: 'all' }] },
            tooltip: {
                ...tooltipBase(t),
                trigger: 'axis' as const,
                formatter: (params: { seriesIndex: number; value: number | null; color: string; axisValue: string }[]) =>
                    `${params[0]?.axisValue ?? ''}<br/>` +
                    params.map((p) => `${panels[p.seriesIndex].name}　<b>${formatValue(p.value, panels[p.seriesIndex].format)}</b>`).join('<br/>'),
            },
            title: panels.map((p, i) => ({
                text: p.name,
                top: i === 0 ? 0 : '52%',
                left: 0,
                textStyle: { fontSize: 12, fontWeight: 600, color: t.text },
            })),
            grid: [
                { left: 8, right: 12, top: 24, height: '34%', containLabel: true },
                { left: 8, right: 12, top: '60%', bottom: 8, containLabel: true },
            ],
            xAxis: [dateAxis(t, dates, 0, false), dateAxis(t, dates, 1)],
            yAxis: [valueAxis(t, top.format, 0), valueAxis(t, bottom.format, 1)],
            series: panels.map((p, i) => ({
                name: p.name,
                type: p.type,
                xAxisIndex: i,
                yAxisIndex: i,
                barMaxWidth: 28,
                symbolSize: 7,
                lineStyle: { width: 2, color: p.color },
                itemStyle: p.type === 'bar' ? barStyle(p.color, t) : { color: p.color },
                data: rows.map((r) => p.value(r)),
            })),
        };
    }, [rows, top, bottom, t]);

    return <EChart option={option} height={height} ariaLabel={`${top.name}與${bottom.name}趨勢`} />;
}
