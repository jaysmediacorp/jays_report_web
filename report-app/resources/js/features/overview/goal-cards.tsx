import { KpiCard } from '@/components/report/kpi-card';
import type { OverviewReport } from '@/types/report';
import { GOAL_CARD_METRICS, SUMMARY_METRICS } from './card-config';

/** 全渠道總覽（深色強調）+ 每個廣告目標一張卡片。卡片內容由 card-config.ts 決定。手機 1 欄 → 平板 2 欄 → 桌機 4 欄 */
export function GoalCards({ report }: { report: OverviewReport }) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <KpiCard highlight title="全渠道總覽（總花費）" metrics={report.summary} primary="spend" details={SUMMARY_METRICS} />
            {report.cards.map((card) => (
                <KpiCard key={card.goal} title={`${card.label} 成效`} metrics={card.metrics} primary="spend" details={GOAL_CARD_METRICS[card.goal]} />
            ))}
        </div>
    );
}
