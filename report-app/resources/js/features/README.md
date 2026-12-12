# features — 各功能專屬的區塊

一個報表分頁一個資料夾，放只有這個功能會用的東西（區塊元件、設定物件、API 端點、示意資料）。

| 資料夾 | 內容 | 資料來源 |
|---|---|---|
| `report/` | 分頁清單 `tabs.ts`、強制更新 API | — |
| `overview/` | 整體概覽 | ✅ 真實資料（OverviewService）；素材排行暫用示意 |
| `meta/` | META 分析（總覽、受眾疲勞、堆疊、素材表、熱點、四象限） | 示意 `mock.ts` |
| `media/` | PMAX / 關鍵字 / YouTube / GDN **共用一個元件**，各頁只有一份設定物件（`configs.tsx`） | 示意 `mock.ts` |
| `ga4/` | GA4 網站分析 | 示意 |
| `leads/` | META 名單、名單聯繫轉換分析（個資遮罩） | 示意 |

**示意資料 → 真實資料**：後端 Service 完成後，Controller 把結果當 `report` prop 傳給頁面，頁面改吃 prop，刪掉 `mock.ts` 和 `<MockNotice />`。
