<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Project;
use App\Services\HtmlSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class AdminProjectController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Project::query()
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->orderByDesc('updated_at');

        if ($q = trim((string) $request->query('q', ''))) {
            $like = '%'.$q.'%';
            $query->where(function ($sub) use ($like) {
                $sub->where('title', 'like', $like)
                    ->orWhere('client_name', 'like', $like)
                    ->orWhere('location', 'like', $like)
                    ->orWhere('category', 'like', $like);
            });
        }

        if ($status = $request->query('status')) {
            if (in_array($status, ['draft', 'published'], true)) {
                $query->where('status', $status);
            }
        }

        if ($category = trim((string) $request->query('category', ''))) {
            if (strtolower($category) !== 'all') {
                $query->where('category', $category);
            }
        }

        $projects = $query->get();

        return response()->json([
            'data' => $projects,
            'stats' => [
                'total' => Project::count(),
                'published' => Project::where('status', 'published')->count(),
                'featured' => Project::where('is_featured', true)->count(),
                'categories' => Project::distinct('category')->count('category'),
            ],
        ]);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(['project' => Project::findOrFail($id)]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validateProject($request);

        $slug = Str::slug($data['slug'] ?? $data['title']);
        if (Project::where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $cleanDesc = HtmlSanitizer::clean($data['description'] ?? '');
        $summary = strip_tags(trim((string) ($data['summary'] ?? ''))) ?: Str::limit(strip_tags($cleanDesc), 220);

        $project = Project::create([
            'title' => strip_tags(trim($data['title'])),
            'slug' => $slug,
            'category' => strip_tags(trim($data['category'] ?? 'UPS Systems')),
            'client_name' => isset($data['client_name']) ? strip_tags(trim($data['client_name'])) : null,
            'location' => isset($data['location']) ? strip_tags(trim($data['location'])) : null,
            'capacity' => isset($data['capacity']) ? strip_tags(trim($data['capacity'])) : null,
            'completed_date' => isset($data['completed_date']) ? strip_tags(trim($data['completed_date'])) : null,
            'summary' => $summary,
            'description' => $cleanDesc,
            'highlights' => $this->cleanStringArray($data['highlights'] ?? []),
            'equipment_used' => $this->cleanStringArray($data['equipment_used'] ?? []),
            'metrics' => $this->cleanMetrics($data['metrics'] ?? []),
            'featured_image' => $data['featured_image'] ?? null,
            'gallery' => array_values(array_filter(array_map('trim', $data['gallery'] ?? []))),
            'is_featured' => (bool) ($data['is_featured'] ?? false),
            'status' => $data['status'] ?? 'published',
            'sort_order' => (int) ($data['sort_order'] ?? 0),
            'seo_title' => $data['seo_title'] ?? (Str::limit($data['title'], 56, '').' | Alfa Energy Projects'),
            'seo_description' => $data['seo_description'] ?? Str::limit($summary, 155),
        ]);

        AuditLog::record('project.created', 'project', $project->id, null, ['title' => $project->title, 'category' => $project->category], $request->user(), $request);

        return response()->json(['project' => $project], 201);
    }

    public function update(int $id, Request $request): JsonResponse
    {
        $project = Project::findOrFail($id);
        $old = $project->only(['title', 'category', 'status', 'is_featured']);
        $data = $this->validateProject($request, $project->id);

        if (isset($data['title'])) {
            $data['title'] = strip_tags(trim($data['title']));
        }
        if (isset($data['slug']) && trim($data['slug']) !== '') {
            $data['slug'] = Str::slug($data['slug']);
        } else {
            unset($data['slug']);
        }
        if (isset($data['summary'])) {
            $data['summary'] = strip_tags(trim($data['summary']));
        }
        if (isset($data['description'])) {
            $data['description'] = HtmlSanitizer::clean($data['description']);
        }
        if (array_key_exists('highlights', $data)) {
            $data['highlights'] = $this->cleanStringArray($data['highlights'] ?? []);
        }
        if (array_key_exists('equipment_used', $data)) {
            $data['equipment_used'] = $this->cleanStringArray($data['equipment_used'] ?? []);
        }
        if (array_key_exists('metrics', $data)) {
            $data['metrics'] = $this->cleanMetrics($data['metrics'] ?? []);
        }
        if (array_key_exists('gallery', $data)) {
            $data['gallery'] = array_values(array_filter(array_map('trim', $data['gallery'] ?? [])));
        }

        $project->update($data);

        AuditLog::record('project.updated', 'project', $project->id, $old, $project->only(array_keys($old)), $request->user(), $request);

        return response()->json(['project' => $project->fresh()]);
    }

    public function destroy(int $id, Request $request): JsonResponse
    {
        $project = Project::findOrFail($id);
        $project->delete();

        AuditLog::record('project.deleted', 'project', $project->id, ['title' => $project->title], null, $request->user(), $request);

        return response()->json(['message' => 'Project deleted.']);
    }

    public function uploadImage(Request $request): JsonResponse
    {
        $request->validate(['image' => ['required', 'file', 'max:8192', 'mimes:jpg,jpeg,png,webp']]);
        $file = $request->file('image');
        $mime = $file->getMimeType();
        if (! in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            return response()->json(['message' => 'Invalid image signature.'], 422);
        }

        $ext = match ($mime) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
        };

        $subDir = now()->format('Y/m');
        $dir = public_path('media/projects/'.$subDir);
        File::ensureDirectoryExists($dir);
        $filename = Str::random(16).'.'.$ext;
        $file->move($dir, $filename);

        return response()->json(['url' => '/media/projects/'.$subDir.'/'.$filename], 201);
    }

    private function validateProject(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:projects,slug'.($ignoreId ? ','.$ignoreId : '')],
            'category' => ['nullable', 'string', 'max:80'],
            'client_name' => ['nullable', 'string', 'max:160'],
            'location' => ['nullable', 'string', 'max:160'],
            'capacity' => ['nullable', 'string', 'max:120'],
            'completed_date' => ['nullable', 'string', 'max:40'],
            'summary' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'highlights' => ['nullable', 'array'],
            'highlights.*' => ['string', 'max:300'],
            'equipment_used' => ['nullable', 'array'],
            'equipment_used.*' => ['string', 'max:160'],
            'metrics' => ['nullable', 'array'],
            'metrics.*.label' => ['required_with:metrics', 'string', 'max:80'],
            'metrics.*.value' => ['required_with:metrics', 'string', 'max:120'],
            'featured_image' => ['nullable', 'string', 'max:500'],
            'gallery' => ['nullable', 'array'],
            'gallery.*' => ['string', 'max:500'],
            'is_featured' => ['nullable', 'boolean'],
            'status' => ['nullable', 'in:draft,published'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:360'],
        ]);
    }

    private function cleanStringArray(array $items): array
    {
        return array_values(array_filter(array_map(fn ($v) => strip_tags(trim((string) $v)), $items)));
    }

    private function cleanMetrics(array $metrics): array
    {
        $clean = [];
        foreach ($metrics as $m) {
            if (! is_array($m)) {
                continue;
            }
            $label = strip_tags(trim((string) ($m['label'] ?? '')));
            $value = strip_tags(trim((string) ($m['value'] ?? '')));
            if ($label !== '' && $value !== '') {
                $clean[] = ['label' => $label, 'value' => $value];
            }
        }

        return $clean;
    }
}
