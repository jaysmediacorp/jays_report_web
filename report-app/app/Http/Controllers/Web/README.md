# Controllers/Web — 回傳頁面

**做什麼**：處理 `routes/web.php` 的請求，回傳 Inertia 頁面（React 渲染）並帶初始資料。

**放什麼**
- `ReportPageController`（抽象父類別）：檢查權限 + 帶每頁共用的 `header`（預算進度、篩選日期…）
- 一個報表分頁一個 Controller，繼承 `ReportPageController`，只決定「頁面名稱 + 這頁自己的資料」：

```php
return $this->page('overview/index', $request, $project, [
    'report' => fn () => $service->build($project, $request->from(), $request->to()),
]);
```

- 目前只有 `OverviewController` 接了真實資料；其他 Controller 的 TODO 寫了要建哪個 Service、資料從哪個 API 來

**不放什麼**：資料庫查詢、計算、呼叫外部 API → 放 Service；回傳 JSON → 放 `Controllers/Api/V1`

日期在網址（`?from=&to=`），換日期就是重新載入頁面，連結可以直接分享。
