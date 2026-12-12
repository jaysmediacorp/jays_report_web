import type { FormatType } from '@/lib/format';
import type { MetricKey } from '@/types/report';

/**
 * 指標定義物件：一個指標「叫什麼、怎麼顯示」。
 * 元件不寫死指標，只接收 MetricKey 陣列，再從這裡查標籤和格式 → 同一個元件可以顯示任何指標組合。
 */
export interface MetricDef {
    key: MetricKey;
    label: string;
    format: FormatType;
    /** 越低越好（成本類），比較前期時用來決定紅綠色 */
    lowerIsBetter?: boolean;
}

export const METRICS: Record<MetricKey, MetricDef> = {
    spend: { key: 'spend', label: '花費', format: 'currency' },
    impressions: { key: 'impressions', label: '曝光', format: 'number' },
    clicks: { key: 'clicks', label: '點擊', format: 'number' },
    link_clicks: { key: 'link_clicks', label: '連結點擊', format: 'number' },
    fb_leads: { key: 'fb_leads', label: 'FB 名單', format: 'number' },
    web_leads: { key: 'web_leads', label: '官網名單', format: 'number' },
    messages: { key: 'messages', label: '私訊數', format: 'number' },
    engagements: { key: 'engagements', label: '互動數', format: 'number' },
    video_views: { key: 'video_views', label: '觀看數', format: 'number' },
    conversions: { key: 'conversions', label: '轉換', format: 'number' },
    total_conversions: { key: 'total_conversions', label: '總轉換', format: 'number' },
    ctr: { key: 'ctr', label: 'CTR', format: 'percent' },
    cpc: { key: 'cpc', label: 'CPC', format: 'currency', lowerIsBetter: true },
    cpm: { key: 'cpm', label: 'CPM', format: 'currency', lowerIsBetter: true },
    fb_cpl: { key: 'fb_cpl', label: 'FB CPL', format: 'currency', lowerIsBetter: true },
    web_cpl: { key: 'web_cpl', label: '官網 CPL', format: 'currency', lowerIsBetter: true },
    cost_per_message: { key: 'cost_per_message', label: '每次私訊成本', format: 'currency', lowerIsBetter: true },
    etr: { key: 'etr', label: 'ETR', format: 'percent' },
    cpe: { key: 'cpe', label: 'CPE', format: 'decimal', lowerIsBetter: true },
    vtr: { key: 'vtr', label: 'VTR', format: 'percent' },
    cpv: { key: 'cpv', label: 'CPV', format: 'decimal', lowerIsBetter: true },
    cpa: { key: 'cpa', label: 'CPA', format: 'currency', lowerIsBetter: true },
};
