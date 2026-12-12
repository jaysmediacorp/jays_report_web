<?php

namespace App\Http\Controllers\Web;

use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use Inertia\Response;

/**
 * META 名單頁。
 * 目前只有畫面（前端用示意資料 features/…/mock.ts）。
 * TODO: Meta Lead Ads（leads_retrieval，個資要加密 + 稽核紀錄）→ Services/MetaLead/MetaLeadService，把結果當 'report' prop 傳給頁面。
 */
class MetaLeadController extends ReportPageController
{
    public function show(ReportFilterRequest $request, Project $project): Response
    {
        return $this->page('meta-leads/index', $request, $project);
    }
}
