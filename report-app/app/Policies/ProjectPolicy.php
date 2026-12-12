<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

/** 誰能看哪個案子。所有帶 {project} 的路由都要經過這裡，不信任前端傳的 ID。 */
class ProjectPolicy
{
    public function view(User $user, Project $project): bool
    {
        return $user->isStaff() || $user->projects()->whereKey($project->id)->exists();
    }

    /** 強制更新會打外部 API，只開放給優化師/管理員 */
    public function sync(User $user, Project $project): bool
    {
        return $user->isStaff();
    }
}
