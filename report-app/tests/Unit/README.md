# tests/Unit — 單元測試

**做什麼**：測單一類別的邏輯，不打路由；外部依賴（Repository、HTTP）用 mock / fake。

**對應關係**：資料夾結構跟 `app/` 一樣，例 `app/Services/Overview/OverviewService.php` ↔ `tests/Unit/Services/OverviewServiceTest.php`。

```bash
php artisan test --testsuite=Unit
php artisan test --filter=OverviewServiceTest
```
