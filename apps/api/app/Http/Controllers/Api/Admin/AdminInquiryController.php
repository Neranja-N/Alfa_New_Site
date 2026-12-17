<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\ContactInquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminInquiryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = ContactInquiry::query()->latest();

        if ($status = $request->query('status')) {
            if (in_array($status, ['new', 'in_progress', 'replied', 'archived'], true)) {
                $query->where('status', $status);
            }
        }

        if ($q = trim((string) $request->query('q', ''))) {
            $like = '%'.$q.'%';
            $query->where(function ($sub) use ($like) {
                $sub->where('name', 'like', $like)
                    ->orWhere('email', 'like', $like)
                    ->orWhere('subject', 'like', $like)
                    ->orWhere('reference_code', 'like', $like)
                    ->orWhere('company', 'like', $like);
            });
        }

        return response()->json([
            'data' => $query->limit(100)->get(),
            'counts' => [
                'total' => ContactInquiry::count(),
                'new' => ContactInquiry::where('status', 'new')->count(),
                'in_progress' => ContactInquiry::where('status', 'in_progress')->count(),
                'replied' => ContactInquiry::where('status', 'replied')->count(),
            ],
        ]);
    }

    public function update(int $id, Request $request): JsonResponse
    {
        $inquiry = ContactInquiry::findOrFail($id);
        $data = $request->validate([
            'status' => ['sometimes', 'in:new,in_progress,replied,archived'],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $old = $inquiry->only(['status', 'admin_notes']);
        $inquiry->update($data);

        AuditLog::record('contact.updated', 'contact_inquiry', $inquiry->id, $old, $inquiry->only(['status', 'admin_notes']), $request->user(), $request);

        return response()->json(['inquiry' => $inquiry->fresh()]);
    }

    public function destroy(int $id, Request $request): JsonResponse
    {
        $inquiry = ContactInquiry::findOrFail($id);
        $inquiry->delete();

        AuditLog::record('contact.deleted', 'contact_inquiry', $inquiry->id, ['reference_code' => $inquiry->reference_code], null, $request->user(), $request);

        return response()->json(['message' => 'Inquiry deleted.']);
    }
}
