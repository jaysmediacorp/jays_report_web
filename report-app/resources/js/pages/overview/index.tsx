import { Section } from '@/components/report/section';
import { CreativeRanking } from '@/features/overview/creative-ranking';
import { GoalCards } from '@/features/overview/goal-cards';
import { OverviewTrends } from '@/features/overview/overview-trends';
import ReportLayout from '@/layouts/report-layout';
import type { OverviewReport, ReportPageProps } from '@/types/report';

/** 整體概覽頁（真實資料）。頁面只負責排版，區塊都在 features/overview */
export default function OverviewPage({ header, report }: ReportPageProps & { report: OverviewReport }) {
    return (
        <ReportLayout header={header} title="整體概覽">
            <Section title="全渠道依廣告目標成效總覽">
                <GoalCards report={report} />
            </Section>
            <Section title="全渠道趨勢與素材混合分析">
                <OverviewTrends daily={report.daily} />
                <CreativeRanking from={header.filters.from} to={header.filters.to} />
            </Section>
        </ReportLayout>
    );
}
