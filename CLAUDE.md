# 廣告成效即時報表系統（捷仕整合行銷）

## 這個專案在做什麼
公司目前用 Looker Studio（Data Studio）和一份 Google Apps Script 網頁報表，給優化師和建商看廣告成效。
問題：資料要靠外包或排程更新，不是最新的，部分欄位還是錯的。
目標：自己建一套報表網站，**使用者選案子、頁面、起訖日期，系統即時向 Google Ads / GA4 / Meta API 抓最新 raw data 並顯示**。

- 開發者：James（RD 主管、Laravel 專精），回覆一律用**繁體中文**
- 使用者：優化師（看全部案子）、建商客戶（只能看自己的案子）
- 最終技術棧：Laravel 12（後端）＋ Inertia.js ＋ React + TypeScript + Tailwind/shadcn（前端，Laravel 官方 React starter kit）＋ MySQL ＋ Redis（快取、佇列）＋ Highcharts（圖表；商用需購買授權，替代方案 Apache ECharts）
- 版面要跟 Apps Script 報表一樣（截圖已看過：頂部標題＋預算三進度條＋9 個分頁 tab＋共用日期篩選列，各頁卡片＋圖表＋四象限泡泡圖＋受眾×素材熱點表＋零名單素材觀察）
- 目前階段：raw data 已驗證（Google Ads、GA4 對上參考報表；Meta 對上廣告管理員），正在 `report-app/` 開發正式系統

---

## 專案結構（2026-12-09 整理後）
```
jays_report_project/
├─ CLAUDE.md
└─ report-app/              Laravel + React 正式專案（說明見 report-app/README.md）
   ├─ .env                  所有權杖/密鑰（Laravel 和 tools 共用，已 gitignore）
   ├─ tools/                ads_raw.sh、reconcile.py、meta_csv_check.py、baselines/（對帳證據）
   └─ docs/                 integration-guide.md（原 tips.md）、reference-report-spec.md、reference-snapshot/
```

## 工具（在 report-app/ 底下執行）

```bash
composer raw -- auth                     # 用 james506321@gmail.com 授權 Google（Ads + GA4），refresh token 寫回 .env
composer raw -- check                    # 檢查三個平台權限，三行都要 ✅
composer raw -- find 關鍵字               # 用名稱找 Meta 廣告帳號 ID
composer raw -- 2026-11-10 2026-11-23    # 抓這段期間所有 raw data
composer reconcile                       # API vs 參考報表基準
composer meta-check -- 檔案.csv 帳號ID    # Meta 廣告管理員匯出 vs API
```

輸出：`report-app/storage/app/private/tools/`（不進 git）

憑證全部在 `report-app/.env`（`META_TOKEN`、`GOOGLE_CLIENT_ID/SECRET`、`GOOGLE_REFRESH_TOKEN`、`GOOGLE_ADS_MCC`），**不要印出、不要寫進 git、不要貼進回覆**。React 只能用 `VITE_` 變數，而那會公開在瀏覽器，**密鑰絕不放前端**。

### 修改 ads_raw.sh 的規則
- macOS 內建 bash 3.2：變數一律寫 `${VAR}`（中文字緊接在 `$VAR` 後面會被當成變數名稱的一部分）；不要用 associative array、`${var,,}`
- 內嵌 Python 要相容 3.9：**f-string 的 `{}` 裡面不能有反斜線**，要先算成變數再放進 f-string
- 某一項查詢失敗時，印 ❌ 和錯誤訊息後要繼續跑下一項，不要整支中斷
- 給 James 在終端機手動執行的指令一律寫成**單行**（他貼上時換行常常會不見），不要用 `< >` 當佔位符（zsh 會當成重新導向）
- `GOOGLE_CLIENT_SECRET` 已移到 `.env`（2026-12-09）；這組密鑰在對話中外洩過，**待辦：到 GCP 重設後更新 .env**

---

## 資料來源與 ID（以新潤安曼莊園為範例案子）

