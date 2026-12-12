<?php

namespace App\Http\Controllers\Web;

use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use Inertia\Response;

/**
 * PMAX 分析頁。
 * 目前只有畫面（前端用示意資料 features/…/mock.ts）。
 * TODO: Google Ads asset_group 報表 → Services/Pmax/PmaxReportService，把結果當 'report' prop 傳給頁面。
 */
class PmaxController extends ReportPageController
{
    public function show(ReportFilterRequest $request, Project $project): Response
    {
        return $this->page('pmax/index', $request, $project);
    }
}
