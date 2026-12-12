<?php

namespace Tests\Feature\Report;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** 每個報表分頁都能打開、都帶共用 header、都擋住沒權限的人 */
class ReportPagesTest extends TestCase
{
    use RefreshDatabase;

    public static function pages(): array
    {
        return [
            'overview' => ['overview', 'overview/index'],
            'ga4' => ['ga4', 'ga4/index'],
            'pmax' => ['pmax', 'pmax/index'],
            'keyword' => ['keyword', 'keyword/index'],
            'youtube' => ['youtube', 'youtube/index'],
            'gdn' => ['gdn', 'gdn/index'],
            'meta' => ['meta', 'meta/index'],
            'meta-leads' => ['meta-leads', 'meta-leads/index'],
            'lead-analysis' => ['lead-analysis', 'lead-analysis/index'],
            'notes' => ['notes', 'notes/index'],
        ];
    }

    #[DataProvider('pages')]
    public function test_optimizer_can_open_page(string $path, string $component): void
    {
        $project = Project::factory()->create();

        $this->actingAs(User::factory()->create(['role' => 'optimizer']))
            ->get("/projects/{$project->id}/{$path}?from=2026-11-16&to=2026-11-30")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component($component)
                ->where('header.project.name', $project->name)
                ->where('header.filters.from', '2026-11-16'));
    }

    #[DataProvider('pages')]
    public function test_client_cannot_open_other_project(string $path): void
    {
        $project = Project::factory()->create();

        $this->actingAs(User::factory()->create())
            ->get("/projects/{$project->id}/{$path}")
            ->assertForbidden();
    }
}
