<?php

namespace App\Models;

use App\Enums\Platform;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProjectAccount extends Model
{
    /** @use HasFactory<\Database\Factories\ProjectAccountFactory> */
    use HasFactory;

    protected $fillable = ['project_id', 'platform', 'external_id', 'name'];

    protected function casts(): array
    {
        return ['platform' => Platform::class];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function insights(): HasMany
    {
        return $this->hasMany(AdInsightDaily::class);
    }
}
