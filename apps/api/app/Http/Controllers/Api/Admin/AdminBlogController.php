<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\BlogPost;
use App\Services\HtmlSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminBlogController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(BlogPost::with('author:id,name')->latest()->paginate(20));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:blog_posts,slug'],
            'excerpt' => ['nullable', 'string'],
            'content' => ['required', 'string'],
            'featured_image' => ['nullable', 'string', 'max:500'],
            'category' => ['nullable', 'string', 'max:80'],
            'tags' => ['nullable', 'array'],
            'status' => ['required', 'in:draft,published'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:360'],
        ]);

        $clean = HtmlSanitizer::clean($data['content']);
        $slug = Str::slug($data['slug'] ?? $data['title']);
        if (BlogPost::where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $post = BlogPost::create([
            'author_id' => $request->user()->id,
            'title' => strip_tags($data['title']),
            'slug' => $slug,
            'excerpt' => strip_tags($data['excerpt'] ?? Str::limit(strip_tags($clean), 220)),
            'content' => $clean,
            'featured_image' => $data['featured_image'] ?? null,
            'category' => $data['category'] ?? 'Power Engineering',
            'tags' => $data['tags'] ?? [],
            'status' => $data['status'],
            'published_at' => $data['status'] === 'published' ? now() : null,
            'reading_time_min' => max(2, (int) ceil(str_word_count(strip_tags($clean)) / 200)),
            'seo_title' => $data['seo_title'] ?? (Str::limit($data['title'], 58, '').' | Alfa Energy Blog'),
            'seo_description' => $data['seo_description'] ?? Str::limit(strip_tags($clean), 155),
        ]);

        AuditLog::record('blog.created', 'blog_post', $post->id, null, ['title' => $post->title], $request->user(), $request);

        return response()->json(['post' => $post], 201);
    }

    public function update(int $id, Request $request): JsonResponse
    {
        $post = BlogPost::findOrFail($id);
        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'excerpt' => ['nullable', 'string'],
            'content' => ['sometimes', 'string'],
            'featured_image' => ['nullable', 'string', 'max:500'],
            'category' => ['nullable', 'string', 'max:80'],
            'tags' => ['nullable', 'array'],
            'status' => ['sometimes', 'in:draft,published'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:360'],
        ]);

        if (isset($data['content'])) {
            $data['content'] = HtmlSanitizer::clean($data['content']);
            $data['reading_time_min'] = max(2, (int) ceil(str_word_count(strip_tags($data['content'])) / 200));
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
}
