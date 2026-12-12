<?php

namespace App\Http\Controllers\Web;

use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use Inertia\Response;

/**
 * 關鍵字分析頁。
 * 目前只有畫面（前端用示意資料 features/…/mock.ts）。
 * TODO: Google Ads ad_group / keyword_view / search_term_view → Services/Keyword/KeywordReportService，把結果當 'report' prop 傳給頁面。
 */
class KeywordController extends ReportPageController
{
    public function show(ReportFilterRequest $request, Project $project): Response
    {
        return $this->page('keyword/index', $request, $project);
    }
}
