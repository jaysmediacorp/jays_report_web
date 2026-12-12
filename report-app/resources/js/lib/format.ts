// 數字格式化：全站只用這裡的函式，不要在元件裡各寫一份。null（分母為 0）一律顯示「—」。

export type FormatType = 'currency' | 'number' | 'percent' | 'decimal';

const EMPTY = '—';

export function formatCurrency(value: number | null): string {
    return value === null ? EMPTY : '$' + Math.round(value).toLocaleString('en-US');
}

export function formatNumber(value: number | null): string {
    return value === null ? EMPTY : Math.round(value).toLocaleString('en-US');
}

/** 0.0456 → 4.56% */
export function formatPercent(value: number | null, digits = 2): string {
    return value === null ? EMPTY : (value * 100).toFixed(digits) + '%';
}

export function formatDecimal(value: number | null, digits = 2): string {
    return value === null ? EMPTY : value.toFixed(digits);
}

export function formatValue(value: number | null, type: FormatType): string {
    switch (type) {
        case 'currency':
            return formatCurrency(value);
        case 'percent':
            return formatPercent(value);
        case 'decimal':
            return formatDecimal(value);
        default:
            return formatNumber(value);
    }
}

/** 和前期比較：0.12 → ↑12.0%、-0.05 → ↓5.0% */
export function formatChange(value: number | null): string {
    if (value === null) return EMPTY;
    const arrow = value > 0 ? '↑' : value < 0 ? '↓' : '';
    return arrow + Math.abs(value * 100).toFixed(1) + '%';
}
