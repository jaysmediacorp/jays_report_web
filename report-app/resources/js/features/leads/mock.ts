import { eachDay } from '@/lib/dates';
import { around, pick, seeded } from '@/lib/mock';

// META 名單 / 名單聯繫轉換分析的示意資料。
// 個資一律遮罩顯示（王**、0912-***-345）；正式版由後端遮罩，完整資料只有權限內的人看得到，且留稽核紀錄。

export const STATUSES = ['未聯繫', '已聯繫', '已預約', '已來訪', '無效名單'] as const;
export type LeadStatus = (typeof STATUSES)[number];

export interface LeadRow {
    id: string;
    date: string;
    name: string;
    phone: string;
    channel: 'META' | '官網';
    audience: string;
    creative: string;
    region: string;
    status: LeadStatus;
}

const SURNAMES = ['王', '林', '陳', '張', '李', '黃', '吳', '劉'];
const REGIONS = ['桃園市', '新北市', '台北市', '新竹縣', '台中市'];
const AUDIENCES = ['重點LBS-通勤族', '桃園加強_科技業', '退休族群', '雙北-再行銷受眾', '類似受眾'];
const CREATIVES = ['1288萬起', 'Ya-Yu雅郁', '小清_1103', '購屋最甜入場券'];

export function leadsMock(from: string, to: string): LeadRow[] {
    const rand = seeded(99);
    const rows: LeadRow[] = [];
    for (const date of eachDay(from, to)) {
        const n = around(rand, 14, 0.6);
        for (let i = 0; i < n; i++) {
            const tail = String(Math.floor(rand() * 900) + 100);
            rows.push({
                id: `${date}-${i}`,
                date,
                name: `${pick(rand, SURNAMES)}**`,
                phone: `09${Math.floor(rand() * 90 + 10)}-***-${tail}`,
                channel: rand() < 0.93 ? 'META' : '官網',
                audience: pick(rand, AUDIENCES),
                creative: pick(rand, CREATIVES),
                region: pick(rand, REGIONS),
                status: pick(rand, [...STATUSES, '未聯繫', '已聯繫']) as LeadStatus,
            });
        }
    }
    return rows.reverse();
}

/** 依欄位計數，例 countBy(leads, 'status') → [{ label: '已聯繫', value: 40 }, …] */
export function countBy<T>(rows: T[], key: keyof T): { label: string; value: number }[] {
    const counts = new Map<string, number>();
    for (const r of rows) counts.set(String(r[key]), (counts.get(String(r[key])) ?? 0) + 1);
    return [...counts.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}
