import { useEffect, useState } from 'react';

/**
 * 圖表配色與座標軸樣式（全站唯一來源）。
 * 類別色照固定順序使用、不循環；顏色跟著「實體」走（META 永遠是藍色），不跟排名走。
 * 色票經色盲安全驗證（dataviz palette），淺色 / 深色模式各一組。
 */
const CATEGORICAL = {
    light: ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'],
    dark: ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#008300', '#9085e9', '#e66767'],
};

/** 媒體固定對應類別色的第幾格（新增媒體往後排，不要改既有順序） */
export const MEDIA = {
    meta: { label: 'META', slot: 0 },
    search: { label: '關鍵字', slot: 1 },
    pmax: { label: 'PMAX', slot: 2 },
    video: { label: 'YouTube', slot: 3 },
    display: { label: 'GDN', slot: 4 },
    other: { label: '其他', slot: 6 },
} as const;
export type MediaKey = keyof typeof MEDIA;

/** 單一色相深淺（熱點表用），淺 → 深 */
export const SEQUENTIAL = ['#cde2fb', '#9ec5f4', '#6da7ec', '#3987e5', '#256abf', '#184f95', '#0d366b'];

/** 狀態色：只用在好/警告/嚴重，必須搭配圖示或文字 */
export const STATUS = { good: '#0ca30c', warning: '#fab219', serious: '#ec835a', critical: '#d03b3b' };

export interface ChartTokens {
    dark: boolean;
    series: string[];
    text: string;
    muted: string;
    grid: string;
    axis: string;
    surface: string;
    holiday: string;
}

export function chartTokens(dark: boolean): ChartTokens {
    return {
        dark,
        series: dark ? CATEGORICAL.dark : CATEGORICAL.light,
        text: dark ? '#f0efec' : '#1c2733',
        muted: dark ? '#a3a9b3' : '#5c6773',
        grid: dark ? '#2a2f37' : '#e8ebef',
        axis: dark ? '#3a404a' : '#cfd5dc',
        surface: dark ? '#1a1d22' : '#ffffff',
        holiday: '#d03b3b',
    };
}

export function mediaColor(tokens: ChartTokens, media: MediaKey): string {
    return tokens.series[MEDIA[media].slot];
}

/** 監聽 <html class="dark">，切換深淺色時圖表跟著重畫 */
export function useChartTokens(): ChartTokens {
    const isDark = () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    const [dark, setDark] = useState(isDark);

    useEffect(() => {
        const observer = new MutationObserver(() => setDark(isDark()));
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        return () => observer.disconnect();
    }, []);

    return chartTokens(dark);
}
