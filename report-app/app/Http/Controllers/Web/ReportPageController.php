<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReportFilterRequest;
use App\Models\Project;
use App\Services\Report\ReportHeaderService;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * 所有報表分頁 Controller 的共同父類別：檢查權限 + 帶上每頁共用的頂部資料（header）。
 * 子類別只要決定「頁面名稱」和「這頁自己的資料」：
 *
 *     return $this->page('meta/index', $request, $project, ['report' => $service->build(...)]);
 */
abstract class ReportPageController extends Controller
{
    public function __construct(protected readonly ReportHeaderService $header) {}

    protected function page(string $component, ReportFilterRequest $request, Project $project, array $props = []): Response
    {
        Gate::authorize('view', $project);

        return Inertia::render($component, [
            'header' => $this->header->build($project, $request->from(), $request->to()),
            ...$props,
        ]);
    }
}
