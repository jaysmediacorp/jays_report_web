<?php

namespace App\Http\Controllers\Web;

use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use Inertia\Response;

/**
 * GA4 網站分析頁。
 * 目前只有畫面（前端用示意資料 features/…/mock.ts）。
 * TODO: GA4 Data API（屬性 ID 在 project_accounts，platform=ga4）→ 之後建 Services/Ga4/Ga4ReportService，把結果當 'report' prop 傳給頁面。
 */
class Ga4Controller extends ReportPageController
{
    public function show(ReportFilterRequest $request, Project $project): Response
    {
        return $this->page('ga4/index', $request, $project);
    }
}
