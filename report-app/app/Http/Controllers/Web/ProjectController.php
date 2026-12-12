<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Repositories\ProjectRepository;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** 案子列表（登入後首頁） */
class ProjectController extends Controller
{
    public function index(Request $request, ProjectRepository $projects): Response
    {
        return Inertia::render('projects/index', [
            'projects' => $projects->accessibleBy($request->user())->map->only(['id', 'name']),
        ]);
    }
}
