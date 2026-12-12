# pages — 頁面（Inertia）

**做什麼**：一個網址一個頁面，名稱對應後端 `Inertia::render('overview/index')` → `pages/overview/index.tsx`。

**放什麼**：排版（哪個區塊放哪裡）、把後端給的 props 交給區塊元件、初始化 Redux filters。

**不放什麼**：計算、API 呼叫細節、大段 JSX 區塊 → 放 `features/`。

`auth/`、`settings/`、`welcome.tsx` 是 Laravel 範本內建的登入與個人設定頁。
