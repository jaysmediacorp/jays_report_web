import { PMAX_CONFIG } from '@/features/media/configs';
import { MediaAnalysis } from '@/features/media/media-analysis';
import { mediaMock } from '@/features/media/mock';
import ReportLayout from '@/layouts/report-layout';
import type { ReportPageProps } from '@/types/report';
import { useMemo } from 'react';

const DIMS = ['地圖廣告-在地生活','地圖廣告-交通優勢','地圖廣告-公設實景','品牌形象'];

/** PMAX 分析頁：版面由 features/media/configs.tsx 的 PMAX_CONFIG 決定（目前示意資料） */
export default function PmaxPage({ header }: ReportPageProps) {
    const { from, to } = header.filters;
    const data = useMemo(() => mediaMock(11, from, to, DIMS, { spend: 2800, ctr: 0.06, convRate: 0.35 }), [from, to]);

    return (
        <ReportLayout header={header} title="PMAX 分析">
            <MediaAnalysis config={PMAX_CONFIG} daily={data.daily} rows={data.rows} />
        </ReportLayout>
    );
}
