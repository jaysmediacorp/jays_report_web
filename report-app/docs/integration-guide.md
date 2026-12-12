# 串接手冊：Google Ads / GA4 / Meta API

這份文件記錄我們**實際走過的串接流程、踩過的坑和解法**。
用途：重新授權、換電腦、新增案子、權杖失效，或交接給別人時，照這份做就能重新接上。
（Claude：James 問到「怎麼接」「為什麼失敗」時，先讀這份；給他的指令一律寫成單行，不要用 `< >` 當佔位符，也不要在回覆裡印出任何密鑰或 token。）

---

## 0. 全貌

```
                  ┌── Google Ads API ── MCC 4830929941 ── 各案子 customer（新潤安曼莊園 6072930888）
james506321@gmail.com
  (OAuth refresh token)
                  └── GA4 Data/Admin API ── property 502478387

Meta 系統工作人員 jas99_report
  (永久權杖 EAA…)   ── Business 977612219469124 ── 各案子廣告帳號（需逐一指派）
```

| 東西 | 放哪裡 | 會過期嗎 |
|---|---|---|
| Google OAuth client ID / secret | GCP 專案 `therenai95jays99` →「憑證」 | 不會（外洩就重設） |
| Google refresh token | `report-app/.env` 的 `GOOGLE_REFRESH_TOKEN` | 不會（前提：OAuth 應用程式已「發布」，不是「測試中」；6 個月沒用會失效） |
| Google access token | 不存，每次用 refresh token 換 | **1 小時** |
| Meta 系統工作人員權杖 | `report-app/.env` 的 `META_TOKEN` | 產生時選「永不」就不會 |

`tools/ads_raw.sh check` 三行都 ✅ 就代表全部接好了。

---

## 1. Google Cloud 專案（一次性）

專案：`therenai95jays99`（同時放公司 GCP VM，跟廣告帳戶本身無關；它只是「程式的身分」）

1. 「API 和服務」→ 啟用：
   - **Google Ads API**
   - **Google Analytics Data API**
   - **Google Analytics Admin API**（列出看得到的 GA4 資源）
2. Google Ads API →「存取層級：管理」→ 申請 **探索（Explorer）**
   - 2026/9/10 起 **developer token 已廢除**，存取層級綁在 GCP 專案上；不用再去 Google Ads「API 中心」
   - 探索層級：可讀正式帳戶，每日 2,880 次作業，報表用途夠用；不夠再申請「基本」（需品牌驗證）
   - 還是「測試」層級時打正式帳戶會報 `CLOUD_PROJECT_NOT_APPROVED_FOR_PRODUCTION`
3. Google Auth Platform：
   - 「品牌」：不用改、不要上傳標誌、不用按「驗證品牌」
   - 「目標對象」：使用者類型「外部」，**發布狀態要按「發布應用程式」**（停在「測試中」refresh token 7 天就失效）
   - 「資料存取權」：確認有 `.../auth/adwords`、`.../auth/analytics.readonly`；授權畫面沒出現 Analytics 選項時要來這裡加
   - 「用戶端」：類型「電腦版應用程式」。目前用 `823437967546-l97ts09…`（另一組 `0krrif7…` 是舊的 ads-report，不要混用：**client_id 和 client_secret 必須同一組**）

---

## 2. 讓 james506321 有資料權限（一次性，要優化師/管理員做）

| 平台 | 在哪裡加 | 角色 |
|---|---|---|
| Google Ads | Google Ads（MCC 4830929941）→ 管理員 → 存取權與安全性 → ＋ | 唯讀即可；**要到 Gmail 按「接受邀請」才生效** |
| GA4 | GA4 → 管理 →「帳戶存取權管理」（加在**帳戶**層級，所有資源一次到位） | 檢視者以上（目前是「捷仕整合行銷-2」管理員） |

驗證：
- `customers:listAccessibleCustomers` 回傳 `customers/4830929941`
- `accountSummaries` 回傳含 `properties/502478387`
- 回傳 `{}` = 授權用的帳號**完全沒權限**，99% 是授權時選錯 Google 帳號

