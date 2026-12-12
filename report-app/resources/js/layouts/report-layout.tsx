import { BudgetPanel } from '@/components/report/budget-panel';
import { FilterBar } from '@/components/report/filter-bar';
import { Button } from '@/components/ui/button';
import { useSyncProjectMutation } from '@/features/report/report-api';
import { REPORT_TABS } from '@/features/report/tabs';
import { useAppearance, type Appearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';
import type { ReportHeader } from '@/types/report';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';

interface ReportLayoutProps {
    header: ReportHeader;
    /** 分頁標題（瀏覽器分頁名稱用） */
    title: string;
    children: ReactNode;
}

/**
 * 所有報表分頁共用的外框（照參考報表）：
 * 標題列 → 預算三進度條 → 分頁標籤 → 篩選列 → 頁面內容。
 * 手機：標籤列左右滑動、篩選列收合、按鈕換行。
 */
export default function ReportLayout({ header, title, children }: ReportLayoutProps) {
    const { auth } = usePage<SharedData>().props;
    const { appearance, updateAppearance } = useAppearance();
    const [sync, { isLoading: syncing }] = useSyncProjectMutation();
    const isStaff = ['admin', 'optimizer'].includes(String(auth.user?.role));
    const currentRoute = route().current() ?? '';
    const activeTab = useRef<HTMLAnchorElement>(null);

    // 手機上把目前的分頁捲到看得到的位置
    useEffect(() => activeTab.current?.scrollIntoView({ block: 'nearest', inline: 'center' }), [currentRoute]);

    const forceSync = async () => {
        await sync({ projectId: header.project.id, ...header.filters });
        router.reload();
    };

    return (
        <div className="bg-background min-h-screen">
            <Head title={`${header.project.name}｜${title}`} />

            {/* 標題列 */}
            <header className="bg-card border-b">
                <div className="mx-auto max-w-7xl space-y-3 px-4 py-5 sm:px-6">
                    <Link href={route('dashboard')} className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs">
                        <ArrowLeft className="size-3" aria-hidden /> 案子列表
                    </Link>
                    <p className="text-primary text-[11px] font-bold tracking-[0.2em]">AD PERFORMANCE / CLIENT REPORT</p>
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        廣告數據儀表板<span className="text-muted-foreground mx-2">・</span>
                        {header.project.name}
                    </h1>
                    <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        <span>
                            檢視區間：
                            <b className="text-foreground">
                                {header.filters.from} ~ {header.filters.to}
                            </b>
                        </span>
                        <span>資料更新時間：{header.last_synced_at ?? '尚未同步'}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <select
                            aria-label="顯示模式"
                            className="bg-card h-8 rounded-md border px-2 text-sm"
                            value={appearance}
                            onChange={(e) => updateAppearance(e.target.value as Appearance)}
                        >
                            <option value="light">淺色模式</option>
                            <option value="dark">深色模式</option>
                            <option value="system">跟隨系統</option>
                        </select>
                        {isStaff && (
                            <Button size="sm" onClick={forceSync} disabled={syncing}>
                                <RefreshCw className={cn('size-4', syncing && 'animate-spin')} aria-hidden />
                                {syncing ? '更新中…' : '強制更新'}
                            </Button>
                        )}
                        <Button size="sm" variant="outline" disabled title="之後提供 PDF / Excel 匯出">
                            匯出報告
                        </Button>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
                <BudgetPanel budget={header.budget} />

                {/* 分頁標籤：桌機換行、手機左右滑 */}
                <nav aria-label="報表分頁" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                    <ul className="flex gap-2 pb-1 sm:flex-wrap">
                        {REPORT_TABS.map((tab) => {
                            const active = currentRoute === tab.route;
                            return (
                                <li key={tab.route} className="shrink-0">
                                    <Link
                                        ref={active ? activeTab : undefined}
                                        href={route(tab.route, { project: header.project.id, ...header.filters })}
                                        preserveScroll
                                        aria-current={active ? 'page' : undefined}
                                        className={cn(
                                            'flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                                            active ? 'bg-primary text-primary-foreground border-primary shadow-sm' : 'bg-card hover:bg-muted',
                                        )}
                                    >
                                        <tab.icon className="size-4" aria-hidden />
                                        {tab.label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <FilterBar from={header.filters.from} to={header.filters.to} />

                <main className="space-y-8 pb-10">{children}</main>
            </div>
        </div>
    );
}
