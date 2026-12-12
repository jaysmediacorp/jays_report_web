<?php

use App\Http\Controllers\Web\Ga4Controller;
use App\Http\Controllers\Web\GdnController;
use App\Http\Controllers\Web\KeywordController;
use App\Http\Controllers\Web\LeadAnalysisController;
use App\Http\Controllers\Web\MetaController;
use App\Http\Controllers\Web\MetaLeadController;
use App\Http\Controllers\Web\OptimizationNoteController;
use App\Http\Controllers\Web\OverviewController;
use App\Http\Controllers\Web\PmaxController;
use App\Http\Controllers\Web\ProjectController;
use App\Http\Controllers\Web\YoutubeController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// web 路由：只回傳 Inertia 頁面（React 渲染）。JSON 資料請放 routes/api.php。

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    // 登入後首頁 = 案子列表（沿用範本的 dashboard 名稱，登入完會導向這裡）
    Route::get('dashboard', [ProjectController::class, 'index'])->name('dashboard');

    // 報表分頁：一個分頁一個 Controller，日期放網址（?from=&to=），連結可以直接分享
    Route::prefix('projects/{project}')->name('projects.')->group(function () {
        Route::get('/', fn ($project) => redirect()->route('projects.overview', $project));
        Route::get('overview', [OverviewController::class, 'show'])->name('overview');
        Route::get('ga4', [Ga4Controller::class, 'show'])->name('ga4');
        Route::get('pmax', [PmaxController::class, 'show'])->name('pmax');
        Route::get('keyword', [KeywordController::class, 'show'])->name('keyword');
        Route::get('youtube', [YoutubeController::class, 'show'])->name('youtube');
        Route::get('gdn', [GdnController::class, 'show'])->name('gdn');
        Route::get('meta', [MetaController::class, 'show'])->name('meta');
        Route::get('meta-leads', [MetaLeadController::class, 'show'])->name('meta-leads');
        Route::get('lead-analysis', [LeadAnalysisController::class, 'show'])->name('lead-analysis');
        Route::get('notes', [OptimizationNoteController::class, 'show'])->name('notes');
    });
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
