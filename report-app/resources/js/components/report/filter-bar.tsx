import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { TimeUnit } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { lastDaysRange, setTimeUnit } from '@/store/filters-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { router } from '@inertiajs/react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';

const UNITS: { value: TimeUnit; label: string }[] = [
    { value: 'day', label: '日' },
    { value: 'week', label: '週' },
    { value: 'month', label: '月' },
];

/**
 * 每個報表頁共用的篩選列。
 * 改日期 = 換網址（?from=&to=），後端重新給資料，連結可以直接分享；時間單位（日/週/月）只在前端分組，存在 Redux。
 * 手機上預設收合，點「篩選」展開。
 */
export function FilterBar({ from, to }: { from: string; to: string }) {
    const dispatch = useAppDispatch();
    const timeUnit = useAppSelector((state) => state.filters.timeUnit);
    const [draft, setDraft] = useState({ from, to });
    const [open, setOpen] = useState(false);

    useEffect(() => setDraft({ from, to }), [from, to]);

    const apply = (range: { from: string; to: string }) =>
        router.get(window.location.pathname, range, { preserveScroll: true, preserveState: true });

    return (
        <div className="bg-card rounded-xl border">
            <button type="button" className="flex w-full items-center justify-between px-4 py-3 text-sm md:hidden" onClick={() => setOpen(!open)} aria-expanded={open}>
                <span className="flex items-center gap-2 font-semibold">
                    <SlidersHorizontal className="size-4" aria-hidden /> 篩選
                </span>
                <span className="text-muted-foreground flex items-center gap-1">
                    {from} ~ {to}・{UNITS.find((u) => u.value === timeUnit)?.label}
                    <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden />
                </span>
            </button>
            <div className={cn('flex-col gap-3 px-4 pb-4 md:flex md:flex-row md:flex-wrap md:items-center md:py-3', open ? 'flex' : 'hidden')}>
                <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-sm">時間單位</span>
                    <div className="flex rounded-lg border p-0.5" role="radiogroup" aria-label="時間單位">
                        {UNITS.map((u) => (
                            <button
                                key={u.value}
                                type="button"
                                role="radio"
                                aria-checked={timeUnit === u.value}
                                onClick={() => dispatch(setTimeUnit(u.value))}
                                className={cn('rounded-md px-3 py-1 text-sm', timeUnit === u.value ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}
                            >
                                {u.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-muted-foreground text-sm">檢視區間</span>
                    <Input type="date" className="w-[9.5rem]" value={draft.from} max={draft.to} onChange={(e) => setDraft({ ...draft, from: e.target.value })} aria-label="起日" />
                    <span className="text-muted-foreground">至</span>
                    <Input type="date" className="w-[9.5rem]" value={draft.to} min={draft.from} onChange={(e) => setDraft({ ...draft, to: e.target.value })} aria-label="訖日" />
                    <Button size="sm" onClick={() => apply(draft)}>
                        確定篩選
                    </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                    {[7, 14, 30].map((days) => (
                        <Button key={days} size="sm" variant="outline" onClick={() => apply(lastDaysRange(days))}>
                            近 {days} 天
                        </Button>
                    ))}
                </div>
            </div>
        </div>
    );
}
