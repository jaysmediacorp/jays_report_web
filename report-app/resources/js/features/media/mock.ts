import { eachDay } from '@/lib/dates';
import { around, seeded } from '@/lib/mock';

// Google 各媒體頁（PMAX、關鍵字、YouTube、GDN）共用的示意資料產生器。後端完成後刪除。

export interface MediaDaily {
    date: string;
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    web_leads: number;
    video_views: number;
    /** 各維度（字組、素材群組、影片…）的數字，欄位名稱 = `dim:名稱` */
    [dim: string]: number | string;
}

export interface DimRow {
    name: string;
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    web_leads: number;
    video_views: number;
    ctr: number | null;
    cpc: number | null;
    cpa: number | null;
    web_cpl: number | null;
    vtr: number | null;
    cpv: number | null;
}

const r0 = (a: number, b: number) => (b ? a / b : null);

export function mediaMock(seed: number, from: string, to: string, dims: string[], base: { spend: number; ctr: number; convRate: number; viewRate?: number }) {
    const rand = seeded(seed);
    const daily: MediaDaily[] = eachDay(from, to).map((date) => {
        const spend = around(rand, base.spend);
        const impressions = around(rand, spend * 3.2);
        const clicks = Math.round(impressions * base.ctr * (0.8 + rand() * 0.4));
        const row: MediaDaily = { date, spend, impressions, clicks, conversions: 0, web_leads: around(rand, 0.4, 1), video_views: Math.round(impressions * (base.viewRate ?? 0)) };
        for (const d of dims) row[`dim:${d}`] = around(rand, (clicks * base.convRate) / dims.length, 0.8);
        row.conversions = dims.reduce((s, d) => s + Number(row[`dim:${d}`]), 0);
        return row;
    });

    const total = (k: keyof MediaDaily) => daily.reduce((s, d) => s + Number(d[k]), 0);
    const rows: DimRow[] = dims.map((name, i) => {
        const share = (dims.length - i) / ((dims.length * (dims.length + 1)) / 2);
        const spend = Math.round(total('spend') * share);
        const impressions = Math.round(total('impressions') * share);
        const clicks = Math.round(total('clicks') * share);
        const conversions = daily.reduce((s, d) => s + Number(d[`dim:${name}`]), 0);
        const web_leads = Math.round(total('web_leads') * share);
        const video_views = Math.round(total('video_views') * share);
        return { name, spend, impressions, clicks, conversions, web_leads, video_views, ctr: r0(clicks, impressions), cpc: r0(spend, clicks), cpa: r0(spend, conversions), web_cpl: r0(spend, web_leads), vtr: r0(video_views, impressions), cpv: r0(spend, video_views) };
    });

    return { daily, rows };
}
