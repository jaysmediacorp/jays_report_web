import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface ChartCardProps {
    title: string;
    description?: string;
    /** 右上角的按鈕（分頁、切換） */
    actions?: ReactNode;
    className?: string;
    children: ReactNode;
}

/** 裝圖表或表格的卡片：每張圖都包在這裡，標題樣式一致 */
export function ChartCard({ title, description, actions, className, children }: ChartCardProps) {
    return (
        <Card className={cn('min-w-0 gap-0', className)}>
            <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 space-y-0 p-4 pb-2 sm:p-5 sm:pb-2">
                <div className="space-y-1">
                    <CardTitle className="text-base">{title}</CardTitle>
                    {description && <CardDescription className="text-xs">{description}</CardDescription>}
                </div>
                {actions}
            </CardHeader>
            <CardContent className="p-4 pt-2 sm:p-5 sm:pt-2">{children}</CardContent>
        </Card>
    );
}
