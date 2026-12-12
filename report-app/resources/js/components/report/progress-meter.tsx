import { cn } from '@/lib/utils';

interface ProgressMeterProps {
    label: string;
    /** 0.42 = 42%，null 表示沒有設定目標 */
    ratio: number | null;
    /** 進度條下方的說明，例「區間花費 $890,543 / 目標 $300,000」 */
    caption: string;
    /** 超過 100% 是好事（名單）還是壞事（CPL） */
    overIsBad?: boolean;
}

/** 預算進度條：花費進度、名單達成率、CPL vs 上限都用這一個 */
export function ProgressMeter({ label, ratio, caption, overIsBad = false }: ProgressMeterProps) {
    const pct = ratio === null ? 0 : Math.round(ratio * 1000) / 10;
    const warn = ratio !== null && (overIsBad ? ratio > 1 : false);

    return (
        <div className="space-y-1">
            <div className="flex items-baseline justify-between text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className={cn('font-semibold tabular-nums', warn && 'text-destructive')}>{ratio === null ? '未設定' : `${pct}%`}</span>
            </div>
            <div className="bg-muted h-2 overflow-hidden rounded-full" role="progressbar" aria-valuenow={pct} aria-label={label}>
                <div className={cn('h-full rounded-full', warn ? 'bg-destructive' : 'bg-primary')} style={{ width: `${Math.min(pct, 100)}%` }} />
            </div>
            <p className="text-muted-foreground text-xs">{caption}</p>
        </div>
    );
}
