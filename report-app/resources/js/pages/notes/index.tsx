import { ChartCard } from '@/components/report/chart-card';
import { DataTable } from '@/components/report/data-table';
import { MockNotice } from '@/components/report/mock-notice';
import { Section } from '@/components/report/section';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ReportLayout from '@/layouts/report-layout';
import type { SharedData } from '@/types';
import type { ReportPageProps } from '@/types/report';
import { usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';

interface Note {
    id: number;
    date: string;
    analysis: string;
    action: string;
    followUp: string;
}

// 示意資料；正式版存資料庫（optimization_notes），由優化師在這頁新增
const NOTES: Note[] = [
    { id: 3, date: '2026-12-08', analysis: '「1288萬起」CPL $2,281 為全素材最低，名單占 45%', action: '名單廣告預算 +15%，同素材複製到雙北受眾', followUp: '觀察 CPL 是否維持 $2,500 以下' },
    { id: 2, date: '2026-12-01', analysis: '雙北-再行銷受眾 CTR 連 5 天下滑，頻率 4.2', action: '更換素材（小清_1103 → 購屋最甜入場券）', followUp: 'CTR 回到 1% 以上' },
    { id: 1, date: '2026-11-25', analysis: '關鍵字競品字 CPL 偏高、官網名單 0 筆', action: '競品字出價下調 15%', followUp: '下週檢視點擊品質' },
];

/** 優化建議與時事紀錄：人工輸入（優化師可新增，建商唯讀），可搜尋 */
export default function NotesPage({ header }: ReportPageProps) {
    const { auth } = usePage<SharedData>().props;
    const canEdit = ['admin', 'optimizer'].includes(String(auth.user?.role));
    const [keyword, setKeyword] = useState('');
    const rows = NOTES.filter((n) => !keyword || Object.values(n).join(' ').includes(keyword));

    return (
        <ReportLayout header={header} title="優化建議與時事紀錄">
            <MockNotice />
            <Section
                title="優化建議與時事紀錄"
                description="由優化師更新，可搜尋"
                actions={
                    <div className="flex w-full gap-2 sm:w-auto">
                        <Input placeholder="搜尋紀錄…" value={keyword} onChange={(e) => setKeyword(e.target.value)} className="sm:w-56" aria-label="搜尋紀錄" />
                        {canEdit && (
                            <Button size="sm" disabled title="之後開放">
                                <Plus className="size-4" aria-hidden /> 新增紀錄
                            </Button>
                        )}
                    </div>
                }
            >
                <ChartCard title="紀錄">
                    <DataTable<Note>
                        rowKey={(r) => String(r.id)}
                        rows={rows}
                        empty="此個案尚無優化紀錄"
                        columns={[
                            { key: 'date', label: '追蹤日期' },
                            { key: 'analysis', label: '廣告分析與優化建議', className: 'min-w-64 whitespace-normal' },
                            { key: 'action', label: '調整事項', className: 'min-w-56 whitespace-normal' },
                            { key: 'followUp', label: '下週執行結果追蹤', className: 'min-w-48 whitespace-normal' },
                        ]}
                    />
                </ChartCard>
            </Section>
        </ReportLayout>
    );
}
