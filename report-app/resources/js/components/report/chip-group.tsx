import { cn } from '@/lib/utils';

interface ChipGroupProps {
    options: string[];
    value: string;
    onChange: (value: string) => void;
    /** 第一個選項（例「全部受眾」），選它代表不篩選 */
    allLabel?: string;
    ariaLabel: string;
}

/** 一排可點選的標籤（受眾篩選…），手機上左右滑動 */
export function ChipGroup({ options, value, onChange, allLabel, ariaLabel }: ChipGroupProps) {
    const items = allLabel ? [allLabel, ...options] : options;

    return (
        <div role="radiogroup" aria-label={ariaLabel} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {items.map((item) => (
                <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={value === item}
                    onClick={() => onChange(item)}
                    className={cn(
                        'shrink-0 rounded-full border px-3 py-1 text-sm whitespace-nowrap transition-colors',
                        value === item ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted',
                    )}
                >
                    {item}
                </button>
            ))}
        </div>
    );
}
