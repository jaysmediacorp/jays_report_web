import type { ChartTokens } from '@/lib/chart-theme';
import { isHoliday, shortDate } from '@/lib/dates';
import { formatValue, type FormatType } from '@/lib/format';

// 各圖表共用的 option 片段：座標軸、格線、tooltip 樣式。改全站圖表外觀改這裡。

export function tooltipBase(t: ChartTokens) {
    return {
        backgroundColor: t.surface,
        borderColor: t.axis,
        textStyle: { color: t.text, fontSize: 12 },
        confine: true, // 手機上 tooltip 不超出畫面
    };
}

/** 日期 x 軸：假日紅字、太密時自動跳著顯示 */
export function dateAxis(t: ChartTokens, dates: string[], gridIndex = 0, showLabels = true) {
    return {
        type: 'category' as const,
        gridIndex,
        data: dates,
        axisLine: { lineStyle: { color: t.axis } },
        axisTick: { show: false },
        axisLabel: {
            show: showLabels,
            color: (value?: string | number) => (value && isHoliday(String(value)) ? t.holiday : t.muted),
            formatter: (value: string) => (value.length === 10 ? shortDate(value) : value),
            hideOverlap: true,
            fontSize: 11,
        },
    };
}

export function valueAxis(t: ChartTokens, format: FormatType, gridIndex = 0, name?: string) {
    return {
        type: 'value' as const,
        gridIndex,
        name,
        nameTextStyle: { color: t.muted, fontSize: 11, align: 'left' as const },
        splitLine: { lineStyle: { color: t.grid } },
        axisLabel: { color: t.muted, fontSize: 11, formatter: (v: number) => formatValue(v, format === 'percent' ? 'percent' : format) },
    };
}

export function legendBase(t: ChartTokens) {
    return { top: 0, left: 0, icon: 'roundRect', itemWidth: 10, itemHeight: 10, textStyle: { color: t.text, fontSize: 12 } };
}

/** 長條：細、頂端圓角、相鄰之間留表面色縫隙 */
export function barStyle(color: string, t: ChartTokens, top = true) {
    return { color, borderRadius: top ? [4, 4, 0, 0] : 0, borderColor: t.surface, borderWidth: 1 };
}
