<?php

namespace App\Providers;

use App\Integrations\Meta\MetaClient;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // 外部 API Client 需要設定值才能建立，在這裡統一綁定；其他類別（Service、Repository）Laravel 會自動注入
        $this->app->singleton(MetaClient::class, fn () => new MetaClient(
            token: (string) config('services.meta.token'),
            version: (string) config('services.meta.version'),
        ));
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
