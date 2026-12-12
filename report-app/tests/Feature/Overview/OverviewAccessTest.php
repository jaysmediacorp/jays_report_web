<?php

namespace Tests\Feature\Overview;

use App\Models\AdInsightDaily;
use App\Models\Project;
use App\Models\ProjectAccount;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Feature 測試：真的打路由 + 測試資料庫，驗證權限和 web/api 兩條路都正常 */
class OverviewAccessTest extends TestCase
{
    use RefreshDatabase;

    private Project $project;

    protected function setUp(): void
    {
        parent::setUp();

        $this->project = Project::factory()->create();
        $account = ProjectAccount::factory()->for($this->project)->create();
        AdInsightDaily::factory()->for($account, 'account')->create(['date' => '2026-11-20', 'spend' => 1500, 'fb_leads' => 3]);
    }

    public function test_client_can_view_own_project_page(): void
    {
        $client = User::factory()->create();
        $client->projects()->attach($this->project);

        $this->actingAs($client)
            ->get("/projects/{$this->project->id}/overview?from=2026-11-20&to=2026-11-20")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('overview/index')
                ->where('header.project.id', $this->project->id)
                ->where('header.budget.spend', 1500)
                ->where('report.summary.spend', 1500)
                ->where('report.summary.fb_leads', 3));
    }

    public function test_client_cannot_view_other_project(): void
    {
        $this->actingAs(User::factory()->create())
            ->get("/projects/{$this->project->id}/overview")
            ->assertForbidden();

        $this->actingAs(User::factory()->create())
            ->getJson("/api/v1/projects/{$this->project->id}/overview")
            ->assertForbidden();
    }

    public function test_optimizer_gets_json_from_api(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'optimizer']))
            ->getJson("/api/v1/projects/{$this->project->id}/overview?from=2026-11-20&to=2026-11-20")
            ->assertOk()
            ->assertJsonPath('data.summary.spend', 1500)
            ->assertJsonPath('data.cards.0.goal', 'lead');
    }

    public function test_guest_is_rejected(): void
    {
        $this->get("/projects/{$this->project->id}/overview")->assertRedirect('/login');
        $this->getJson("/api/v1/projects/{$this->project->id}/overview")->assertUnauthorized();
    }

    public function test_client_cannot_force_sync(): void
    {
        $client = User::factory()->create();
        $client->projects()->attach($this->project);

        $this->actingAs($client)
            ->postJson("/api/v1/projects/{$this->project->id}/sync")
            ->assertForbidden();
    }
}
