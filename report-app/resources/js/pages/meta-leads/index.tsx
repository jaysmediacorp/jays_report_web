import { DonutChart } from '@/components/charts/donut-chart';
import { TrendChart } from '@/components/charts/trend-chart';
import { ChartCard } from '@/components/report/chart-card';
import { DataTable } from '@/components/report/data-table';
import { MockNotice } from '@/components/report/mock-notice';
import { Section } from '@/components/report/section';
import { StatTile } from '@/components/report/stat-tile';
import { Button } from '@/components/ui/button';
import { countBy, leadsMock, type LeadRow } from '@/features/leads/mock';
import { useTimeGrouped } from '@/hooks/use-time-grouped';
import ReportLayout from '@/layouts/report-layout';
import { useChartTokens } from '@/lib/chart-theme';
import type { ReportPageProps } from '@/types/report';
import { ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';

const PAGE_SIZE = 20;

/** META 名單頁：逐筆名單（個資遮罩）+ 狀態分布 + 每日進單（目前示意資料） */
export default function MetaLeadsPage({ header }: ReportPageProps) {
    const t = useChartTokens();
    const leads = useMemo(() => leadsMock(header.filters.from, header.filters.to), [header.filters.from, header.filters.to]);
    const [page, setPage] = useState(0);
    const perDay = useMemo(() => countBy(leads, 'date').map((d) => ({ date: d.label, count: d.value })).sort((a, b) => a.date.localeCompare(b.date)), [leads]);
    const daily = useTimeGrouped(perDay, ['count']);
    const contacted = leads.filter((l) => l.status !== '未聯繫').length;

    return (
        <ReportLayout header={header} title="META 名單">
            <MockNotice />
            <Section title="名單總覽">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    <StatTile label="區間名單" value={leads.length} format="number" />
                    <StatTile label="META 名單" value={leads.filter((l) => l.channel === 'META').length} format="number" />
                    <StatTile label="已聯繫比例" value={contacted / (leads.length || 1)} format="percent" />
                    <StatTile label="已預約 / 來訪" value={leads.filter((l) => l.status === '已預約' || l.status === '已來訪').length} format="number" />
                </div>
            </Section>
            <Section title="名單分析圖表">
                <div className="grid gap-4 lg:grid-cols-3">
                    <ChartCard title="每日進單數" className="lg:col-span-2">
                        <TrendChart rows={daily} format="number" height={260} series={[{ name: '名單數', type: 'bar', color: t.series[0], value: (r) => (r as (typeof daily)[number]).count }]} />
                    </ChartCard>
                    <ChartCard title="聯繫狀態分布">
                        <DonutChart name="聯繫狀態" items={countBy(leads, 'status')} />
                    </ChartCard>
                </div>
            </Section>
            <Section
                title="名單明細"
                description={`共 ${leads.length} 筆，第 ${page + 1} / ${Math.ceil(leads.length / PAGE_SIZE)} 頁`}
                actions={
                    <div className="flex gap-2">
                        <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>
                            上一頁
                        </Button>
                        <Button size="sm" variant="outline" disabled={(page + 1) * PAGE_SIZE >= leads.length} onClick={() => setPage(page + 1)}>
                            下一頁
                        </Button>
                        <Button size="sm" variant="outline" disabled title="正式版提供，匯出會留稽核紀錄">
                            匯出 .xlsx
                        </Button>
                    </div>
                }
            >
                <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                    <ShieldCheck className="size-4" aria-hidden /> 姓名與電話預設遮罩；查看完整資料需權限，系統會記錄誰在何時看過。
                </p>
                <ChartCard title="逐筆名單">
                    <DataTable<LeadRow>
                        rowKey={(r) => r.id}
                        rows={leads.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)}
                        columns={[
                            { key: 'date', label: '進單日期' },
                            { key: 'name', label: '姓名' },
                            { key: 'phone', label: '電話' },
                            { key: 'channel', label: '渠道' },
                            { key: 'audience', label: '受眾' },
                            { key: 'creative', label: '素材' },
                            { key: 'region', label: '地區' },
                            { key: 'status', label: '聯繫狀態' },
                        ]}
                    />
                </ChartCard>
            </Section>
        </ReportLayout>
    );
}
