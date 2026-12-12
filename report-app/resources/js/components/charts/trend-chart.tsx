import { useChartTokens } from '@/lib/chart-theme';
import { formatValue, type FormatType } from '@/lib/format';
import { useMemo } from 'react';
import { barStyle, dateAxis, legendBase, tooltipBase, valueAxis } from './chart-base';
import { EChart } from './e-chart';

export interface TrendSeries {
    name: string;
    /** 取值函式：從每一列拿出這條線/柱的數字 */
    value: (row: { date: string }) => number | null;
    type?: 'bar' | 'line';
    /** 同一個 stack 名稱的長條會疊起來 */
    stack?: string;
    color: string;
    /** 折線下方填色 */
    area?: boolean;
}

interface TrendChartProps<T extends { date: string }> {
    rows: T[];
    series: TrendSeries[];
    format: FormatType;
    height?: number;
    /** 堆疊圖：tooltip 額外顯示各段占當日總數的百分比 */
    showShare?: boolean;
}

/**
 * 依日期的趨勢圖（長條、折線、堆疊都用它），單一 y 軸。
 * 例：<TrendChart rows={daily} format="currency" series={[{ name: 'META', value: r => r.spend.meta, type: 'bar', stack: 's', color }]} />
 */
export function TrendChart<T extends { date: string }>({ rows, series, format, height = 300, showShare = false }: TrendChartProps<T>) {
    const t = useChartTokens();

    const option = useMemo(() => {
        const dates = rows.map((r) => r.date);
        return {
            animationDuration: 300,
            legend: series.length > 1 ? legendBase(t) : undefined,
            grid: { left: 8, right: 12, top: series.length > 1 ? 36 : 12, bottom: 8, containLabel: true },
            tooltip: {
                ...tooltipBase(t),
                trigger: 'axis' as const,
                axisPointer: { type: 'shadow' as const },
                formatter: (params: { seriesName: string; value: number | null; color: string; axisValue: string }[]) => {
                    const total = params.reduce((sum, p) => sum + (Number(p.value) || 0), 0);
                    const lines = params.map((p) => {
                        const share = showShare && total > 0 ? `（${((Number(p.value) / total) * 100).toFixed(1)}%）` : '';
                        return `<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${p.color};margin-right:6px"></span>${p.seriesName}　<b>${formatValue(p.value, format)}</b>${share}`;
                    });
                    if (showShare) lines.push(`合計　<b>${formatValue(total, format)}</b>`);
                    return `${params[0]?.axisValue ?? ''}<br/>${lines.join('<br/>')}`;
                },
            },
            xAxis: dateAxis(t, dates),
            yAxis: valueAxis(t, format),
            series: series.map((s) => ({
                name: s.name,
                type: s.type ?? 'bar',
                stack: s.stack,
                barMaxWidth: 28,
                symbolSize: 7,
                smooth: false,
                lineStyle: { width: 2, color: s.color },
                areaStyle: s.area ? { color: s.color, opacity: 0.12 } : undefined,
                itemStyle: s.type === 'line' ? { color: s.color } : barStyle(s.color, t, !s.stack),
                data: rows.map((r) => s.value(r)),
            })),
        };
    }, [rows, series, format, showShare, t]);

    return <EChart option={option} height={height} ariaLabel={series.map((s) => s.name).join('、') + ' 趨勢'} />;
}
