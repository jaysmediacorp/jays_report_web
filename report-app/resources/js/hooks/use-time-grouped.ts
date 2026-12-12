import { groupByTime } from '@/lib/dates';
import { useAppSelector } from '@/store/hooks';
import { useMemo } from 'react';

/**
 * 依篩選列選的時間單位（日/週/月）把每日資料分組加總。
 * 只加總 sumKeys；比率（CTR、CPA…）請在拿到結果後用加總值重算。
 * 例：const rows = useTimeGrouped(daily, ['spend', 'clicks', 'impressions']);
 */
export function useTimeGrouped<T extends { date: string }>(rows: T[], sumKeys: (keyof T)[]): T[] {
    const unit = useAppSelector((state) => state.filters.timeUnit);
    // sumKeys 通常是常數陣列，用字串當依賴避免每次重算
    const keys = sumKeys.join(',');
    // eslint-disable-next-line react-hooks/exhaustive-deps
    return useMemo(() => groupByTime(rows, unit, sumKeys), [rows, unit, keys]);
}
