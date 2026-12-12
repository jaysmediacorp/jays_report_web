# tests/Feature — 功能測試

**做什麼**：真的打路由 + 測試資料庫（SQLite 記憶體），驗證權限、web 頁面、api JSON 整條流程。

**範例**：`Overview/OverviewAccessTest.php` 測建商只能看自己的案子、未登入被擋、api 回傳正確 JSON。

```bash
php artisan test --testsuite=Feature
```
