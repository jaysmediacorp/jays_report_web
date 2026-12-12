import { describe, expect, it } from 'vitest';
import { bucketKey, eachDay, groupByTime, isHoliday } from './dates';

describe('dates', () => {
    it('lists every day including both ends', () => {
        expect(eachDay('2026-11-29', '2026-12-02')).toEqual(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02']);
    });

    it('marks weekends and national holidays', () => {
        expect(isHoliday('2026-11-28')).toBe(true); // 週六
        expect(isHoliday('2026-10-10')).toBe(true); // 國慶
        expect(isHoliday('2026-11-25')).toBe(false);
    });

    it('weeks start on Monday', () => {
        expect(bucketKey('2026-12-06', 'week')).toBe('2026-11-30'); // 週日 → 當週週一
        expect(bucketKey('2026-12-06', 'month')).toBe('2026-12');
    });

    it('sums only listed keys when grouping', () => {
        const rows = [
            { date: '2026-11-30', spend: 100, ctr: 0.1 },
            { date: '2026-12-01', spend: 50, ctr: 0.5 },
        ];
        expect(groupByTime(rows, 'week', ['spend'])).toEqual([{ date: '2026-11-30', spend: 150, ctr: 0.1 }]);
    });
});