| 平台 | 認證方式 | ID |
|---|---|---|
| Google Ads | OAuth（james506321@gmail.com）refresh token，scope `adwords`；Developer token 已廢除，存取層級綁在 GCP 專案 `therenai95jays99`（探索層級） | MCC `4830929941`（捷仕整合行銷，header `login-customer-id`）；新潤安曼莊園 customer `6072930888` |
| GA4 | 同一組 OAuth，scope `analytics.readonly`；james506321 是「捷仕整合行銷-2」管理員 | property `502478387` |
| Meta | 系統工作人員 `jas99_report` 的永久權杖（App `searching_jays99_report_token`，權限 ads_read、business_management、leads_retrieval、pages_show_list、pages_read_engagement） | Business `977612219469124`；新潤安曼廣告帳號：`1611330183439375`（花費停在 2026-11-02，campaign ID 結尾 …0165）；`1804247917355506`「捷仕_安曼莊園」已指派但**是空帳號**（0 活動、累積花費 0，擁有者域動行銷）；**11 月起的廣告（campaign ID 結尾 …0308）所在帳號仍未知**：`727518361180582` 經查是 James 的個人廣告帳號（名稱「林暘閔」、花費 0），不是安曼；2026-12-06 用 James 個人權杖查 30 個帳號也找不到 → 只有實際投放的優化師/域動看得到，需請對方從廣告管理員網址 `act=` 提供。2026-12-07 再查：`1061145816124940`「On_捷仕(自操)_ 新潤安曼莊園_(Presco)」是**已關閉**帳號（status 101，商家設定畫面搜不到）；安曼網站像素 `537764557603884`（新潤大有案，捷仕擁有）只分享給 1804、1611、1061 三個帳號 → 11 月帳號不在捷仕看得到的範圍 |

- OAuth client：`823437967546-l97ts09sje3r885r92dnbts9d3i54js3.apps.googleusercontent.com`
- API 版本：Google Ads `v25`、Meta Graph `v24.0`、GA4 Data `v1beta`、GA4 Admin `v1beta`
- Meta 的廣告帳號必須逐一「指派」給 `jas99_report`（查看成效）才讀得到 insights；`find` 只能列出名稱
- **一個案子會對應多個平台帳號**，而且會換帳號（新潤安曼 11 月換了 Meta 帳號），帳號名稱沒有規則，不能用名稱自動比對 → 由後台人工維護「案子 ↔ 帳號」對照表

---

## 已驗證的事實（不要再猜，以這裡為準）
1. **Google Ads raw data 與報表是同一份**：CTR、轉換數完全一致（11/10–11/23：關鍵字 CTR 4.58%、PMAX 4.32% / 轉換 60、YouTube 0.28%）
2. **報表 Google「費用」＝ 實際花費 × 媒體係數**：關鍵字 ×1.518、PMAX ×1.534、YouTube ×1.545（同媒體內每個活動都一樣 → 固定加成，公式待優化師確認）。**報表的 Google 少了最後一天**（11/25 版沒有 11/24），扣掉那天後曝光、點擊、轉換、觀看與 API 完全一致
3. `costMicros ÷ 1,000,000` = 台幣；API 不回傳沒有曝光的日期 → 圖表要自己補 0
4. Meta `spend` 已是台幣；`actions[]` 依 `action_type` 取值：`lead`=FB 名單、`onsite_conversion.messaging_conversation_started_7d`=私訊、`post_engagement`=互動、`video_view`=觀看
5. 觸及（reach）、GA4 使用者數是去重指標，**不能把每日相加**，要用整段日期另外查
6. GA4「官網名單」很可能是事件 `THX`（＝`預約完成`）：11/10–11/23 共 14 筆，扣掉 source `(not set)` 2 筆 = 12，與報表一致 → `WEB_LEAD_EVENTS="THX"`（待優化師確認）。Meta 的 `sessionCampaignName` 是 Meta campaign ID（1202…），不是名稱
7. 憑證統一放 `report-app/.env`（舊的 `.ads_report.env` 已刪除）；Google Ads 不需要 developer-token header（加空值反而報 DEVELOPER_TOKEN_PARAMETER_MISSING）
8. 2026-11-26：jas99_report 已指派 110 個 Meta 帳號，全部掃過，**沒有**任何帳號含 11 月安曼活動（…0308）、也沒有 11/11–11/24 花費接近報表的帳號 → 安曼 11 月帳號仍未指派。舊帳號活動名稱帶預算公式「$23333 (35000*0.7/1.05)」→ 報表金額 ≈ 實際 ÷ 0.7 × 1.05 = ×1.5，是費用係數的線索
9. 舊 Data Studio 有錯：FB 名單顯示 0（API 有 55 筆）、GA4 電話沒對應到媒體、有 17% 花費未分類

