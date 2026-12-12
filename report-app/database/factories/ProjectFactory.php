<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<\App\Models\Project>
 */
class ProjectFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => '測試建案 '.fake()->unique()->numberBetween(1, 9999),
            'budget' => 1000000,
            'lead_goal' => 80,
            'cpl_limit' => 6000,
        ];
    }
}
