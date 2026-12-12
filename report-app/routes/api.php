<?php

use App\Http\Controllers\Api\V1\OverviewController;
use App\Http\Controllers\Api\V1\SyncController;
use Illuminate\Support\Facades\Route;

// api 路由：只回傳 JSON，網址自動加上 /api 前綴。
// 認證用 Sanctum：同網站的 React 會自動帶登入 cookie（bootstrap/app.php 的 statefulApi）。

Route::prefix('v1')->name('api.v1.')->middleware('auth:sanctum')->group(function () {
    Route::prefix('projects/{project}')->name('projects.')->group(function () {
        Route::get('overview', [OverviewController::class, 'show'])->name('overview');
        Route::post('sync', [SyncController::class, 'store'])->name('sync');
    });
});
