// 後端回傳的資料格式。後端 Service 改欄位時這裡要一起改（npm run types 會找出所有要跟著改的地方）。

export interface DateRange {
    from: string; // YYYY-MM-DD
    to: string;
}

/** 一組加總後的指標（MetricCalculator::derive 的輸出） */
export interface Metrics {
    spend: number;
    impressions: number;
    clicks: number;
    link_clicks: number;
    fb_leads: number;
    web_leads: number;
    messages: number;
    engagements: number;
    video_views: number;
    conversions: number;
    total_conversions: number;
    ctr: number | null;
    cpc: number | null;
    cpm: number | null;
    fb_cpl: number | null;
    web_cpl: number | null;
    cost_per_message: number | null;
    etr: number | null;
    cpe: number | null;
    vtr: number | null;
    cpv: number | null;
    cpa: number | null;
}

export type MetricKey = keyof Metrics;

export type CampaignGoal = 'lead' | 'traffic' | 'message' | 'engagement' | 'reach' | 'search' | 'pmax' | 'video' | 'other';

export interface ProjectSummary {
    id: number;
    name: string;
}

/** 每個報表分頁都有的頂部資料（ReportHeaderService） */
export interface ReportHeader {
    project: ProjectSummary;
    filters: DateRange;
    budget: {
        budget: number | null;
        spend: number;
        spend_pct: number | null;
        lead_goal: number | null;
        leads: number;
        lead_pct: number | null;
        cpl_limit: number | null;
        cpl: number | null;
        time_pct: number | null;
    };
    goals: CampaignGoal[];
    last_synced_at: string | null;
}

/** 所有報表分頁的 props 都至少有 header */
export interface ReportPageProps {
    header: ReportHeader;
}

export interface GoalCard {
    goal: CampaignGoal;
    label: string;
    metrics: Metrics;
}

export interface OverviewDaily {
    date: string;
    spend: Record<'meta' | 'search' | 'pmax' | 'video' | 'other', number>;
    total_spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    cpa: number | null;
    ctr: number | null;
    cpc: number | null;
}

export interface OverviewReport {
    period: DateRange;
    previous_period: DateRange;
    summary: Metrics & { leads: number; cpl: number | null };
    changes: { spend: number | null; leads: number | null; cpl: number | null };
    cards: GoalCard[];
    daily: OverviewDaily[];
}
