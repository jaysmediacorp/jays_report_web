<?php

namespace App\Http\Controllers\Web;

use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use Inertia\Response;

/**
 * 優化建議與時事紀錄頁。
 * 目前只有畫面（前端用示意資料 features/…/mock.ts）。
 * TODO: 人工輸入的紀錄（資料庫）→ Services/OptimizationNote/OptimizationNoteService，把結果當 'report' prop 傳給頁面。
 */
class OptimizationNoteController extends ReportPageController
{
    public function show(ReportFilterRequest $request, Project $project): Response
    {
        return $this->page('notes/index', $request, $project);
    }
}
