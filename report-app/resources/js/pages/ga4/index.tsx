import { MockNotice } from '@/components/report/mock-notice';
import { Section } from '@/components/report/section';
import { Ga4Audience, Ga4Overview, Ga4Traffic, ga4Mock } from '@/features/ga4/ga4-sections';
import ReportLayout from '@/layouts/report-layout';
import type { ReportPageProps } from '@/types/report';
import { useMemo } from 'react';

/** GA4 網站分析頁（目前示意資料；總數取自 11/25 對帳的真實值） */
export default function Ga4Page({ header }: ReportPageProps) {
    const data = useMemo(() => ga4Mock(header.filters.from, header.filters.to), [header.filters.from, header.filters.to]);

    return (
        <ReportLayout header={header} title="GA4 網站分析">
            <MockNotice />
            <Section title="網站流量總覽">
                <Ga4Overview data={data} />
            </Section>
            <Section title="訪客輪廓" description="年齡、性別、裝置以工作階段計算（和參考報表一致）">
                <Ga4Audience data={data} />
            </Section>
            <Section title="流量來源與轉換事件">
                <Ga4Traffic data={data} />
            </Section>
        </ReportLayout>
    );
}
