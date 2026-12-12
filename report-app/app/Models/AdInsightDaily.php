<?php

namespace App\Models;

use App\Enums\CampaignGoal;
use App\Enums\Platform;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdInsightDaily extends Model
{
    /** @use HasFactory<\Database\Factories\AdInsightDailyFactory> */
    use HasFactory;

    protected $table = 'ad_insights_daily';

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'platform' => Platform::class,
            'goal' => CampaignGoal::class,
            'spend' => 'float',
            'conversions' => 'float',
        ];
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(ProjectAccount::class, 'project_account_id');
    }
}
