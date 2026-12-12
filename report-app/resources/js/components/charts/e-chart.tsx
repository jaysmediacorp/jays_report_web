import * as echarts from 'echarts';
import { useEffect, useRef } from 'react';

interface EChartProps {
    /** ECharts 設定。型別放寬成 object：ECharts 官方型別對 tooltip formatter 參數非常嚴格，統一在這裡轉型 */
    option: object;
    height?: number;
    /** 給螢幕閱讀器的圖表說明 */
    ariaLabel?: string;
}

/**
 * ECharts 的 React 包裝：所有圖表都經過這裡（建立、更新、跟著容器縮放、卸載）。
 * 一般不直接用它，而是用 trend-chart.tsx 這類「吃資料 + 設定、組 option」的圖表元件。
 */
export function EChart({ option, height = 300, ariaLabel }: EChartProps) {
    const ref = useRef<HTMLDivElement>(null);
    const chart = useRef<echarts.ECharts | null>(null);

    useEffect(() => {
        if (!ref.current) return;
        chart.current = echarts.init(ref.current, undefined, { renderer: 'svg' });
        // 容器寬度改變（手機轉向、側欄收合）時重畫，不只看視窗大小
        const observer = new ResizeObserver(() => chart.current?.resize());
        observer.observe(ref.current);
        return () => {
            observer.disconnect();
            chart.current?.dispose();
        };
    }, []);

    useEffect(() => {
        chart.current?.setOption(option as echarts.EChartsOption, true);
    }, [option]);

    return <div ref={ref} style={{ height }} className="w-full" role="img" aria-label={ariaLabel} />;
}
