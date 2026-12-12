import { KEYWORD_CONFIG } from '@/features/media/configs';
import { MediaAnalysis } from '@/features/media/media-analysis';
import { mediaMock } from '@/features/media/mock';
import ReportLayout from '@/layouts/report-layout';
import type { ReportPageProps } from '@/types/report';
import { useMemo } from 'react';

const DIMS = ['地區字','品牌字','特區字','需求字','競品字'];

/** 關鍵字分析頁：版面由 features/media/configs.tsx 的 KEYWORD_CONFIG 決定（目前示意資料） */
export default function KeywordPage({ header }: ReportPageProps) {
    const { from, to } = header.filters;
    const data = useMemo(() => mediaMock(12, from, to, DIMS, { spend: 5200, ctr: 0.045, convRate: 0.02 }), [from, to]);

    return (
        <ReportLayout header={header} title="關鍵字分析">
            <MediaAnalysis config={KEYWORD_CONFIG} daily={data.daily} rows={data.rows} />
        </ReportLayout>
    );
}
