<?php

namespace App\Http\Controllers\Web;

use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use Inertia\Response;

/**
 * META 分析頁。
 * 目前只有畫面（前端用示意資料 features/…/mock.ts）。
 * TODO: Meta insights（adset、ad 層級）→ Services/Meta/MetaReportService，把結果當 'report' prop 傳給頁面。
 */
class MetaController extends ReportPageController
{
    public function show(ReportFilterRequest $request, Project $project): Response
    {
        return $this->page('meta/index', $request, $project);
    }
}