---

## 3. Google OAuth 授權（拿 refresh token）

**用腳本（建議）**：`tools/ads_raw.sh auth`
1. 瀏覽器開授權頁（已帶 `login_hint=james506321@gmail.com`、scope = adwords + analytics.readonly + email）
2. 若顯示「Google 尚未驗證這個應用程式」→ 進階 → 前往（不安全）→ **所有權限勾選框都要勾**（上次漏勾 Analytics 導致 GA4 失敗）
3. 跳到「無法連上 127.0.0.1」是**正常的**，把整個網址列貼回終端機
4. 腳本換 token、用 tokeninfo 確認 email 是 james506321、確認兩個 scope 都在、寫入 `report-app/.env`

**手動（除錯用，單行）**：
```bash
curl -s https://oauth2.googleapis.com/token -d client_id=用戶端ID -d client_secret='GOCSPX-密鑰' -d grant_type=authorization_code -d redirect_uri=http://127.0.0.1:8080 -d code='4/0…'
```
```bash
curl -s https://oauth2.googleapis.com/token -d client_id=用戶端ID -d client_secret='GOCSPX-密鑰' -d refresh_token='1//0…' -d grant_type=refresh_token
```
```bash
curl -s "https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=ya29…"
```

| 錯誤 | 原因 / 解法 |
|---|---|
| `invalid_grant` | code 過期（約 10 分鐘）或已用過 → 重拿 code 後**立刻**換 |
| `invalid_client` | client_secret 錯，或跟 client_id 不是同一組（曾把 code 貼進 client_secret） |
| `zsh: no such file or directory` | 指令裡留了 `< >` 佔位符 |
| tokeninfo 沒有 email | 授權時 scope 沒含 `email` |
| scope 少 analytics | 授權畫面漏勾 → 重跑 auth |
| 瀏覽器自動選錯帳號 | 用無痕視窗開授權網址 |

---

## 4. Google Ads 查詢要點
- 端點：`POST https://googleads.googleapis.com/v25/customers/{customer}/googleAds:searchStream`
- Header：`Authorization: Bearer ya29…`、`login-customer-id: 4830929941`（透過 MCC 讀子帳戶時**必帶**）
- 列出 MCC 底下帳戶：`SELECT customer_client.id, customer_client.descriptive_name, customer_client.status FROM customer_client WHERE customer_client.manager = false`（status：ENABLED / CANCELED / SUSPENDED）
- GAQL 含單引號日期 → 用 `python3 json.dumps` 產 body 再 `-d @-`，不要在 shell 裡手動跳脫
- 回傳為空沒有錯誤 = 那段期間沒曝光（API 不回傳 0 的日子）

## 5. GA4 查詢要點
- 報表：`POST https://analyticsdata.googleapis.com/v1beta/properties/502478387:runReport`
- 資源清單：`GET https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200`
- `403 sufficient permissions` = 該帳號看不到這個 property（看第 2 節）
- 官網名單等轉換靠 `eventName`；事件名稱待優化師確認，填 `WEB_LEAD_EVENTS`

---

## 6. Meta 串接（一次性，在企業管理平台 business.facebook.com 做）

前提：用有「捷仕整合行銷」**完整控制權**的個人帳號操作；選 Business **捷仕整合行銷（977612219469124，已驗證）**，不要選 James happy test。

1. **建立 App**（developers.facebook.com）→ 使用案例勾「使用行銷 API **衡量廣告成效資料**」＋「**吸引和管理廣告潛在顧客**」（不要勾「建立和管理廣告」）→ 商家選捷仕整合行銷 → 「找不到條件」是正常的 → 建立。
   App：`searching_jays99_report_token`（發佈狀態「尚未發佈」不影響）
   - App 設定裡的「用戶端權杖」**不是**我們要的權杖
2. **系統工作人員**：企業管理平台 → 設定 → 用戶 →「系統工作人員」→ 新增 → `jas99_report`，角色管理員
   （清單裡的 DailyReport_BOT、Conversions API System User 是別人的，不要動、不要撤銷權杖）
