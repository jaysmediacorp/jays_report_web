<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use App\Services\Overview\OverviewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

/** 整體概覽資料（JSON），前端換日期時呼叫。和 Web\OverviewController 用同一個 Service。 */
class OverviewController extends Controller
{
    public function show(ReportFilterRequest $request, Project $project, OverviewService $service): JsonResponse
    {
        Gate::authorize('view', $project);

        return response()->json([
            'data' => $service->build($project, $request->from(), $request->to()),
        ]);
    }
}
