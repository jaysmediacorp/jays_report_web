import { useChartTokens } from '@/lib/chart-theme';
import { formatValue, type FormatType } from '@/lib/format';
import { useMemo } from 'react';
import { barStyle, tooltipBase } from './chart-base';
import { EChart } from './e-chart';

export interface BarItem {
    label: string;
    value: number;
}

interface BarChartProps {
    items: BarItem[];
    format: FormatType;
    color: string;
    /** 橫向（類別名稱長，例如城市、素材名稱時用） */
    horizontal?: boolean;
    height?: number;
    name: string;
}

/**
 * 類別長條圖（年齡層、城市、字組…）。單一數列，不需要圖例，標題就是名稱。
 * 例：<BarChart name="新使用者" items={[{ label: '台北', value: 1200 }]} format="number" color={t.series[0]} horizontal />
 */
export function BarChart({ items, format, color, horizontal = false, height = 280, name }: BarChartProps) {
    const t = useChartTokens();

    const option = useMemo(() => {
        const category = {
            type: 'category' as const,
            data: items.map((i) => i.label),
            axisLine: { lineStyle: { color: t.axis } },
            axisTick: { show: false },
            axisLabel: { color: t.muted, fontSize: 11, width: 90, overflow: 'truncate' as const },
            inverse: horizontal, // 橫向時第一名在最上面
        };
        const value = {
            type: 'value' as const,
            splitLine: { lineStyle: { color: t.grid } },
            axisLabel: { color: t.muted, fontSize: 11, formatter: (v: number) => formatValue(v, format) },
        };
        return {
            animationDuration: 300,
            grid: { left: 8, right: 40, top: 8, bottom: 8, containLabel: true },
            tooltip: { ...tooltipBase(t), trigger: 'item' as const, formatter: (p: { name: string; value: number }) => `${p.name}　<b>${formatValue(p.value, format)}</b>` },
            xAxis: horizontal ? value : category,
            yAxis: horizontal ? category : value,
            series: [
                {
                    name,
                    type: 'bar' as const,
                    barMaxWidth: 22,
                    itemStyle: { ...barStyle(color, t), borderRadius: horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0] },
                    // 直接標數值（類別少時），文字用一般文字色，不用數列色
                    label: { show: items.length <= 12, position: horizontal ? 'right' : 'top', color: t.text, fontSize: 11, formatter: (p: { value: number }) => formatValue(p.value, format) },
                    data: items.map((i) => i.value),
                },
            ],
        };
    }, [items, format, color, horizontal, name, t]);

    return <EChart option={option} height={height} ariaLabel={name} />;
}
