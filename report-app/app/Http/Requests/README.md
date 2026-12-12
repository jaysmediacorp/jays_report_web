# Requests — 驗證輸入

**做什麼**：檢查前端傳來的參數（日期格式、必填…），並提供整理好的值。Controller 不自己驗證。

**放什麼**：`ReportFilterRequest`（所有報表頁共用：from、to，沒給就預設近 14 天）。新功能有自己的參數時再新增一個 Request。

**不放什麼**：權限檢查（放 `Policies`）、商業邏輯。

**範例**：`$request->from()` 回傳 `CarbonImmutable`，Controller 直接傳給 Service。
