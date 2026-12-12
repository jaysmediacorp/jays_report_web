// 日期工具：產生日期清單、判斷假日（圖表 x 軸紅字）、日/週/月分組。

export type TimeUnit = 'day' | 'week' | 'month';

export function ymd(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parse(date: string): Date {
    const [y, m, d] = date.split('-').map(Number);
    return new Date(y, m - 1, d);
}

/** from ~ to 每一天（含頭尾） */
export function eachDay(from: string, to: string): string[] {
    const days: string[] = [];
    for (let d = parse(from); d <= parse(to); d.setDate(d.getDate() + 1)) days.push(ymd(d));
    return days;
}

/** 國定假日（週末另外判斷）。每年初依人事行政總處辦公日曆更新 */
const HOLIDAYS = new Set(['2026-10-09', '2026-10-10', '2026-10-26', '2027-01-01']);

export function isHoliday(date: string): boolean {
    const day = parse(date).getDay();
    return day === 0 || day === 6 || HOLIDAYS.has(date);
}

/** 圖表 x 軸標籤：2026-11-25 → 11/25 */
export function shortDate(date: string): string {
    return date.slice(5).replace('-', '/');
}

/** 這一天屬於哪一組（週一當週起點） */
export function bucketKey(date: string, unit: TimeUnit): string {
    if (unit === 'day') return date;
    if (unit === 'month') return date.slice(0, 7);
    const d = parse(date);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return ymd(d);
}

/**
 * 把每日資料依日/週/月加總。只加總 sumKeys 列出的欄位；比率（CTR、CPA）請在分組後重算，不能相加。
 * 例：groupByTime(daily, 'week', ['spend', 'clicks'])
 */
export function groupByTime<T extends { date: string }>(rows: T[], unit: TimeUnit, sumKeys: (keyof T)[]): T[] {
    if (unit === 'day') return rows;
    const groups = new Map<string, T>();
    for (const row of rows) {
        const key = bucketKey(row.date, unit);
        const acc = groups.get(key) ?? ({ ...row, date: key } as T);
        if (groups.has(key)) {
            for (const k of sumKeys) (acc[k] as number) = (Number(acc[k]) || 0) + (Number(row[k]) || 0);
        }
        groups.set(key, acc);
    }
    return [...groups.values()];
}
