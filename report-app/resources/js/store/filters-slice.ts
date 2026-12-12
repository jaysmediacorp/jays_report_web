import type { TimeUnit } from '@/lib/dates';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/**
 * 全站共用的篩選狀態。
 * 起訖日期以網址（?from=&to=）為準，由後端帶在 header.filters；這裡只放前端自己決定的東西：時間單位（日/週/月）。
 */
export interface FiltersState {
    timeUnit: TimeUnit;
}

const initialState: FiltersState = { timeUnit: 'day' };

/** 以「昨天」為訖日往回推 N 天（不含今天，和後端預設一致） */
export function lastDaysRange(days: number, today = new Date()): { from: string; to: string } {
    const to = new Date(today);
    to.setDate(to.getDate() - 1);
    const from = new Date(to);
    from.setDate(from.getDate() - (days - 1));
    const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { from: ymd(from), to: ymd(to) };
}

const filtersSlice = createSlice({
    name: 'filters',
    initialState,
    reducers: {
        setTimeUnit(state, action: PayloadAction<TimeUnit>) {
            state.timeUnit = action.payload;
        },
    },
});

export const { setTimeUnit } = filtersSlice.actions;
export default filtersSlice.reducer;
