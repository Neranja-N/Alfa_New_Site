<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BlogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = BlogPost::with('author:id,name')
            ->where('status', 'published');

        if ($cat = $request->query('category')) {
            $query->where('category', $cat);
        }

        if ($q = trim((string) $request->query('q', ''))) {
            $like = '%'.$q.'%';
            $query->where(fn ($sub) => $sub->where('title', 'like', $like)->orWhere('excerpt', 'like', $like));
        }

        $posts = $query->orderByDesc('published_at')->paginate(9);
        $categories = BlogPost::where('status', 'published')
            ->selectRaw('category, COUNT(*) as count')
            ->groupBy('category')
            ->get();

        return response()->json([
            'data' => $posts->items(),
            'meta' => [
                'current_page' => $posts->currentPage(),
                'last_page' => $posts->lastPage(),
                'total' => $posts->total(),
            ],
            'categories' => $categories,
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $post = BlogPost::with('author:id,name')
            ->where('status', 'published')
            ->where('slug', $slug)
            ->firstOrFail();

        $post->increment('views_count');

        $related = BlogPost::where('status', 'published')
            ->where('id', '!=', $post->id)
            ->orderByDesc('published_at')
            ->limit(3)
            ->get(['id', 'title', 'slug', 'excerpt', 'featured_image', 'category', 'published_at', 'reading_time_min']);

        return response()->json([
            'post' => $post,
            'related' => $related,
        ]);
    }
}
