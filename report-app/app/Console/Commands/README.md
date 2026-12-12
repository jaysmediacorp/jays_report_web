# Console/Commands — 排程與指令

**放什麼**：`SyncInsightsCommand`（`php artisan report:sync`），向平台 API 抓資料寫進資料庫。

```bash
php artisan report:sync --days=3                                   # 全部案子，近 3 天
php artisan report:sync --project=2 --from=2026-11-16 --to=2026-11-30
```

**排程**：`routes/console.php`，每小時近 3 天、每晚 03:00 近 28 天。正式機要在 crontab 加 `* * * * * php artisan schedule:run`。
