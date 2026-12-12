<?php

namespace Database\Seeders;

use App\Enums\Platform;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * 開發用資料：一個優化師帳號 + 兩個已驗證過的案子（帳號 ID 見專案根目錄 CLAUDE.md）。
     * 建完後跑 php artisan report:sync --days=30 就會有真實數字。
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => '優化師（測試）',
            'email' => 'test@example.com',
            'role' => 'optimizer',
        ]);

        $anman = Project::create(['name' => '新潤安曼莊園', 'budget' => 300000, 'lead_goal' => 80, 'cpl_limit' => 6000]);
        $anman->accounts()->createMany([
            ['platform' => Platform::Meta, 'external_id' => '1611330183439375', 'name' => '新潤安曼'],
            ['platform' => Platform::GoogleAds, 'external_id' => '6072930888', 'name' => '新潤安曼莊園'],
            ['platform' => Platform::Ga4, 'external_id' => '502478387', 'name' => '新潤安曼莊園'],
        ]);

        $hanhuang = Project::create(['name' => '漢皇洸境']);
        $hanhuang->accounts()->create(['platform' => Platform::Meta, 'external_id' => '1477433607619324', 'name' => '捷仕_漢皇洸境']);
    }
}
