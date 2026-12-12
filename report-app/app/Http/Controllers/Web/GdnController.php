<?php

namespace App\Http\Controllers\Web;

use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use Inertia\Response;

/**
 * GDN 分析頁。
 * 目前只有畫面（前端用示意資料 features/…/mock.ts）。
 * TODO: Google Ads DISPLAY 活動 → Services/Gdn/GdnReportService，把結果當 'report' prop 傳給頁面。
 */
class GdnController extends ReportPageController
{
    public function show(ReportFilterRequest $request, Project $project): Response
    {
        return $this->page('gdn/index', $request, $project);
    }
}
