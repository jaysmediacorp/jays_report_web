# Integrations — 外部平台 API

**做什麼**：呼叫 Google Ads / GA4 / Meta API，把回傳整理成我們的欄位名稱。不碰資料庫。

**放什麼**：一個平台一個資料夾一個 Client。
- `Meta/MetaClient.php`：✅ 已完成（action_type 對照已和廣告管理員逐項驗證）
- `GoogleAds/`、`Ga4/`：待移植，查詢語法參考專案根目錄的 `ads_raw.sh`

**不放什麼**：寫入資料庫（Service 拿到資料後交給 Repository）。

**設定**：權杖放 `.env`（`META_TOKEN`），在 `config/services.php` 讀取，`AppServiceProvider` 建立 Client。

**測試**：用 `Http::fake()` 模擬回傳，不會真的打 API，見 `tests/Unit/Integrations/MetaClientTest.php`。
