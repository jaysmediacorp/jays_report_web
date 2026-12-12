# docs — 專案文件

| 檔案 | 內容 |
|---|---|
| `integration-guide.md` | 串接手冊：Google Ads / GA4 / Meta 怎麼授權、踩過的坑、權杖失效怎麼辦 |
| `reference-report-spec.md` | 參考報表（外包 Apps Script）的運作方式、欄位、CPL 規則、頁面與圖表清單 |
| `reference-snapshot/2026-12-05/` | 參考報表各分頁的文字與截圖（做前端時逐頁對照版面；已移除含個資的 META 名單頁） |

## 環境變數放哪裡

- **後端（Laravel）`report-app/.env`**：所有權杖與密鑰（`META_TOKEN`、`GOOGLE_CLIENT_SECRET`、`GOOGLE_REFRESH_TOKEN`…），由 `config/services.php` 讀取。`tools/` 的 Python / Bash 也讀這份。
- **前端（React）**：只有 `VITE_` 開頭的變數會被打包進瀏覽器的 JS，**任何人打開網頁都看得到**，所以**密鑰絕對不能放 `VITE_`**。前端需要資料一律呼叫後端 API，由後端帶權杖去打 Meta / Google。目前前端只用 `VITE_APP_NAME`。
