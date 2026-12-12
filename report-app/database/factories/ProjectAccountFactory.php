<?php

namespace Database\Factories;

use App\Enums\Platform;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<\App\Models\ProjectAccount>
 */
class ProjectAccountFactory extends Factory
{
    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'platform' => Platform::Meta,
            'external_id' => (string) fake()->unique()->numerify('##############'),
        ];
    }
}
