import { ProgressMeter } from '@/components/report/progress-meter';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format';
import type { ReportHeader } from '@/types/report';

/** 每頁頂部的預算三進度條：花費進度、名單達成率、CPL vs 警戒上限 */
export function BudgetPanel({ budget }: { budget: ReportHeader['budget'] }) {
    const cplRatio = budget.cpl !== null && budget.cpl_limit ? budget.cpl / budget.cpl_limit : null;
    const overCpl = cplRatio !== null && cplRatio > 1;

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold">專案預算進度與 KPI 目標達成率</h2>
                {cplRatio !== null && (
                    <span className={overCpl ? 'rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900' : 'rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-900'}>
                        {overCpl ? '⚠️ 注意：實際 CPL 高於目標警戒值' : '✅ 進度健康達標中'}
                    </span>
                )}
            </div>
            <div className="grid gap-3 md:grid-cols-3">
                <div className="bg-card rounded-xl border p-4">
                    <ProgressMeter label="💰 檢視區間花費進度" ratio={budget.spend_pct} caption={`區間花費 ${formatCurrency(budget.spend)}・目標預算 ${formatCurrency(budget.budget)}`} />
                </div>
                <div className="bg-card rounded-xl border p-4">
                    <ProgressMeter label="📋 名單達成率（FB + 官網）" ratio={budget.lead_pct} caption={`已獲取 ${formatNumber(budget.leads)} 筆・目標 ${formatNumber(budget.lead_goal)} 筆`} />
                </div>
                <div className="bg-card rounded-xl border p-4">
                    <ProgressMeter
                        label="⚖️ 名單加權 CPL vs 上限"
                        ratio={cplRatio}
                        overIsBad
                        caption={`CPL ${formatCurrency(budget.cpl)}・上限 ${formatCurrency(budget.cpl_limit)}・時間經過 ${formatPercent(budget.time_pct, 0)}`}
                    />
                </div>
            </div>
        </div>
    );
}
