import type { ReactNode } from 'react';

/** 報表的一個大區塊：標題 + 說明 + 內容。例：「全渠道依廣告目標成效總覽」 */
export function Section({ title, description, actions, children }: { title: string; description?: string; actions?: ReactNode; children: ReactNode }) {
    return (
        <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                    <h2 className="text-lg font-bold tracking-tight">{title}</h2>
                    {description && <p className="text-muted-foreground text-sm">{description}</p>}
                </div>
                {actions}
            </div>
            {children}
        </section>
    );
}
