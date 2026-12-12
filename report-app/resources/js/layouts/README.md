# layouts — 頁面外框

- `report-layout.tsx`：**所有報表分頁共用**（照參考報表）：標題列 → 預算三進度條 → 分頁標籤 → 篩選列 → 頁面內容。
  手機：標籤左右滑且自動捲到目前分頁、篩選列收合、按鈕換行。
- `app-layout.tsx`、`auth-layout.tsx`、`settings/`：Laravel 範本內建（案子列表、登入、個人設定用）。

新報表頁一律包 `<ReportLayout header={header} title="…">`，不要自己畫標題和分頁。
