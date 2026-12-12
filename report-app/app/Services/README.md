# Services — 商業邏輯

**做什麼**：計算、組合資料、套用規則（例如 CPL 只算名單/流量廣告）。web 和 api 兩條路都呼叫這裡。

**放什麼**（依功能分資料夾）
- `Report/ReportHeaderService`：每頁頂部共用資料（預算三進度條、涵蓋媒體、更新時間）
- `Overview/OverviewService`：整體概覽（卡片、每日趨勢）
- `Sync/InsightSyncService`：向平台 API 抓資料寫進資料庫
- 之後：`Meta/`、`Ga4/`、`Keyword/`…（Controller 的 TODO 有寫）

需要資料時透過 **Repository**（資料庫）或 **Integrations**（外部 API）；共用公式在 `app/Support`（`MetricCalculator`、`LeadSummary`）。

**不放什麼**：直接寫 SQL / Eloquent 查詢、直接呼叫 HTTP、處理 Request。

**測試**：`tests/Unit/Services/` 把 Repository mock 掉，不用資料庫就能測。
