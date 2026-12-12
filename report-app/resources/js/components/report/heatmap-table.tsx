import { SEQUENTIAL } from '@/lib/chart-theme';
import { formatValue, type FormatType } from '@/lib/format';

interface HeatmapTableProps {
    rowLabels: string[];
    colLabels: string[];
    /** values[列][欄]，null = 沒有投放 */
    values: (number | null)[][];
    format: FormatType;
    /** 每格下方的補充文字，例「FB 3 筆」 */
    note?: (row: number, col: number) => string | null;
    corner?: string;
}

/**
 * 交叉熱點表（受眾 × 素材）：數字越大顏色越深（單一色相）。手機左右滑動、第一欄固定。
 * 深色格子的文字自動改白色，確保看得清楚。
 */
export function HeatmapTable({ rowLabels, colLabels, values, format, note, corner = '' }: HeatmapTableProps) {
    const flat = values.flat().filter((v): v is number => v !== null);
    const max = Math.max(...flat, 1);
    const step = (v: number) => Math.min(SEQUENTIAL.length - 1, Math.floor((v / max) * (SEQUENTIAL.length - 1)));

    return (
        <div className="-mx-4 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-max border-separate border-spacing-0.5 text-xs">
                <thead>
                    <tr>
                        <th className="bg-card text-muted-foreground sticky left-0 z-10 px-2 py-2 text-left font-medium">{corner}</th>
                        {colLabels.map((c) => (
                            <th key={c} scope="col" className="text-muted-foreground max-w-28 px-2 py-2 text-center font-medium">
                                <span className="line-clamp-2">{c}</span>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rowLabels.map((r, ri) => (
                        <tr key={r}>
                            <th scope="row" className="bg-card sticky left-0 z-10 px-2 py-2 text-left font-medium whitespace-nowrap">
                                {r}
                            </th>
                            {colLabels.map((c, ci) => {
                                const v = values[ri]?.[ci] ?? null;
                                const s = v === null ? -1 : step(v);
                                return (
                                    <td
                                        key={c}
                                        className="min-w-24 rounded px-2 py-1.5 text-center tabular-nums"
                                        style={{ background: s < 0 ? 'transparent' : SEQUENTIAL[s], color: s >= 4 ? '#fff' : s >= 0 ? '#0d1b2a' : undefined }}
                                        title={`${r} × ${c}`}
                                    >
                                        <div className="font-semibold">{v === null ? '—' : formatValue(v, format)}</div>
                                        {v !== null && note?.(ri, ci) && <div className="opacity-80">{note(ri, ci)}</div>}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
