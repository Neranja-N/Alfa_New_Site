<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Project::published()
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->orderByDesc('completed_date')
            ->orderByDesc('id');

        if ($category = trim((string) $request->query('category', ''))) {
            if (strtolower($category) !== 'all') {
                $query->where('category', $category);
            }
        }

        if ($q = trim((string) $request->query('q', ''))) {
            $like = '%'.$q.'%';
            $query->where(function ($sub) use ($like) {
                $sub->where('title', 'like', $like)
                    ->orWhere('client_name', 'like', $like)
                    ->orWhere('location', 'like', $like)
                    ->orWhere('capacity', 'like', $like)
                    ->orWhere('summary', 'like', $like);
            });
        }

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        $projects = $query->get();

        $categories = Project::published()
            ->selectRaw('category, COUNT(*) as count')
            ->groupBy('category')
            ->orderByDesc('count')
            ->get();

        return response()->json([
            'projects' => $projects,
            'categories' => $categories,
            'total' => Project::published()->count(),
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $project = Project::published()->where('slug', $slug)->firstOrFail();
        $project->increment('views_count');

        $related = Project::published()
            ->where('id', '!=', $project->id)
            ->orderByRaw('CASE WHEN category = ? THEN 0 ELSE 1 END', [$project->category])
            ->orderByDesc('is_featured')
            ->orderByDesc('id')
            ->limit(3)
            ->get();

        return response()->json([
            'project' => $project->fresh(),
            'related' => $related,
        ]);
    }
}
