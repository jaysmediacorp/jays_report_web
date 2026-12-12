<?php

namespace App\Http\Controllers\Web;

use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use App\Services\Overview\OverviewService;
use Inertia\Response;

/** 整體概覽頁（第一次進入頁面，帶初始資料）。換日期後的重抓走 Api\V1\OverviewController。 */
class OverviewController extends ReportPageController
{
    public function show(ReportFilterRequest $request, Project $project, OverviewService $service): Response
    {
        return $this->page('overview/index', $request, $project, [
            'report' => fn () => $service->build($project, $request->from(), $request->to()),
        ]);
    }
}
