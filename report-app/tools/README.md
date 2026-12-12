# tools — 對帳與 raw data 工具（Python / Bash）

**做什麼**：正式系統之外的檢查工具。驗證 API 數字是否和參考報表、Meta 廣告管理員一致；排查權限問題。
**和 Laravel 共用同一份 `.env`**（`_env.py`、`ads_raw.sh` 的 `env_get` 讀 `report-app/.env`），產出放 `storage/app/private/tools/`（不進 git）。

| 指令 | 用途 |
|---|---|
| `composer raw -- check` | 檢查 Google Ads / GA4 / Meta 權限，三行都要 ✅ |
| `composer raw -- auth` | 重新授權 Google（refresh token 寫回 `.env`） |
| `composer raw -- find 新潤` | 用名稱找 Meta 廣告帳號 ID |
| `composer raw -- 2026-11-16 2026-11-30` | 抓這段期間所有 raw data（JSON） |
| `composer reconcile` | API vs 參考報表截圖基準（`baselines/anman_report_2026-11-25.json`） |
| `composer meta-check -- 檔案.csv 帳號ID` | Meta 廣告管理員匯出 CSV vs API，逐活動比對 |

**放什麼**
- `_env.py`：Python 工具共用，讀 `.env`、決定輸出資料夾
- `baselines/`：對帳基準（從報表抄的數字、廣告管理員匯出的 CSV），是給老闆看的證據，要保留

**不放什麼**：正式功能的邏輯。工具驗證過的查詢方式，要搬進 `app/Integrations/` 才算正式上線。

**注意**：活動名稱會被優化師改（例 `關鍵字_地區字_$1100` → `關鍵字_地區字`），比對時要去掉結尾預算或改用活動 ID；正式系統的 `ad_insights_daily` 已用 `campaign_id` 當唯一鍵。
