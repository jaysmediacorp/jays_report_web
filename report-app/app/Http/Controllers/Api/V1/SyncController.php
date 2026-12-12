<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use App\Services\Sync\InsightSyncService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

/** 「強制更新」按鈕：立即向平台 API 重抓這段日期 */
class SyncController extends Controller
{
    public function store(ReportFilterRequest $request, Project $project, InsightSyncService $service): JsonResponse
    {
        Gate::authorize('sync', $project);

        return response()->json([
            'data' => $service->syncProject($project->load('accounts'), $request->from(), $request->to()),
        ]);
    }
}
