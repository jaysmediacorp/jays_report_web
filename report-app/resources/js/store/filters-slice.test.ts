import { describe, expect, it } from 'vitest';
import reducer, { lastDaysRange, setTimeUnit } from './filters-slice';

describe('filters slice', () => {
    it('defaults to daily', () => {
        expect(reducer(undefined, { type: 'init' }).timeUnit).toBe('day');
    });

    it('changes time unit', () => {
        expect(reducer(undefined, setTimeUnit('week')).timeUnit).toBe('week');
    });

    it('last N days ends yesterday', () => {
        expect(lastDaysRange(7, new Date(2026, 11, 9))).toEqual({ from: '2026-12-02', to: '2026-12-08' });
    });
});
