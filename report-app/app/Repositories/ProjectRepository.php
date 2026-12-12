<?php

namespace App\Repositories;

use App\Models\Project;
use App\Models\User;
use Illuminate\Support\Collection;

class ProjectRepository
{
    /**
     * 這個使用者看得到的案子：優化師/管理員看全部，建商只看被授權的。
     *
     * @return Collection<int, Project>
     */
    public function accessibleBy(User $user): Collection
    {
        $query = $user->isStaff() ? Project::query() : $user->projects();

        return $query->orderBy('name')->get();
    }

    /** @return Collection<int, Project> */
    public function all(): Collection
    {
        return Project::query()->with('accounts')->get();
    }
}
