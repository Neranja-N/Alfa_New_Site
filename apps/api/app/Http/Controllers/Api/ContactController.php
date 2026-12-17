<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\ContactInquiryMail;
use App\Models\AuditLog;
use App\Models\ContactInquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class ContactController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        // Honeypot check against automated bots
        if (filled($request->input('website'))) {
            return response()->json([
                'message' => 'Thank you. Your inquiry has been received.',
                'reference_code' => 'INQ-'.now()->format('Y').'-0000',
            ], 201);
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:160'],
            'email' => ['required', 'email:rfc', 'max:180'],
            'phone' => ['nullable', 'string', 'max:60'],
            'company' => ['nullable', 'string', 'max:160'],
            'service_type' => ['nullable', 'string', 'max:100'],
            'subject' => ['required', 'string', 'min:3', 'max:220'],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
        ]);

        $recipient = (string) env('CONTACT_RECIPIENT_EMAIL', 'info@alfa.lk');
        $ref = 'INQ-'.now()->format('Y').'-'.strtoupper(Str::random(5));

        $inquiry = ContactInquiry::create([
            'reference_code' => $ref,
            'name' => strip_tags(trim($data['name'])),
            'email' => strtolower(trim($data['email'])),
            'phone' => isset($data['phone']) ? strip_tags(trim($data['phone'])) : null,
            'company' => isset($data['company']) ? strip_tags(trim($data['company'])) : null,
            'service_type' => strip_tags(trim($data['service_type'] ?? 'General Inquiry')) ?: 'General Inquiry',
            'subject' => strip_tags(trim($data['subject'])),
            'message' => strip_tags(trim($data['message'])),
            'status' => 'new',
            'emailed_to' => $recipient,
            'mail_sent' => false,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
        ]);

        $mailSent = false;
        try {
            Mail::to($recipient)->send(new ContactInquiryMail($inquiry));
            $mailSent = true;
            $inquiry->update(['mail_sent' => true]);
        } catch (\Throwable $e) {
            Log::warning('Contact inquiry email dispatch failed', [
                'reference_code' => $ref,
                'recipient' => $recipient,
                'error' => $e->getMessage(),
            ]);
        }

        AuditLog::record(
            'contact.submitted',
            'contact_inquiry',
            $inquiry->id,
            null,
            [
                'reference_code' => $ref,
                'service_type' => $inquiry->service_type,
                'emailed_to' => $recipient,
                'mail_sent' => $mailSent,
            ],
            $request->user(),
            $request
        );

        return response()->json([
            'message' => "Your inquiry has been dispatched to {$recipient}. Our engineering team will reply shortly.",
            'reference_code' => $ref,
            'emailed_to' => $recipient,
            'mail_sent' => $mailSent,
            'inquiry' => [
                'id' => $inquiry->id,
                'reference_code' => $inquiry->reference_code,
                'service_type' => $inquiry->service_type,
                'created_at' => $inquiry->created_at,
            ],
        ], 201);
    }
}
