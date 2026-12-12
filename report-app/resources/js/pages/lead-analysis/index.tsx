import { BarChart } from '@/components/charts/bar-chart';
import { DonutChart } from '@/components/charts/donut-chart';
import { ChartCard } from '@/components/report/chart-card';
import { HeatmapTable } from '@/components/report/heatmap-table';
import { MockNotice } from '@/components/report/mock-notice';
import { Section } from '@/components/report/section';
import { countBy, leadsMock, STATUSES } from '@/features/leads/mock';
import ReportLayout from '@/layouts/report-layout';
import { useChartTokens } from '@/lib/chart-theme';
import type { ReportPageProps } from '@/types/report';
import { useMemo } from 'react';

/** 名單聯繫轉換分析：需要業務回填聯繫狀態（API 沒有），目前示意資料 */
export default function LeadAnalysisPage({ header }: ReportPageProps) {
    const t = useChartTokens();
    const leads = useMemo(() => leadsMock(header.filters.from, header.filters.to), [header.filters.from, header.filters.to]);
    const audiences = useMemo(() => [...new Set(leads.map((l) => l.audience))], [leads]);
    // 各受眾的聯繫狀態占比（百分比，熱點表用）
    const quality = audiences.map((a) => {
        const rows = leads.filter((l) => l.audience === a);
        return STATUSES.map((s) => rows.filter((l) => l.status === s).length / (rows.length || 1));
    });

    return (
        <ReportLayout header={header} title="名單聯繫轉換分析">
            <MockNotice what="這一頁（需要業務回填聯繫狀態）" />
            <Section title="名單聯繫狀態">
                <div className="grid gap-4 lg:grid-cols-2">
                    <ChartCard title="整體名單聯繫狀態分布">
                        <DonutChart name="聯繫狀態" items={countBy(leads, 'status')} height={300} />
                    </ChartCard>
                    <ChartCard title="名單區域來源分布">
                        <BarChart name="名單數" items={countBy(leads, 'region')} format="number" color={t.series[0]} horizontal height={300} />
                    </ChartCard>
                </div>
            </Section>
            <Section title="各受眾族群名單品質對比" description="每列是一個受眾，格子是各聯繫狀態的占比；「已預約」「已來訪」越深代表名單品質越好">
                <ChartCard title="受眾 × 聯繫狀態（占比）">
                    <HeatmapTable corner="受眾＼狀態" rowLabels={audiences} colLabels={[...STATUSES]} values={quality} format="percent" />
                </ChartCard>
            </Section>
        </ReportLayout>
    );
}
