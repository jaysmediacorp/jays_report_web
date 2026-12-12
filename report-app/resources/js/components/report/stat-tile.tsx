import { Card, CardContent } from '@/components/ui/card';
import { formatChange, formatValue, type FormatType } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface StatChip {
    label: string;
    value: string;
}

interface StatTileProps {
    label: string;
    value: number | null;
    format: FormatType;
    /** 和前期比較的變化率（0.12 = ↑12%），null 不顯示 */
    change?: number | null;
    /** 成本類指標上升是壞事（紅色） */
    lowerIsBetter?: boolean;
    /** 下方小標籤，例「點擊數: 28,901」「名單廣告 $556,216 / 67%」 */
    chips?: StatChip[];
    className?: string;
}

/**
 * 大數字指標格（META 總花費、GA4 新使用者…）。
 * 例：<StatTile label="META 總花費" value={834710} format="currency" chips={[{ label: '名單廣告', value: '$556,216 / 67%' }]} />
 */
export function StatTile({ label, value, format, change = null, lowerIsBetter = false, chips = [], className }: StatTileProps) {
    const good = change === null ? null : lowerIsBetter ? change < 0 : change > 0;

    return (
        <Card className={cn('min-w-0 gap-0', className)}>
            <CardContent className="space-y-3 p-4 sm:p-5">
                <div className="text-muted-foreground text-sm">{label}</div>
                <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-2xl font-bold tabular-nums sm:text-3xl">{formatValue(value, format)}</span>
                    {change !== null && (
                        <span className={cn('text-xs font-semibold', good ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400')}>
                            {formatChange(change)} <span className="text-muted-foreground font-normal">vs 前期</span>
                        </span>
                    )}
                </div>
                {chips.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 border-t pt-3">
                        {chips.map((chip) => (
                            <span key={chip.label} className="bg-muted rounded-md px-2 py-1 text-xs">
                                <span className="text-muted-foreground">{chip.label}</span> <span className="font-semibold tabular-nums">{chip.value}</span>
                            </span>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