---

## 最終要做的報表（需求規格）

### 共用篩選器（每頁都有）
案子（依登入者權限過濾）、起訖日期（含「近 7 天 / 近 14 天 / 全部區間」快捷）、時間單位（日 / 週 / 月，前端加總即可）、廣告名稱、廣告受眾；與「前一個等長期間」比較 ↑↓%；顯示「資料更新時間」與「強制更新」按鈕

### 頁面（新格式，參考 Apps Script 報表）
1. **整體概覽**
   - 預算進度條：區間花費 / 目標預算、名單達成率（FB + 官網）/ 名單目標、CPL / 警戒上限、時間經過 %
   - 依廣告目標的卡片：全渠道總覽、名單、流量、私訊、互動、觸及（Meta，依 adset `optimization_goal` 分區）、關鍵字、PMAX、YouTube（Google，依 `advertising_channel_type`）
   - 每張卡片：花費、CTR、名單、CPL、CPA、私訊數 / 每次私訊成本、互動數 / ETR / CPE、CPM、VTR / CPV、轉換
   - 各媒體花費每日堆疊圖（顯示占比，假日紅字）、總轉換數 vs CPA、CTR 與 CPC 趨勢
   - 素材排行：FB 名單、官網名單、各自 CPL（分頁）
2. GA4 網站分析：新使用者、工作階段、停留時間、年齡、性別、裝置、城市、流量來源 / 媒介、到達網頁、轉換事件
3. PMAX 分析（素材群組；**PMAX 沒有依受眾拆的成效**）
4. 關鍵字分析（廣告群組 = 廣告受眾、關鍵字、搜尋字詞）
5. YouTube 分析（含觀看數、VTR、CPV）
6. GDN 分析
7. META 分析（總覽、素材、受眾）
8. META 名單（逐筆名單，個資 → 加密欄位、稽核紀錄、只有權限內的人看得到）
9. 名單聯繫轉換分析（需要業務回填的資料，API 沒有）
10. 優化建議與時事紀錄（人工輸入，存資料庫）

### 資料對照
`dashboard.json` 的結構就是前端要的格式：`budget`、`overall`、`cards`、`trend`、`creatives`、`notes`。各頁需要的 raw 檔案對照見 `ads_raw.sh` 裡每個查詢的說明文字。

---

## 尚未確認（問優化師，確認後更新本檔）
- [ ] 費用係數：Google、Meta 各是多少？公式是 ×1.5 還是 ÷0.65？另外的「服務費 15%」怎麼算？每個案子是否不同？
- [ ] GA4「官網名單」「預約賞屋」「地圖導航」各自的事件名稱（「撥打電話」= `CALL`）→ 填入 `WEB_LEAD_EVENTS`
- [ ] 「FB 粉專」對應哪個 Meta action_type（`like` 數字對不上）
- [ ] 總轉換數、CPL、CPA 的分母各包含哪些
- [ ] Meta 各 `optimization_goal` 歸到哪一區（目前的對照表在 dashboard 建置段的 `GOAL`）
- [ ] Meta 廣告網址的 `utm_content` 放的是素材 ID 還是名稱（素材排行要靠它對應官網名單）
- [ ] 各案子的目標預算、名單目標、CPL 上限、走期

## 參考報表的運作方式（見 report-app/docs/reference-report-spec.md）
從網頁原始碼確認：參考報表**不打 API**，是優化師把 Google 試算表（廣告數據、GA4 CSV、名單表）匯入後發布的快照；「花費」在試算表裡已是加成後金額。欄位、CPL 規則、頁面圖表清單都在 `report-app/docs/reference-report-spec.md`。

