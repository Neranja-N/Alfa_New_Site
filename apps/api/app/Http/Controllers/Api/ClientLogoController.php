<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\ClientLogo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class ClientLogoController extends Controller
{
    /**
     * Public endpoint: GET /api/v1/client-logos
     */
    public function publicIndex(): JsonResponse
    {
        if (! Schema::hasTable('client_logos')) {
            return response()->json(['logos' => []]);
        }

        $logos = ClientLogo::query()
            ->where('is_visible', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json(['logos' => $logos]);
    }

    /**
     * Admin list: GET /api/v1/admin/client-logos
     */
    public function adminIndex(): JsonResponse
    {
        $logos = Schema::hasTable('client_logos')
            ? ClientLogo::query()->orderBy('sort_order')->orderBy('id')->get()
            : collect();

        return response()->json(['logos' => $logos]);
    }

    /**
     * Admin create: POST /api/v1/admin/client-logos
     */
    public function store(Request $request): JsonResponse
    {
        $data = $this->validatePayload($request);
        $logo = ClientLogo::create($data);

        AuditLog::record(
            'client_logo.created',
            'client_logo',
            $logo->id,
            null,
            ['name' => $logo->name],
            $request->user(),
            $request
        );

        return response()->json(['logo' => $logo], 201);
    }

    /**
     * Admin update: PUT /api/v1/admin/client-logos/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $logo = ClientLogo::findOrFail($id);
        $data = $this->validatePayload($request);
        $logo->update($data);

        AuditLog::record(
            'client_logo.updated',
            'client_logo',
            $logo->id,
            null,
            ['name' => $logo->name],
            $request->user(),
            $request
        );

        return response()->json(['logo' => $logo]);
    }

    /**
     * Admin toggle visibility: PATCH /api/v1/admin/client-logos/{id}/visibility
     */
    public function toggleVisibility(Request $request, int $id): JsonResponse
    {
        $logo = ClientLogo::findOrFail($id);
        $logo->update(['is_visible' => ! $logo->is_visible]);

        AuditLog::record(
            'client_logo.visibility_toggled',
            'client_logo',
            $logo->id,
            null,
            ['name' => $logo->name, 'is_visible' => $logo->is_visible],
            $request->user(),
            $request
        );

        return response()->json(['logo' => $logo]);
    }

    /**
     * Admin delete: DELETE /api/v1/admin/client-logos/{id}
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $logo = ClientLogo::findOrFail($id);
        $name = $logo->name;
        $url = (string) $logo->logo_url;
        $logo->delete();

        // Remove uploaded file from public/media/clients if it was uploaded via Admin Pro
        if (str_starts_with($url, '/media/clients/')) {
            $safePath = public_path(ltrim($url, '/'));
            if (is_file($safePath)) {
                @unlink($safePath);
            }
        }

        AuditLog::record('client_logo.deleted', 'client_logo', $id, ['name' => $name], null, $request->user(), $request);

        return response()->json(['message' => 'Client logo removed.']);
    }

    /**
     * Admin upload client logo image: POST /api/v1/admin/client-logos/upload
     */
    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'image' => 'required|file|mimes:jpeg,jpg,png,webp,svg|max:2048',
        ]);

        $file = $request->file('image');
        $ext = strtolower($file->getClientOriginalExtension());

        // Basic SVG script sanitization guard
        if ($ext === 'svg') {
            $raw = file_get_contents($file->getRealPath()) ?: '';
            if (preg_match('/<script|on\w+\s*=|javascript:/i', $raw)) {
                return response()->json(['message' => 'Invalid SVG file: active scripts are not allowed.'], 422);
            }
        }

        $dir = public_path('media/clients');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $filename = 'client-' . now()->format('Ymd-His') . '-' . Str::random(6) . '.' . $ext;
        $file->move($dir, $filename);

        return response()->json(['url' => '/media/clients/' . $filename]);
    }

    private function validatePayload(Request $request): array
    {
        $data = $request->validate([
            'name' => 'required|string|max:160',
            'logo_url' => 'required|string|max:500',
            'is_visible' => 'nullable|boolean',
            'sort_order' => 'nullable|integer|min:0|max:9999',
        ]);

        return [
            'name' => trim(strip_tags($data['name'])),
            'logo_url' => trim($data['logo_url']),
            'is_visible' => array_key_exists('is_visible', $data) ? (bool) $data['is_visible'] : true,
            'sort_order' => isset($data['sort_order']) ? (int) $data['sort_order'] : 0,
        ];
    }
}