3. **把 App 指派給 jas99_report**（**最關鍵，漏了會出現「沒有可用權限」**）：
   設定 → 帳號 →「應用程式」→ `searching_jays99_report_token` →「指派相關人員」→ 選 `jas99_report` → 完整管理權限
   ✅ `jas99_report` 的「已安裝的應用程式」看得到這個 App
4. **把廣告帳號指派給 jas99_report**：設定 → 帳號 →「廣告帳號」→ 選帳號 →「指派相關人員」→ `jas99_report` → **只開「查看成效」**（關掉「管理行銷活動」）
   - 每個要讀的廣告帳號都要指派；新案子、換帳號都要補
   - 指派粉絲專頁不能取代指派廣告帳號
5. **產生權杖**：`jas99_report` →「產生權杖」→ App 選 `searching_jays99_report_token` → 到期「永不」→ 權限只勾：`ads_read`、`business_management`、`leads_retrieval`、`pages_show_list`、`pages_read_engagement`（**不要勾** `ads_management`、`pages_manage_ads`）→ 立刻複製 `EAA…`（關掉就看不到）
6. 存檔：`echo "META_TOKEN='EAA…'" >> report-app/.env`

### Meta 查詢要點
- 指派給自己的帳號：`GET /v24.0/me/adaccounts?fields=account_id,name,account_status`
- 整個 Business 的帳號（不用指派就能列名稱）：`/977612219469124/owned_ad_accounts` 與 `/client_ad_accounts`（要翻頁 `paging.next`；`limit` 用 100，太大會被拒）→ `tools/ads_raw.sh find 關鍵字`
- `account_status`：1 ACTIVE、2 停權、101 已關閉
- Insights：`/act_{id}/insights`，`time_range={"since","until"}`、`time_increment=1`（每日）、`level=account|campaign|adset|ad`、`use_unified_attribution_setting=true`
- 「Please reduce the amount of data」→ 降 `limit`、少要欄位
- **案子會換帳號**：新潤安曼 `1611330183439375` 花費停在 11/2，之後在 `1804247917355506 捷仕_安曼莊園`；抓到 0 列先查 `date_preset=last_90d` 看最後投放日，再用 `find` 找新帳號

| 錯誤 / 現象 | 原因 / 解法 |
|---|---|
| 產生權杖第 3 步「沒有可用權限」 | App 沒指派給系統工作人員（第 3 步） |
| 「指派資產」按鈕灰色 | 右側權限一個都沒開，或左側選錯資產類型 |
| `/me/adaccounts` 只有一個 | 只指派了一個廣告帳號 |
| insights 回 0 列 | 該期間沒投放 / 帳號換了 |
| `(#200) permission` | 權杖沒勾 `ads_read` 或帳號沒指派「查看成效」 |

---

## 7. 新增一個案子的 SOP
1. Google Ads：`customer_client` 清單找 customer ID
2. GA4：`accountSummaries` 找 property ID（看不到 → 請優化師在 GA4 帳戶層加 james506321）
3. Meta：`tools/ads_raw.sh find 案名` 找所有相關帳號（ACTIVE 的、以及走期內用過的）→ 逐一指派給 `jas99_report`（查看成效）
4. 填進 `ads_raw.sh` 設定區（之後是 Laravel `project_accounts` 表），`META_ACT` 多個用逗號
5. `tools/ads_raw.sh check` 全 ✅ → 跑一段期間，跟優化師的報表對帳

## 8. 安全
- 密鑰與 token 不進 git、不貼聊天；`report-app/.env` 權限 600
- `GOOGLE_CLIENT_SECRET` 已移到 `report-app/.env`（2026-12-09）；這組密鑰在對話中外洩過 → 到 GCP 該用戶端「新增密鑰」並刪舊的，更新 .env 後重跑 `tools/ads_raw.sh auth`
- Meta 權杖外洩 → `jas99_report`「撤銷權杖」再重產
- 正式上線：GA4 改 service account；Google Ads 用公司專用 Google 帳號授權，不綁個人
