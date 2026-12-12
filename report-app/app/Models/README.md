# Models — 資料表對應

**做什麼**：Eloquent Model，一張表一個。

**放什麼**：`$fillable`、`casts()`（例 platform 轉成 enum）、關聯（`accounts()`、`projects()`）、簡單判斷（`User::isStaff()`）。

**不放什麼**：查詢邏輯（放 Repository）、計算（放 Service）。

**資料表**
| 表 | 用途 |
|---|---|
| `projects` | 案子（預算、名單目標、CPL 上限、走期） |
| `project_accounts` | 案子 ↔ 平台帳號（meta / google_ads / ga4 + 帳號 ID） |
| `project_user` | 建商帳號能看哪些案子 |
| `ad_insights_daily` | 每日 × 活動 成效，三個平台共用 |
