<?php

namespace App\Http\Controllers\Web;

use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use Inertia\Response;

/**
 * YouTube 分析頁。
 * 目前只有畫面（前端用示意資料 features/…/mock.ts）。
 * TODO: Google Ads VIDEO 活動（觀看、VTR、CPV）→ Services/Youtube/YoutubeReportService，把結果當 'report' prop 傳給頁面。
 */
class YoutubeController extends ReportPageController
{
    public function show(ReportFilterRequest $request, Project $project): Response
    {
        return $this->page('youtube/index', $request, $project);
    }
}
