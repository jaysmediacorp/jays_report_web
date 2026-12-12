<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// 廣告成效同步：每小時抓近 3 天、每晚抓近 28 天（平台會回補修正最近的數字）
// 正式環境要在主機的 crontab 加：* * * * * php artisan schedule:run
Schedule::command('report:sync --days=3')->hourly()->withoutOverlapping();
Schedule::command('report:sync --days=28')->dailyAt('03:00')->withoutOverlapping();
