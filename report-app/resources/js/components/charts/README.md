# components/charts — 圖表元件（ECharts）

**原則**
- 圖表元件只認「資料 + 設定」，不知道是哪個功能的資料。
- 顏色一律從 `lib/chart-theme.ts` 拿（色盲安全色票、媒體固定顏色、深淺色模式自動切換），不要寫死色碼。
- **不用雙 y 軸**：兩個單位不同的指標（轉換數 vs CPA）用 `split-trend-chart` 上下兩格、共用日期軸。

| 檔案 | 用途 |
|---|---|
| `e-chart.tsx` | ECharts 包裝（建立、更新、跟著容器縮放、卸載），其他圖表都用它 |
| `chart-base.ts` | 共用的座標軸、tooltip、長條樣式；日期軸假日自動紅字 |
| `trend-chart.tsx` | 依日期的長條 / 折線 / 堆疊（堆疊時 tooltip 顯示占比） |
| `split-trend-chart.tsx` | 上下兩格共用日期軸（取代雙 y 軸） |
| `bar-chart.tsx` | 類別長條（年齡、城市），可橫向 |
| `donut-chart.tsx` | 占比環圈（性別、裝置、聯繫狀態），最多 5 類 |
| `quadrant-bubble-chart.tsx` | 素材四象限泡泡圖（CPL × 名單數 × 花費） |