## 對帳工具（推進後端/前端之前必須先過這關）
`composer reconcile` → 讀 `tools/baselines/anman_report_2026-11-25.json`（從報表截圖抄的數字），即時打 API 逐項比對，產生 `storage/app/private/tools/reconcile_report.md`。活動名稱比對前會去掉結尾預算（優化師會改名）。
老闆要求：raw data 要跟報表一樣或證明更正確，才開始做 Laravel/前端。2026-11-25 結果：Google Ads、GA4 全部對上；Meta 待帳號開通。
GA4 的年齡/性別/裝置圖是「工作階段」不是使用者；報表的 Meta 官網名單（9）比 GA4 THX（8）多 1，可能是 Meta Pixel 歸因，待驗證。

## 對帳基準（改程式後用這些數字驗證）
- 新潤安曼 2026-11-10～11-23（Apps Script 報表，11/24 10:04 版）：總花費 768,672｜曝光 2,884,782｜點擊 22,860｜FB 名單 111｜官網名單 12｜關鍵字 71,383｜PMAX 17,867｜YouTube 33,173｜Meta ≈ 646,249
- 同期間 API 實際花費：關鍵字 47,017｜PMAX 11,654｜YouTube 21,476（Google 合計 80,147）

## 下一步（依序）
1. 把 `1804247917355506` 指派給 `jas99_report`，`META_ACT="1611330183439375,1804247917355506"`，重跑 11/10–11/23 對上 Meta 金額
2. 確認上面的待確認事項，讓 `dashboard.json` 的數字完全對上報表
3. 依 `dashboard.json` 做一頁 HTML + Highcharts 原型（版面照 Apps Script 報表）
4. 搬進 Laravel：
   - 資料表：`projects`、`project_accounts`（platform + external_id）、`platform_accounts`、`meta_insights_daily`、`gads_insights_daily`、`ga4_events_daily`、`users` / `project_user`、`audit_logs`
   - 排程每小時同步、每晚重抓近 28 天（平台會回補修正）；去重指標即時查 API 並用 Redis 快取
   - 權限用 Policy / global scope 強制，不信任前端傳的 project_id
   - 正式環境 GA4 改用 service account，不綁個人帳號

## Meta 10 月對帳（2026-12-07，帳號 1611，報表頁面資料列 vs API）
- 每日曝光一致（29 天都在 ±0.3%，10/22 差 3%）→ **Meta raw data 取法已證明可行**
- 報表 FB 名單 10/8 起全部是 0（API 每天 5–17 筆）：報表 70 筆、API 表單名單 295 筆（`onsite_conversion.lead_grouped`）→ 報表漏資料
- 報表少了 10/30–11/1 三天
- 報表花費 ≠ 實際 × 固定係數：0928-1011 檔約 ×1.41、1012-1025 檔約 ×1.74–1.97；接近「活動名稱裡的預算金額」（例 名單_$200,000_1012-1025 報表 196,924）→ 可能是依預算計費，待優化師確認
- 報表 11 月 META 活動命名完全不同（例「名單廣告 20261109_公設素材」「名單廣告 20261103_KOL素材」），不在 1611；由另一組人/帳號投放
- 報表頁面資料列可用 headless Chrome 讀 `appState.rawData`（欄位：日期、媒體、廣告類型、廣告活動、廣告受眾、廣告名稱、花費、曝光、點擊、名單、送出表單、私訊數、總轉換、互動、觀看、觸及），腳本在 scratchpad/pw/rows.js

## Meta 廣告管理員對帳（2026-12-09）
`composer meta-check -- 匯出檔.csv 帳號ID` → 讀廣告管理員匯出的 CSV（行銷活動層級），用同日期打 API 逐活動比對，寫入「檔名_對帳.md」。
- 漢皇洸境 1477433607619324，11/16–11/30：**70 項全部一致**（花費 446,393、曝光 5,720,178 完全相同）
- 廣告管理員「成果」依目標換指標：`leadgen.other` = API `onsite_conversion.lead_grouped`（FB 表單名單）；互動活動的成果是 `post_interaction_gross`（≠ `post_engagement`，後者包含影片觀看等，數字大很多）；流量(轉換) 的成果是 `offsite_conversion.fb_pixel_lead`；API 的 `lead` = 表單 + 像素名單合計
- `.env` 的值可能有引號，自己解析時要去掉（tools/_env.py 已處理）

## 程式架構規範（James 2026-12-09 指定，開發時一律遵守）
原則：分層清楚但不過度拆分；新手看資料夾名稱就知道放什麼；每個 Service、元件都能單獨跑測試。**每個資料夾放一份 README.md** 說明用途、放什麼、不放什麼、範例。

