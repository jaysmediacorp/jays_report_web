<?php

namespace App\Http\Controllers\Web;

use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use Inertia\Response;

/**
 * 名單聯繫轉換分析頁。
 * 目前只有畫面（前端用示意資料 features/…/mock.ts）。
 * TODO: 業務回填的聯繫狀態（資料庫，API 沒有）→ Services/LeadAnalysis/LeadAnalysisService，把結果當 'report' prop 傳給頁面。
 */
class LeadAnalysisController extends ReportPageController
{
    public function show(ReportFilterRequest $request, Project $project): Response
    {
        return $this->page('lead-analysis/index', $request, $project);
    }
}
