# Controllers/Api/V1 — 回傳 JSON

**做什麼**：處理 `routes/api.php`（網址 `/api/v1/...`）的請求，只回傳 JSON。前端換日期、按「強制更新」時呼叫。

**放什麼**
- 和 `Controllers/Web` 同名的 Controller（例 `OverviewController`），**呼叫同一個 Service**，邏輯不重寫
- 回傳格式統一 `{"data": ...}`

**不放什麼**：頁面渲染、商業邏輯、資料庫查詢。

**認證**：Sanctum + 登入 session（`bootstrap/app.php` 的 `statefulApi()`），同網站的 React 不用另外拿 token。
本機開發請用 port 8000（`composer dev`），其他 port 要加到 `SANCTUM_STATEFUL_DOMAINS`，否則會 401。

**範例**：`GET /api/v1/projects/2/overview?from=2026-11-16&to=2026-11-30`
