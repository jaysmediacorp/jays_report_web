import { YOUTUBE_CONFIG } from '@/features/media/configs';
import { MediaAnalysis } from '@/features/media/media-analysis';
import { mediaMock } from '@/features/media/mock';
import ReportLayout from '@/layouts/report-layout';
import type { ReportPageProps } from '@/types/report';
import { useMemo } from 'react';

const DIMS = ['李佳玲2_1026-1108-1122','朱芳君2_1026-1108-1122'];

/** YouTube 分析頁：版面由 features/media/configs.tsx 的 YOUTUBE_CONFIG 決定（目前示意資料） */
export default function YoutubePage({ header }: ReportPageProps) {
    const { from, to } = header.filters;
    const data = useMemo(() => mediaMock(13, from, to, DIMS, { spend: 2200, ctr: 0.003, convRate: 0.05, viewRate: 0.42 }), [from, to]);

    return (
        <ReportLayout header={header} title="YouTube 分析">
            <MediaAnalysis config={YOUTUBE_CONFIG} daily={data.daily} rows={data.rows} />
        </ReportLayout>
    );
}
