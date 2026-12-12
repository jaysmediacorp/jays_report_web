# 廣告成效即時報表系統（捷仕整合行銷）

Laravel 12（後端）＋ Inertia ＋ React / TypeScript / Redux Toolkit（前端）＋ ECharts（圖表）。
選案子、選日期 → 向 Meta / Google Ads / GA4 抓 raw data → 照參考報表的版面顯示。

## 啟動

```bash
composer install && npm install
cp .env.example .env && php artisan key:generate   # 再把 META_TOKEN 填進 .env（不要進 git）
php artisan migrate --seed                         # 建表 + 測試帳號 test@example.com / password + 兩個案子
php artisan report:sync --days=30                  # 抓近 30 天真實資料
composer dev                                       # 開 http://localhost:8000
```

## 測試

```bash
php artisan test                         # 後端全部
php artisan test --filter=OverviewServiceTest
npm test                                 # 前端全部（Vitest）
npm run types                            # TypeScript 型別檢查
```

## 架構：一個請求怎麼走

```
後端  routes/web.php ─→ Controllers/Web ─┐
      routes/api.php ─→ Controllers/Api ─┼─→ Services ─→ Repositories ─→ 資料庫
                                         │            └→ Integrations ─→ Meta / Google API
                     Requests（驗證）、Policies（權限）

前端  pages/（排版）
        └─ features/某功能/（功能區塊 + API 端點 + 設定物件）
             └─ components/report、components/charts（可重複用的元件）
                  └─ components/ui（基礎零件）  +  lib/metrics、lib/format（定義物件、格式化）
      store/（Redux：全站篩選條件 + RTK Query）
```

| 層 | 一句話 | 不能做 |
|---|---|---|
| Controller | 驗證 → 權限 → 呼叫 Service → 回傳（一個大功能一個） | 查資料庫、寫邏輯 |
| Service | 商業邏輯（CPL 規則、加總、比較前期） | 直接寫 SQL、打 HTTP |
| Repository | 查 / 寫資料庫 | 商業規則 |
| Integration | 打外部 API、整理欄位 | 寫資料庫 |
| web 路由 | 回傳頁面 | 回傳 JSON |
| api 路由 | 回傳 JSON | 回傳頁面 |

每個資料夾都有 README.md，說明放什麼、不放什麼。

## 把一個分頁從示意資料接成真實資料（例：META 分析）

照「整體概覽」的結構做，每一層名稱一致：

1. `app/Services/Meta/MetaReportService.php` — 邏輯（需要新查詢就在 Repository 加方法）
2. `tests/Unit/Services/MetaReportServiceTest.php` — 先 mock Repository 寫測試
3. `app/Http/Controllers/Web/MetaController.php`（已存在，照 TODO 把 Service 結果當 `report` 傳給頁面）；需要 JSON 時加 `Api/V1/MetaController.php`，呼叫同一個 Service
4. `routes/web.php`、`routes/api.php` — 在 `projects/{project}` 群組裡加一行
5. `resources/js/types/report.ts` — 加上這頁的資料型別
6. `resources/js/pages/meta/index.tsx` — 改吃 `report` prop，刪掉 `features/meta/mock.ts` 和 `<MockNotice />`
7. `tests/Feature/Meta/` — 權限與路由測試

## 目前完成度

- ✅ 10 個分頁的畫面（桌機 + 手機 RWD）：整體概覽用真實資料，其餘 9 頁用示意資料（頁面上有標示）
- ✅ 整體概覽：預算進度條、全渠道 + 各廣告目標卡片、各媒體每日花費、轉換/CPA、CTR/CPC、日/週/月切換、強制更新
- ✅ Meta 同步（`report:sync`），數字已和廣告管理員匯出逐項比對一致
- ⏳ Google Ads / GA4 Client（查詢語法在 `tools/ads_raw.sh`）
- ⏳ 其餘 9 個分頁的後端 Service（Controller 裡有 TODO）、去重指標（觸及、GA4 使用者）即時查詢 + Redis 快取、正式環境改 MySQL
