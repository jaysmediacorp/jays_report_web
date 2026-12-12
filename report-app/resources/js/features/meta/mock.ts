import { eachDay } from '@/lib/dates';
import { around, seeded } from '@/lib/mock';

// META 分析頁的示意資料（素材、受眾名稱取自參考報表）。後端 MetaReportService 完成後刪除這個檔案。

export const CREATIVES = ['1288萬起', 'Ya-Yu雅郁', '不追行的渡假時空', '下樓即席的食光宴', '小清_1103', '購屋最甜入場券', '阿格力'];
export const AUDIENCES = ['重點LBS-通勤族', '重點LBS-航空運輸業', '桃園加強_科技業', '桃園加強-服務業', '退休族群', '雙北-服務業', '雙北-再行銷受眾', '類似受眾'];

export interface CreativeRow {
    name: string;
    reach: number;
    impressions: number;
    clicks: number;
    engagements: number;
    spend: number;
    fb_leads: number;
    web_leads: number;
    fb_cpl: number | null;
    web_cpl: number | null;
}

export interface MetaDaily {
    date: string;
    spend: number;
    impressions: number;
    clicks: number;
    fb_leads: number;
    web_leads: number;
    [series: string]: number | string;
}

export function metaMock(from: string, to: string) {
    const rand = seeded(42);
    const days = eachDay(from, to);

    const creatives: CreativeRow[] = CREATIVES.map((name, i) => {
        const spend = around(rand, 330000 / (i + 1), 0.2);
        const fb = i === CREATIVES.length - 1 ? 0 : around(rand, 110 / (i + 1), 0.3);
        const web = around(rand, 8 / (i + 1), 0.5);
        const impressions = around(rand, spend * 2.8, 0.2);
        return {
            name,
            spend,
            impressions,
            reach: Math.round(impressions * 0.35),
            clicks: Math.round(impressions * 0.009),
            engagements: Math.round(impressions * 0.22),
            fb_leads: fb,
            web_leads: web,
            fb_cpl: fb ? spend / fb : null,
            web_cpl: web ? spend / web : null,
        };
    });

    // 每日：總數 + 依受眾、依素材的名單數（堆疊圖用，欄位名稱就是受眾/素材名稱）
    const daily: MetaDaily[] = days.map((date) => {
        const row: MetaDaily = { date, spend: around(rand, 60000), impressions: around(rand, 230000), clicks: around(rand, 2000), fb_leads: 0, web_leads: around(rand, 1, 1) };
        for (const a of AUDIENCES) row[`aud:${a}`] = around(rand, 2, 0.9);
        for (const c of CREATIVES) row[`cr:${c}`] = around(rand, 3, 0.9);
        row.fb_leads = AUDIENCES.reduce((s, a) => s + Number(row[`aud:${a}`]), 0);
        return row;
    });

    // 受眾 × 素材 花費與名單（熱點表）；部分組合沒投放 = null
    const heatSpend = AUDIENCES.map(() => CREATIVES.map(() => (rand() < 0.15 ? null : around(rand, 18000, 0.9))));
    const heatLeads = heatSpend.map((row) => row.map((v) => (v === null ? 0 : Math.round(v / around(rand, 3000, 0.6)))));

    const total = (k: keyof CreativeRow) => creatives.reduce((s, c) => s + (Number(c[k]) || 0), 0);
    const spend = total('spend');
    const goals = [
        { label: '名單廣告', share: 0.67 },
        { label: '流量廣告', share: 0.14 },
        { label: '觸及廣告', share: 0.09 },
        { label: '互動廣告', share: 0.07 },
        { label: '私訊廣告', share: 0.03 },
    ].map((g) => ({ ...g, spend: Math.round(spend * g.share) }));

    return {
        summary: { spend, impressions: total('impressions'), clicks: total('clicks'), engagements: total('engagements'), fb_leads: total('fb_leads'), web_leads: total('web_leads') },
        goals,
        creatives,
        daily,
        heatSpend,
        heatLeads,
    };
}
