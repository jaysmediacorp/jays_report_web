import type { CampaignGoal, MetricKey } from '@/types/report';

/**
 * 每種廣告目標的卡片要顯示哪些指標（照參考報表）。
 * 要調整卡片內容只改這裡，不用動元件。
 */
export const GOAL_CARD_METRICS: Record<CampaignGoal, MetricKey[]> = {
    lead: ['ctr', 'fb_leads', 'fb_cpl'],
    traffic: ['ctr', 'web_leads', 'web_cpl', 'cpa'],
    message: ['ctr', 'messages', 'cost_per_message'],
    engagement: ['etr', 'engagements', 'cpe'],
    reach: ['ctr', 'cpm', 'vtr', 'cpv'],
    search: ['ctr', 'web_leads', 'web_cpl', 'cpa'],
    pmax: ['ctr', 'conversions', 'cpa'],
    video: ['ctr', 'vtr', 'cpv', 'conversions'],
    other: ['ctr', 'total_conversions', 'cpa'],
};

/** 全渠道總覽卡片 */
export const SUMMARY_METRICS: MetricKey[] = ['impressions', 'clicks', 'ctr', 'fb_leads', 'web_leads', 'fb_cpl', 'web_cpl'];
