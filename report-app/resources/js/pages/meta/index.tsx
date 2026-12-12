import { ChartCard } from '@/components/report/chart-card';
import { MockNotice } from '@/components/report/mock-notice';
import { Section } from '@/components/report/section';
import { AudienceCreativeHeatmap, AudienceFatigue, CreativeQuadrant, CreativeTable, LeadMix, MetaSummary } from '@/features/meta/meta-sections';
import { metaMock } from '@/features/meta/mock';
import ReportLayout from '@/layouts/report-layout';
import type { ReportPageProps } from '@/types/report';
import { useMemo } from 'react';

/** META 分析頁（目前示意資料；後端 MetaReportService 完成後改吃 report prop） */
export default function MetaPage({ header }: ReportPageProps) {
    const data = useMemo(() => metaMock(header.filters.from, header.filters.to), [header.filters.from, header.filters.to]);

    return (
        <ReportLayout header={header} title="META 分析">
            <MockNotice />
            <Section title="META 指標總覽">
                <MetaSummary data={data} />
            </Section>
            <Section title="META 受眾疲勞偵測 — 趨勢儀表板">
                <AudienceFatigue daily={data.daily} />
            </Section>
            <Section title="帶量主力與素材效益">
                <LeadMix daily={data.daily} />
            </Section>
            <Section title="廣告素材成效總覽">
                <ChartCard title="各素材成效">
                    <CreativeTable creatives={data.creatives} />
                </ChartCard>
            </Section>
            <Section title="受眾與素材交集熱點" description="顏色越深花費越高；— 表示該組合沒有投放">
                <ChartCard title="受眾 × 素材 花費與 FB 名單">
                    <AudienceCreativeHeatmap data={data} />
                </ChartCard>
            </Section>
            <Section title="META 活動 × 素材定位">
                <CreativeQuadrant creatives={data.creatives} />
            </Section>
        </ReportLayout>
    );
}
