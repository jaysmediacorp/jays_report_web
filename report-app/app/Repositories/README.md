# Repositories — 資料庫存取

**做什麼**：只負責查資料、寫資料。Service 要資料時呼叫這裡。

**放什麼**
- 一個資料主題一個類別：`AdInsightRepository`（廣告每日成效）、`ProjectRepository`（案子）
- 方法名稱說清楚「拿什麼」：`sumByDateAndGoal()`、`upsertDaily()`、`accessibleBy()`

**不放什麼**：計算比率、商業規則（放 Service）。

**為什麼沒有 interface**：刻意簡化。測試時直接 `Mockery::mock(AdInsightRepository::class)` 就好，少一層檔案。
