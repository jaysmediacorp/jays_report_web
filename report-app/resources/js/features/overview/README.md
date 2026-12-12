# features/overview — 整體概覽

**這是範例功能**，新功能照這個結構做。

| 檔案 | 內容 |
|---|---|
| `overview-api.ts` | `GET /api/v1/projects/{id}/overview`、`POST .../sync`（強制更新） |
| `card-config.ts` | 每種廣告目標卡片顯示哪些指標（改卡片內容只改這裡） |
| `budget-panel.tsx` | 頂部預算三進度條（用 `ProgressMeter`） |
| `goal-cards.tsx` | 全渠道 + 各廣告目標卡片（用 `KpiCard` + `card-config`） |
| `spend-trend-chart.tsx` | 各媒體每日花費（用 `StackedBarChart`） |

後端對應：`app/Services/Overview/OverviewService.php`
