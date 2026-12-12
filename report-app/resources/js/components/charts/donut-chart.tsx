import { useChartTokens } from '@/lib/chart-theme';
import { formatNumber } from '@/lib/format';
import { useMemo } from 'react';
import { tooltipBase } from './chart-base';
import { EChart } from './e-chart';

interface DonutChartProps {
    items: { label: string; value: number }[];
    name: string;
    height?: number;
}

/**
 * 占比環圈圖（性別、裝置、聯繫狀態）。類別最多 5 個，再多請合併成「其他」。
 * 顏色照類別色固定順序，圖例 + 直接標百分比，不只靠顏色辨識。
 */
export function DonutChart({ items, name, height = 260 }: DonutChartProps) {
    const t = useChartTokens();

    const option = useMemo(() => {
        const total = items.reduce((s, i) => s + i.value, 0) || 1;
        return {
            animationDuration: 300,
            color: t.series,
            tooltip: { ...tooltipBase(t), trigger: 'item' as const, formatter: (p: { name: string; value: number; percent: number }) => `${p.name}　<b>${formatNumber(p.value)}</b>（${p.percent}%）` },
            legend: { bottom: 0, icon: 'roundRect', itemWidth: 10, itemHeight: 10, textStyle: { color: t.text, fontSize: 12 } },
            series: [
                {
                    name,
                    type: 'pie' as const,
                    radius: ['48%', '72%'],
                    center: ['50%', '45%'],
                    itemStyle: { borderColor: t.surface, borderWidth: 2 },
                    label: { color: t.text, fontSize: 11, formatter: (p: { value: number }) => `${((p.value / total) * 100).toFixed(1)}%` },
                    data: items.map((i) => ({ name: i.label, value: i.value })),
                },
            ],
        };
    }, [items, name, t]);

    return <EChart option={option} height={height} ariaLabel={name} />;
}
