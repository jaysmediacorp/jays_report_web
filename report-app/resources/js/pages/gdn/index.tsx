import { GDN_CONFIG } from '@/features/media/configs';
import { MediaAnalysis } from '@/features/media/media-analysis';
import { mediaMock } from '@/features/media/mock';
import ReportLayout from '@/layouts/report-layout';
import type { ReportPageProps } from '@/types/report';
import { useMemo } from 'react';

const DIMS = ['再行銷受眾','自訂意向-購屋','類似受眾'];

/** GDN 分析頁：版面由 features/media/configs.tsx 的 GDN_CONFIG 決定（目前示意資料） */
export default function GdnPage({ header }: ReportPageProps) {
    const { from, to } = header.filters;
    const data = useMemo(() => mediaMock(14, from, to, DIMS, { spend: 1500, ctr: 0.008, convRate: 0.04 }), [from, to]);

    return (
        <ReportLayout header={header} title="GDN 分析">
            <MediaAnalysis config={GDN_CONFIG} daily={data.daily} rows={data.rows} />
        </ReportLayout>
    );
}
