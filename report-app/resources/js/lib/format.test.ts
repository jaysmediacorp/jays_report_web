import { describe, expect, it } from 'vitest';
import { formatChange, formatCurrency, formatPercent, formatValue } from './format';

describe('format', () => {
    it('formats currency with thousands separator', () => {
        expect(formatCurrency(446393)).toBe('$446,393');
        expect(formatCurrency(356.54)).toBe('$357');
    });

    it('shows dash when value is null (zero denominator)', () => {
        expect(formatCurrency(null)).toBe('—');
        expect(formatPercent(null)).toBe('—');
    });

    it('formats ratio as percent', () => {
        expect(formatPercent(0.0456)).toBe('4.56%');
    });

    it('formats change against previous period with arrow', () => {
        expect(formatChange(0.12)).toBe('↑12.0%');
        expect(formatChange(-0.05)).toBe('↓5.0%');
    });

    it('dispatches by format type', () => {
        expect(formatValue(1234.4, 'number')).toBe('1,234');
        expect(formatValue(0.5, 'percent')).toBe('50.00%');
    });
});
