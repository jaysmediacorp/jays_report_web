import { ChartCard } from '@/components/report/chart-card';
import { DataTable, type Column } from '@/components/report/data-table';
import { MockNotice } from '@/components/report/mock-notice';
import { Button } from '@/components/ui/button';
import { metaMock, type CreativeRow } from '@/features/meta/mock';
import { useMemo, useState } from 'react';

const PAGE_SIZE = 8;

const COLUMNS: Column<CreativeRow>[] = [
    { key: 'name', label: '素材' },
    { key: 'spend', label: '花費', format: 'currency' },
    { key: 'fb_leads', label: 'FB 名單', format: 'number' },
    { key: 'fb_cpl', label: 'FB 名單 CPL', format: 'currency' },
    { key: 'web_leads', label: '官網名單', format: 'number' },
    { key: 'web_cpl', label: '官網名單 CPL', format: 'currency' },
];

/** 各廣告素材 FB 名單 / 官網名單與 CPL 排行（依花費高到低，每頁 8 項） */
export function CreativeRanking({ from, to }: { from: string; to: string }) {
    const creatives = useMemo(() => metaMock(from, to).creatives.sort((a, b) => b.spend - a.spend), [from, to]);
    const [page, setPage] = useState(0);
    const pages = Math.ceil(creatives.length / PAGE_SIZE);
    const rows = creatives.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

    return (
        <ChartCard
            title="各廣告素材 CPL 與 FB 名單 / 官網名單 綜合排行"
            description={`依花費由高至低，第 ${page + 1} / ${pages} 頁・共 ${creatives.length} 項素材`}
            actions={
                <div className="flex gap-2">
                    <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>
                        上一頁
                    </Button>
                    <Button size="sm" variant="outline" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>
                        下一頁
                    </Button>
                </div>
            }
        >
            <div className="space-y-3">
                <MockNotice what="素材排行（需要廣告層級資料）" />
                <DataTable columns={COLUMNS} rows={rows} rowKey={(r) => r.name} />
            </div>
        </ChartCard>
    );
}
