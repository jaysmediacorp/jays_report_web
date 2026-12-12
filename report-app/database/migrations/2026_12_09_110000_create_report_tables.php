<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 使用者角色：admin（管理）、optimizer（優化師，看全部案子）、client（建商，只看自己的案子）
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('client')->after('email');
        });

        // 案子（建案），含目標預算、名單目標、CPL 上限
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->unsignedBigInteger('budget')->nullable();
            $table->unsignedInteger('lead_goal')->nullable();
            $table->unsignedInteger('cpl_limit')->nullable();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->timestamps();
        });

        // 案子 ↔ 平台帳號（一個案子可對應多個帳號，也會換帳號）
        Schema::create('project_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('platform');      // meta / google_ads / ga4
            $table->string('external_id');   // 平台上的帳號 ID（不含 act_）
            $table->string('name')->nullable();
            $table->timestamps();
            $table->unique(['project_id', 'platform', 'external_id']);
        });

        // 建商帳號能看哪些案子
        Schema::create('project_user', function (Blueprint $table) {
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->primary(['project_id', 'user_id']);
        });

        // 每日 × 活動 的廣告成效（三個平台共用一張表，欄位沒有的填 0）
        Schema::create('ad_insights_daily', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_account_id')->constrained()->cascadeOnDelete();
            $table->date('date');
            $table->string('platform');
            $table->string('campaign_id');
            $table->string('campaign_name');
            $table->string('goal');          // App\Enums\CampaignGoal
            $table->decimal('spend', 14, 2)->default(0);
            $table->unsignedBigInteger('impressions')->default(0);
            $table->unsignedBigInteger('clicks')->default(0);
            $table->unsignedBigInteger('link_clicks')->default(0);
            $table->unsignedInteger('fb_leads')->default(0);
            $table->unsignedInteger('web_leads')->default(0);
            $table->unsignedInteger('messages')->default(0);
            $table->unsignedBigInteger('engagements')->default(0);
            $table->unsignedBigInteger('video_views')->default(0);
            $table->decimal('conversions', 12, 2)->default(0);
            $table->timestamps();
            $table->unique(['project_account_id', 'date', 'campaign_id']);
            $table->index(['date', 'platform']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ad_insights_daily');
        Schema::dropIfExists('project_user');
        Schema::dropIfExists('project_accounts');
        Schema::dropIfExists('projects');
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('role'));
    }
};
