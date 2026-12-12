import { ChartCard } from '@/components/report/chart-card';
import { DataTable, type Column } from '@/components/report/data-table';
import { Section } from '@/components/report/section';
import type { MediaConfig } from './media-analysis';
import type { DimRow } from './mock';

// 四個 Google 媒體頁的設定物件。要調整某頁顯示什麼，只改這裡。

const col = (key: keyof DimRow, label: string, format: Column<DimRow>['format']): Column<DimRow> => ({ key, label, format });
const nameCol = (label: string): Column<DimRow> => ({ key: 'name', label });

export const PMAX_CONFIG: MediaConfig = {
    name: 'PMAX',
    dimLabel: '素材群組',
    stackLabel: '轉換數',
    note: 'PMAX 由 Google 自動分配版位與受眾，API 沒有「依受眾」拆的成效，所以這頁以素材群組為單位。',
    tiles: [
        { label: '花費', value: (s) => s.spend, format: 'currency' },
        { label: 'CTR', value: (s) => s.ctr, format: 'percent' },
        { label: '轉換（地圖導航、來電…）', value: (s) => s.conversions, format: 'number' },
        { label: 'CPA', value: (s) => s.cpa, format: 'currency', lowerIsBetter: true },
    ],
    split: (t) => ({
        title: '轉換數 vs CPA 趨勢',
        top: { name: '轉換數', type: 'bar', format: 'number', color: t.series[2], value: (r) => r.conversions },
        bottom: { name: 'CPA', type: 'line', format: 'currency', color: t.series[7], value: (r) => (r.conversions ? r.spend / r.conversions : null) },
    }),
    columns: [nameCol('素材群組'), col('spend', '花費', 'currency'), col('impressions', '曝光', 'number'), col('clicks', '點擊', 'number'), col('ctr', 'CTR', 'percent'), col('conversions', '轉換', 'number'), col('cpa', 'CPA', 'currency')],
};

const SEARCH_TERMS = [
    { term: '新潤安曼莊園', group: '品牌字', clicks: 112, conversions: 3, ctr: 0.21 },
    { term: '林口 新成屋', group: '地區字', clicks: 86, conversions: 1, ctr: 0.064 },
    { term: '桃園 3房 預售屋', group: '需求字', clicks: 54, conversions: 0, ctr: 0.041 },
    { term: '遠雄 林口', group: '競品字', clicks: 47, conversions: 0, ctr: 0.032 },
];

export const KEYWORD_CONFIG: MediaConfig = {
    name: '關鍵字',
    dimLabel: '字組',
    stackLabel: '轉換數',
    tiles: [
        { label: '花費', value: (s) => s.spend, format: 'currency' },
        { label: 'CTR', value: (s) => s.ctr, format: 'percent' },
        { label: '官網名單', value: (s) => s.web_leads, format: 'number' },
        { label: '官網名單 CPL', value: (s) => s.web_cpl, format: 'currency', lowerIsBetter: true },
    ],
    split: (t) => ({
        title: '點擊數 vs CPC 趨勢',
        top: { name: '點擊數', type: 'bar', format: 'number', color: t.series[1], value: (r) => r.clicks },
        bottom: { name: 'CPC', type: 'line', format: 'currency', color: t.series[3], value: (r) => (r.clicks ? r.spend / r.clicks : null) },
    }),
    columns: [nameCol('字組（廣告群組）'), col('spend', '花費', 'currency'), col('impressions', '曝光', 'number'), col('clicks', '點擊', 'number'), col('ctr', 'CTR', 'percent'), col('cpc', 'CPC', 'currency'), col('conversions', '轉換', 'number'), col('web_leads', '官網名單', 'number'), col('web_cpl', '官網名單 CPL', 'currency')],
    extra: (
        <Section title="搜尋字詞" description="使用者實際搜尋什麼字觸發廣告（API：search_term_view）">
            <ChartCard title="點擊最多的搜尋字詞">
                <DataTable
                    rowKey={(r) => r.term}
                    rows={SEARCH_TERMS}
                    columns={[
                        { key: 'term', label: '搜尋字詞' },
                        { key: 'group', label: '字組' },
                        { key: 'clicks', label: '點擊', format: 'number' },
                        { key: 'ctr', label: 'CTR', format: 'percent' },
                        { key: 'conversions', label: '轉換', format: 'number' },
                    ]}
                />
            </ChartCard>
        </Section>
    ),
};

export const YOUTUBE_CONFIG: MediaConfig = {
    name: 'YouTube',
    dimLabel: '影片',
    stackLabel: '轉換數',
    tiles: [
        { label: '花費', value: (s) => s.spend, format: 'currency' },
        { label: '觀看數', value: (s) => s.video_views, format: 'number' },
        { label: 'VTR（觀看率）', value: (s) => s.vtr, format: 'percent' },
        { label: 'CPV（每次觀看成本）', value: (s) => s.cpv, format: 'decimal', lowerIsBetter: true },
    ],
    split: (t) => ({
        title: '觀看率（VTR）vs 每次觀看成本（CPV）',
        top: { name: 'VTR', type: 'line', format: 'percent', color: t.series[3], value: (r) => (r.impressions ? r.video_views / r.impressions : null) },
        bottom: { name: 'CPV', type: 'line', format: 'decimal', color: t.series[0], value: (r) => (r.video_views ? r.spend / r.video_views : null) },
    }),
    columns: [nameCol('影片'), col('spend', '花費', 'currency'), col('impressions', '曝光', 'number'), col('video_views', '觀看', 'number'), col('vtr', 'VTR', 'percent'), col('cpv', 'CPV', 'decimal'), col('clicks', '點擊', 'number'), col('ctr', 'CTR', 'percent')],
};

export const GDN_CONFIG: MediaConfig = {
    name: 'GDN',
    dimLabel: '受眾',
    stackLabel: '轉換數',
    tiles: [
        { label: '花費', value: (s) => s.spend, format: 'currency' },
        { label: '曝光', value: (s) => s.impressions, format: 'number' },
        { label: 'CTR', value: (s) => s.ctr, format: 'percent' },
        { label: 'CPA', value: (s) => s.cpa, format: 'currency', lowerIsBetter: true },
    ],
    split: (t) => ({
        title: '點擊數 vs CPC 趨勢',
        top: { name: '點擊數', type: 'bar', format: 'number', color: t.series[4], value: (r) => r.clicks },
        bottom: { name: 'CPC', type: 'line', format: 'currency', color: t.series[3], value: (r) => (r.clicks ? r.spend / r.clicks : null) },
    }),
    columns: [nameCol('受眾'), col('spend', '花費', 'currency'), col('impressions', '曝光', 'number'), col('clicks', '點擊', 'number'), col('ctr', 'CTR', 'percent'), col('conversions', '轉換', 'number'), col('cpa', 'CPA', 'currency')],
};
