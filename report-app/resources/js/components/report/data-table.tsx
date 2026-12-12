import { formatValue, type FormatType } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export interface Column<T> {
    key: string;
    label: string;
    /** 數字欄位給 format，會自動靠右 + 格式化；要自訂內容用 render */
    format?: FormatType;
    value?: (row: T) => number | string | null;
    render?: (row: T) => ReactNode;
    className?: string;
}

interface DataTableProps<T> {
    columns: Column<T>[];
    rows: T[];
    rowKey: (row: T) => string;
    /** 最下方合計列（已算好的值，key 對應欄位） */
    total?: Partial<Record<string, number | string | null>>;
    empty?: string;
}

/**
 * 報表表格：手機上左右滑動，第一欄固定不動（看得到是哪一列）。
 * 欄位用設定物件描述，例：
 *   columns={[{ key: 'name', label: '素材' }, { key: 'spend', label: '花費', format: 'currency' }]}
 */
export function DataTable<T>({ columns, rows, rowKey, total, empty = '沒有資料' }: DataTableProps<T>) {
    const cell = (col: Column<T>, row: T): ReactNode => {
        if (col.render) return col.render(row);
        const raw = col.value ? col.value(row) : (row as Record<string, unknown>)[col.key];
        return col.format && typeof raw !== 'string' ? formatValue((raw as number | null) ?? null, col.format) : String(raw ?? '—');
    };
    const align = (col: Column<T>) => (col.format ? 'text-right tabular-nums' : 'text-left');
    const sticky = 'sticky left-0 z-10 bg-card';

    return (
        <div className="-mx-4 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-max border-separate border-spacing-0 text-sm">
                <thead>
                    <tr>
                        {columns.map((col, i) => (
                            <th key={col.key} scope="col" className={cn('text-muted-foreground border-b px-3 py-2 text-xs font-medium whitespace-nowrap', align(col), i === 0 && sticky, col.className)}>
                                {col.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.length === 0 && (
                        <tr>
                            <td colSpan={columns.length} className="text-muted-foreground px-3 py-8 text-center">
                                {empty}
                            </td>
                        </tr>
                    )}
                    {rows.map((row) => (
                        <tr key={rowKey(row)} className="hover:bg-muted/50">
                            {columns.map((col, i) => (
                                <td key={col.key} className={cn('border-b px-3 py-2.5 whitespace-nowrap', align(col), i === 0 && sticky, col.className)}>
                                    {cell(col, row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
                {total && (
                    <tfoot>
                        <tr className="font-semibold">
                            {columns.map((col, i) => {
                                const v = total[col.key];
                                return (
                                    <td key={col.key} className={cn('bg-muted px-3 py-2.5 whitespace-nowrap', align(col), i === 0 && 'sticky left-0 z-10')}>
                                        {i === 0 ? (v ?? '合計') : v === undefined ? '' : col.format && typeof v !== 'string' ? formatValue(v, col.format) : v}
                                    </td>
                                );
                            })}
                        </tr>
                    </tfoot>
                )}
            </table>
        </div>
    );
}
