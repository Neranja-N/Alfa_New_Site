<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\PartnerReview;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class PartnerReviewController extends Controller
{
    /**
     * Public endpoint: GET /api/v1/partner-reviews
     */
    public function publicIndex(): JsonResponse
    {
        if (! Schema::hasTable('partner_reviews')) {
            return response()->json(['reviews' => []]);
        }

        $reviews = PartnerReview::query()
            ->where('is_visible', true)
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->get();

        return response()->json(['reviews' => $reviews]);
    }

    /**
     * Admin list: GET /api/v1/admin/partner-reviews
     */
    public function adminIndex(): JsonResponse
    {
        $reviews = Schema::hasTable('partner_reviews')
            ? PartnerReview::query()->orderBy('sort_order')->orderByDesc('id')->get()
            : collect();

        return response()->json(['reviews' => $reviews]);
    }

    /**
     * Admin create: POST /api/v1/admin/partner-reviews
     */
    public function store(Request $request): JsonResponse
    {
        $data = $this->validatePayload($request);
        $review = PartnerReview::create($data);

        AuditLog::record(
            'partner_review.created',
            'partner_review',
            $review->id,
            null,
            ['author' => $review->author_name, 'company' => $review->company_name],
            $request->user(),
            $request
        );

        return response()->json(['review' => $review], 201);
    }

    /**
     * Admin update: PUT /api/v1/admin/partner-reviews/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $review = PartnerReview::findOrFail($id);
        $data = $this->validatePayload($request);
        $review->update($data);

        AuditLog::record(
            'partner_review.updated',
            'partner_review',
            $review->id,
            null,
            ['author' => $review->author_name, 'company' => $review->company_name],
            $request->user(),
            $request
        );

        return response()->json(['review' => $review]);
    }

    /**
     * Admin toggle visibility: PATCH /api/v1/admin/partner-reviews/{id}/visibility
     */
    public function toggleVisibility(Request $request, int $id): JsonResponse
    {
        $review = PartnerReview::findOrFail($id);
        $review->update(['is_visible' => ! $review->is_visible]);

        AuditLog::record(
            'partner_review.visibility_toggled',
            'partner_review',
            $review->id,
            null,
            ['author' => $review->author_name, 'is_visible' => $review->is_visible],
            $request->user(),
            $request
        );

        return response()->json(['review' => $review]);
    }

    /**
     * Admin delete: DELETE /api/v1/admin/partner-reviews/{id}
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $review = PartnerReview::findOrFail($id);
        $summary = ['author' => $review->author_name, 'company' => $review->company_name];
        $review->delete();

        AuditLog::record('partner_review.deleted', 'partner_review', $id, $summary, null, $request->user(), $request);

        return response()->json(['message' => 'Partner review deleted.']);
    }

    /**
     * Admin upload partner/vendor logo or avatar: POST /api/v1/admin/partner-reviews/upload-logo
     */
    public function uploadLogo(Request $request): JsonResponse
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,jpg,png,webp|max:2048',
        ]);

        $file = $request->file('image');
        $dir = public_path('media/partners');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $filename = 'partner-' . now()->format('Ymd-His') . '-' . Str::random(6) . '.' . strtolower($file->getClientOriginalExtension());
        $file->move($dir, $filename);

        return response()->json(['url' => '/media/partners/' . $filename]);
    }

    private function validatePayload(Request $request): array
    {
        $data = $request->validate([
            'author_name' => 'required|string|max:160',
            'role_title' => 'nullable|string|max:160',
            'company_name' => 'required|string|max:190',
            'company_logo' => 'nullable|string|max:500',
            'rating' => 'nullable|integer|min:1|max:5',
            'project_tag' => 'nullable|string|max:120',
            'quote' => 'required|string|min:5|max:4000',
            'is_visible' => 'nullable|boolean',
            'sort_order' => 'nullable|integer|min:0|max:9999',
        ]);

        return [
            'author_name' => trim(strip_tags($data['author_name'])),
            'role_title' => ! empty($data['role_title']) ? trim(strip_tags($data['role_title'])) : null,
            'company_name' => trim(strip_tags($data['company_name'])),
            'company_logo' => ! empty($data['company_logo']) ? trim($data['company_logo']) : null,
            'rating' => isset($data['rating']) ? max(1, min(5, (int) $data['rating'])) : 5,
            'project_tag' => ! empty($data['project_tag']) ? trim(strip_tags($data['project_tag'])) : null,
            'quote' => trim(strip_tags($data['quote'])),
            'is_visible' => array_key_exists('is_visible', $data) ? (bool) $data['is_visible'] : true,
            'sort_order' => isset($data['sort_order']) ? (int) $data['sort_order'] : 0,
        ];
    }
}
