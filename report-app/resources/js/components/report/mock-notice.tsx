import { FlaskConical } from 'lucide-react';

/** 標示「這頁（或這張圖）目前是示意資料」，後端接好後拿掉 */
export function MockNotice({ what = '這一頁' }: { what?: string }) {
    return (
        <div role="note" className="flex items-start gap-2 rounded-lg border border-dashed border-amber-400 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
                <b>示意資料</b>：{what}的後端還沒接上，數字是假的，只用來確認版面。
            </span>
        </div>
    );
}
