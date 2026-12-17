<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\BlogPost;
use App\Services\HtmlSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class AdminBlogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = BlogPost::with('author:id,name')->latest();

        if ($q = trim((string) $request->query('q', ''))) {
            $like = '%'.$q.'%';
            $query->where(function ($sub) use ($like) {
                $sub->where('title', 'like', $like)
                    ->orWhere('category', 'like', $like)
                    ->orWhere('excerpt', 'like', $like);
            });
        }

        if ($status = $request->query('status')) {
            if (in_array($status, ['draft', 'published'], true)) {
                $query->where('status', $status);
            }
        }

        $paginated = $query->paginate(30);

        return response()->json([
            'data' => $paginated->items(),
            'stats' => [
                'total' => BlogPost::count(),
                'published' => BlogPost::where('status', 'published')->count(),
                'draft' => BlogPost::where('status', 'draft')->count(),
                'views' => (int) BlogPost::sum('views_count'),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:blog_posts,slug'],
            'excerpt' => ['nullable', 'string'],
            'content' => ['required', 'string'],
            'featured_image' => ['nullable', 'string', 'max:500'],
            'gallery' => ['nullable', 'array'],
            'gallery.*' => ['string', 'max:500'],
            'category' => ['nullable', 'string', 'max:80'],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['string', 'max:80'],
            'status' => ['required', 'in:draft,published'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:360'],
        ]);

        $clean = HtmlSanitizer::clean($data['content']);
        $slug = Str::slug(($data['slug'] ?? '') ?: $data['title']);
        if (BlogPost::where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $excerpt = trim(strip_tags((string) ($data['excerpt'] ?? '')));
        if ($excerpt === '') {
            $excerpt = Str::limit(trim(preg_replace('/\s+/', ' ', strip_tags($clean))), 220);
        }

        $post = BlogPost::create([
            'author_id' => $request->user()->id,
            'title' => strip_tags(trim($data['title'])),
            'slug' => $slug,
            'excerpt' => $excerpt,
            'content' => $clean,
            'featured_image' => ($data['featured_image'] ?? null) ?: null,
            'gallery' => array_values(array_filter(array_map('trim', $data['gallery'] ?? []))),
            'category' => strip_tags(trim((string) ($data['category'] ?? 'Power Engineering'))) ?: 'Power Engineering',
            'tags' => array_values(array_filter(array_map(fn ($t) => strip_tags(trim((string) $t)), $data['tags'] ?? []))),
            'status' => $data['status'],
            'published_at' => $data['status'] === 'published' ? now() : null,
            'reading_time_min' => max(2, (int) ceil(str_word_count(strip_tags($clean)) / 200)),
            'seo_title' => ($data['seo_title'] ?? '') ?: (Str::limit($data['title'], 58, '').' | Alfa Energy Blog'),
            'seo_description' => ($data['seo_description'] ?? '') ?: Str::limit(strip_tags($clean), 155),
        ]);

        AuditLog::record('blog.created', 'blog_post', $post->id, null, ['title' => $post->title], $request->user(), $request);

        return response()->json(['post' => $post], 201);
    }

    public function update(int $id, Request $request): JsonResponse
    {
        $post = BlogPost::findOrFail($id);
        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:blog_posts,slug,'.$post->id],
            'excerpt' => ['nullable', 'string'],
            'content' => ['sometimes', 'string'],
            'featured_image' => ['nullable', 'string', 'max:500'],
            'gallery' => ['nullable', 'array'],
            'gallery.*' => ['string', 'max:500'],
            'category' => ['nullable', 'string', 'max:80'],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['string', 'max:80'],
            'status' => ['sometimes', 'in:draft,published'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:360'],
        ]);

        if (isset($data['title'])) {
            $data['title'] = strip_tags(trim($data['title']));
        }
        if (isset($data['slug']) && trim($data['slug']) !== '') {
            $data['slug'] = Str::slug($data['slug']);
        } else {
            unset($data['slug']);
        }
        if (isset($data['content'])) {
            $data['content'] = HtmlSanitizer::clean($data['content']);
            $data['reading_time_min'] = max(2, (int) ceil(str_word_count(strip_tags($data['content'])) / 200));
        }
        if (array_key_exists('gallery', $data)) {
            $data['gallery'] = array_values(array_filter(array_map('trim', $data['gallery'] ?? [])));
        }
        if (array_key_exists('tags', $data)) {
            $data['tags'] = array_values(array_filter(array_map(fn ($t) => strip_tags(trim((string) $t)), $data['tags'] ?? [])));
        }
        if (($data['status'] ?? null) === 'published' && ! $post->published_at) {
            $data['published_at'] = now();
        }

        $post->update($data);
        AuditLog::record('blog.updated', 'blog_post', $post->id, null, ['title' => $post->title], $request->user(), $request);

        return response()->json(['post' => $post->fresh()]);
    }

    public function destroy(int $id, Request $request): JsonResponse
    {
        $post = BlogPost::findOrFail($id);
        $post->delete();
        AuditLog::record('blog.deleted', 'blog_post', $post->id, ['title' => $post->title], null, $request->user(), $request);

        return response()->json(['message' => 'Blog post deleted.']);
    }

    public function uploadImage(Request $request): JsonResponse
    {
        $request->validate(['image' => ['required', 'file', 'max:8192', 'mimes:jpg,jpeg,png,webp,gif']]);
        $file = $request->file('image');
        $mime = $file->getMimeType();
        if (! in_array($mime, ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], true)) {
            return response()->json(['message' => 'Invalid image format. Use JPG, PNG, WebP, or GIF.'], 422);
        }

        $ext = match ($mime) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            'image/gif' => 'gif',
        };

        $subDir = now()->format('Y/m');
        $dir = public_path('media/blog/'.$subDir);
        File::ensureDirectoryExists($dir);
        $filename = Str::random(16).'.'.$ext;
        $file->move($dir, $filename);

        return response()->json(['url' => '/media/blog/'.$subDir.'/'.$filename], 201);
    }
}
