# components/report — 報表共用元件

**做什麼**：用 `ui/` 零件組成、**所有報表頁都會重複用**的區塊。資料和要顯示的內容都由外面傳入（設定物件）。

| 元件 | 用途 |
|---|---|
| `section.tsx` | 大區塊標題 + 說明 |
| `chart-card.tsx` | 裝圖表 / 表格的卡片 |
| `kpi-card.tsx` | 指標卡片（主指標 + 明細），傳 `MetricKey[]` 決定內容；`highlight` 深色強調 |
| `stat-tile.tsx` | 大數字格 + 前期比較 + 小標籤 |
| `data-table.tsx` | 表格：欄位用設定物件描述、合計列、手機左右滑且第一欄固定 |
| `heatmap-table.tsx` | 交叉熱點表（受眾 × 素材），單一色相深淺 |
| `chip-group.tsx` | 一排可點選標籤（受眾篩選） |
| `budget-panel.tsx` / `progress-meter.tsx` | 頂部預算三進度條 |
| `filter-bar.tsx` | 篩選列：改日期 = 換網址；時間單位存 Redux；手機收合 |
| `mock-notice.tsx` | 「示意資料」提示，後端接好後拿掉 |

**不放什麼**：只有單一頁面會用的區塊 → 放 `features/該功能/`。
