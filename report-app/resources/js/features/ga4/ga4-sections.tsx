import { BarChart } from '@/components/charts/bar-chart';
import { DonutChart } from '@/components/charts/donut-chart';
import { TrendChart } from '@/components/charts/trend-chart';
import { ChartCard } from '@/components/report/chart-card';
import { DataTable } from '@/components/report/data-table';
import { StatTile } from '@/components/report/stat-tile';
import { useTimeGrouped } from '@/hooks/use-time-grouped';
import { useChartTokens } from '@/lib/chart-theme';
import { eachDay } from '@/lib/dates';
import { around, seeded } from '@/lib/mock';

// GA4 網站分析頁的區塊與示意資料。後端 Ga4ReportService 完成後，資料改由 report prop 傳入。
// 注意：GA4 的年齡、性別、裝置圖在參考報表用的是「工作階段」，不是使用者人數。

export function ga4Mock(from: string, to: string) {
    const rand = seeded(7);
    const daily = eachDay(from, to).map((date) => ({ date, newUsers: around(rand, 720), sessions: around(rand, 980), keyEvents: around(rand, 24, 0.5) }));
    return {
        totals: { activeUsers: 11859, newUsers: 11391, sessions: 14455, engagementSec: 24, bounceRate: 0.724, pageViews: 15844, keyEvents: 368 },
        daily,
        age: [
            { label: '18-24', value: 50 },
            { label: '25-34', value: 234 },
            { label: '35-44', value: 395 },
            { label: '45-54', value: 913 },
            { label: '55-64', value: 1559 },
            { label: '65+', value: 840 },
        ],
        gender: [
            { label: '男性', value: 2210 },
            { label: '女性', value: 1781 },
        ],
        device: [
            { label: '手機', value: 13602 },
            { label: '桌機', value: 708 },
            { label: '平板', value: 145 },
        ],
        cities: ['桃園市', '新北市', '台北市', '台中市', '新竹縣', '高雄市', '新竹市', '基隆市', '台南市', '宜蘭縣'].map((label, i) => ({ label, value: Math.round(5200 / (i + 1)) })),
        sources: [
            { source: 'fb / paid', sessions: 8120, newUsers: 7012, keyEvents: 210 },
            { source: 'google / cpc', sessions: 2810, newUsers: 2304, keyEvents: 96 },
            { source: 'ig / paid', sessions: 1408, newUsers: 1220, keyEvents: 31 },
            { source: '(direct) / (none)', sessions: 902, newUsers: 511, keyEvents: 18 },
            { source: 'google / organic', sessions: 705, newUsers: 288, keyEvents: 9 },
        ],
        events: [
            { event: 'THX（預約完成 = 官網名單）', count: 10 },
            { event: 'CALL（撥打電話）', count: 42 },
            { event: 'MAP（地圖導航）', count: 61 },
            { event: 'LINE（加 LINE）', count: 33 },
        ],
    };
}

type Ga4Data = ReturnType<typeof ga4Mock>;

export function Ga4Overview({ data }: { data: Ga4Data }) {
    const t = useChartTokens();
    const s = data.totals;
    const rows = useTimeGrouped(data.daily, ['newUsers', 'sessions', 'keyEvents']);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <StatTile label="活躍使用者" value={s.activeUsers} format="number" />
                <StatTile label="新使用者" value={s.newUsers} format="number" />
                <StatTile label="工作階段" value={s.sessions} format="number" chips={[{ label: '瀏覽量', value: s.pageViews.toLocaleString() }]} />
                <StatTile label="重要事件" value={s.keyEvents} format="number" chips={[{ label: '跳出率', value: `${(s.bounceRate * 100).toFixed(1)}%` }, { label: '平均停留', value: `${s.engagementSec} 秒` }]} />
            </div>
            <ChartCard title="新使用者與工作階段趨勢">
                <TrendChart
                    rows={rows}
                    format="number"
                    series={[
                        { name: '工作階段', type: 'line', color: t.series[0], value: (r) => (r as (typeof rows)[number]).sessions },
                        { name: '新使用者', type: 'line', color: t.series[1], value: (r) => (r as (typeof rows)[number]).newUsers },
                    ]}
                />
            </ChartCard>
        </div>
    );
}

export function Ga4Audience({ data }: { data: Ga4Data }) {
    const t = useChartTokens();
    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <ChartCard title="年齡層分布" description="工作階段數">
                <BarChart name="工作階段" items={data.age} format="number" color={t.series[0]} />
            </ChartCard>
            <ChartCard title="性別比例" description="工作階段數">
                <DonutChart name="性別" items={data.gender} />
            </ChartCard>
            <ChartCard title="裝置類別比例" description="工作階段數">
                <DonutChart name="裝置" items={data.device} />
            </ChartCard>
            <ChartCard title="新使用者（依城市）" className="md:col-span-2 xl:col-span-3">
                <BarChart name="新使用者" items={data.cities} format="number" color={t.series[0]} horizontal height={340} />
            </ChartCard>
        </div>
    );
}

export function Ga4Traffic({ data }: { data: Ga4Data }) {
    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Top 工作階段來源 / 媒介">
                <DataTable
                    rowKey={(r) => r.source}
                    rows={data.sources}
                    columns={[
                        { key: 'source', label: '來源 / 媒介' },
                        { key: 'sessions', label: '工作階段', format: 'number' },
                        { key: 'newUsers', label: '新使用者', format: 'number' },
                        { key: 'keyEvents', label: '重要事件', format: 'number' },
                    ]}
                />
            </ChartCard>
            <ChartCard title="轉換事件" description="官網名單 = THX 事件（待優化師確認）">
                <DataTable
                    rowKey={(r) => r.event}
                    rows={data.events}
                    columns={[
                        { key: 'event', label: '事件' },
                        { key: 'count', label: '次數', format: 'number' },
                    ]}
                />
            </ChartCard>
        </div>
    );
}