### 後端（Laravel MVC + Service + Repository 輕量版）
- 請求流向：`Route → Controller → Service → Repository（DB）/ Integration（外部 API）`
- **Controller**：一個大功能一個（Overview、Ga4、Meta、Keyword…），只做「驗證（FormRequest）→ 呼叫 Service → 回傳」，**不碰 DB、不寫商業邏輯**
- **Service**：商業邏輯（CPL 規則、加總、比較前期），按功能分資料夾；一個 Service 只服務一個功能
- **Repository**：只放 DB 查詢/寫入（Eloquent）；直接用具體類別注入，**不另外寫 interface**（要 mock 時用 Mockery 直接 mock 類別）
- **Integrations**：Google Ads / GA4 / Meta 的 API 呼叫，各一個 Client，Service 透過它拿資料
- **Model**：只放關聯、casts、scope，不放商業邏輯
- **web vs api**：`routes/web.php` 只回傳 Inertia 頁面（第一次載入、帶初始 props）；`routes/api.php`（`/api/v1`，Sanctum 同站 cookie 認證）只回傳 JSON（換篩選條件重抓、強制更新）。兩邊呼叫**同一個 Service**，不重複寫邏輯
- 權限用 Policy 強制檢查 project，不信任前端傳的 project_id
- Blade 只有 Inertia 根模板 `app.blade.php`，畫面全部由 React 渲染

### 前端（React + TypeScript + Redux Toolkit）
- 由小到大組合：`lib/metrics`（指標定義物件，例 `{key:'cpl', label:'CPL', format:'currency'}`）→ `components/ui`（基礎元件：Card、ProgressBar、Badge）→ `components/charts`（圖表包裝，吃設定物件）→ `features/*/components`（功能區塊，例 KpiCard 由指標定義陣列組成）→ `pages`（一個分頁一個 page，只負責排版）
- Redux：`store/filtersSlice`（案子、起訖日、時間單位，全站共用）；API 用 RTK Query（自帶快取）；元件內部的小狀態用 useState，不要全塞 Redux
- 格式化（金額、%、日期）集中在 `lib/format`，不在元件裡各寫一份

### 測試
- 後端：`tests/Unit/Services/*`（mock Repository/Client）、`tests/Feature/*`（打路由、驗證權限）；`php artisan test --filter=OverviewService` 可單獨跑
- 前端：Vitest + React Testing Library，測試檔放在元件旁邊（`KpiCard.test.tsx`）

## report-app（2026-12-09 建立骨架）
Laravel 12 + React starter kit，位置 `report-app/`，說明見 `report-app/README.md` 與各資料夾 README.md。
- 已完成範例功能「整體概覽」（Web/Api Controller → OverviewService → AdInsightRepository；MetaClient → InsightSyncService → `report:sync`）
- 驗證：`report:sync` 抓漢皇洸境 11/16–11/30，資料庫花費 446,393 = 廣告管理員匯出；後端 50 測試、前端 10 測試全過
- 開發 DB 目前用 SQLite；`report-app/.env` 有 META_TOKEN（已 gitignore）；本機用 port 8000，否則 Sanctum API 會 401
- 範本內建的 auth 頁有 4 個既有 TS 型別錯誤（login/register/reset-password/welcome），不是我們的程式

## 畫面（2026-12-09）
10 個分頁都有畫面（`report-app/resources/js/pages/*`），桌機 + 手機已截圖檢查（無 JS 錯誤、無橫向溢出）。整體概覽用真實資料，其餘用 `features/*/mock.ts` 示意資料並在頁面標示。
- 共用外框 `layouts/report-layout.tsx`；後端每頁一個 Controller 繼承 `Web/ReportPageController`（帶共用 header）
- 日期在網址（?from=&to=），時間單位（日/週/月）在 Redux
- 刻意和參考報表不同：雙 y 軸圖（總轉換 vs CPA、CTR vs CPC）改成上下兩格共用日期軸（dataviz 規範：不用雙軸）；James 若要改回再說
- 圖表配色用 `lib/chart-theme.ts`（色盲安全色票、媒體固定顏色、深淺色模式）
