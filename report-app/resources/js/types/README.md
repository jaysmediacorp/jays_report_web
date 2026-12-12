# types — TypeScript 型別

**放什麼**：`report.ts`（後端回傳的報表資料格式：`OverviewReport`、`Metrics`、`MetricKey`…）、`index.ts`（範本內建：User、導覽列）。

**原則**：後端 Service 改了回傳欄位，這裡要一起改，TypeScript 會幫你找出所有要跟著改的地方（`npm run types`）。
