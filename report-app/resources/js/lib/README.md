# lib — 共用函式與定義物件

**放什麼**
- `format.ts`：金額、數字、百分比格式化（全站只用這裡的，null 顯示「—」）
- `metrics.ts`：**指標定義物件** `METRICS`（每個指標的中文名稱、格式、越低越好）
- `utils.ts`：範本內建的 `cn()`（合併 Tailwind class）

**原則**：元件不寫死指標名稱和格式，一律查 `METRICS`。新增指標時：後端 `MetricCalculator` 加公式 → `types/report.ts` 加欄位 → 這裡加定義。
