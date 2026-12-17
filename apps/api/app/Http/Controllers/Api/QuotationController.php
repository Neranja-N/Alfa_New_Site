<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Product;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Services\PdfGeneratorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;

class QuotationController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'customer_name' => ['required', 'string', 'min:2', 'max:180'],
            'customer_email' => ['required', 'email', 'max:180'],
            'customer_phone' => ['nullable', 'string', 'max:32'],
            'company_name' => ['nullable', 'string', 'max:180'],
            'customer_notes' => ['nullable', 'string', 'max:1500'],
            'items' => ['required', 'array', 'min:1', 'max:40'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:500'],
        ]);

        $products = Product::whereIn('id', collect($data['items'])->pluck('product_id'))
            ->where('is_active', true)
            ->get()
            ->keyBy('id');

        $subtotal = 0.0;
        $prepared = [];
        foreach ($data['items'] as $row) {
            $p = $products->get($row['product_id']);
            if (! $p) {
                continue;
            }
            $qty = (int) $row['quantity'];
            $unit = $p->effective_price;
            $line = round($unit * $qty, 2);
            $subtotal += $line;

            $prepared[] = [
                'product_id' => $p->id,
                'product_name' => $p->name,
                'sku' => $p->sku,
                'description' => $p->warranty ? "Warranty: {$p->warranty}" : null,
                'quantity' => $qty,
                'unit_price' => $unit,
                'line_discount' => 0,
                'line_total' => $line,
            ];
        }

        $user = $request->user('sanctum');

        $quotation = DB::transaction(function () use ($data, $user, $subtotal, $prepared) {
            $q = Quotation::create([
                'quote_number' => Quotation::nextQuoteNumber(),
                'user_id' => $user?->id,
                'customer_name' => strip_tags($data['customer_name']),
                'customer_email' => strtolower(trim($data['customer_email'])),
                'customer_phone' => isset($data['customer_phone']) ? strip_tags($data['customer_phone']) : null,
                'company_name' => isset($data['company_name']) ? strip_tags($data['company_name']) : null,
                'status' => 'requested',
                'currency' => 'LKR',
                'subtotal' => round($subtotal, 2),
                'discount_amount' => 0,
                'discount_type' => 'none',
                'shipping_amount' => 0,
                'tax_amount' => 0,
                'total_amount' => round($subtotal, 2),
                'valid_until' => now()->addDays(14)->toDateString(),
                'customer_notes' => isset($data['customer_notes']) ? strip_tags($data['customer_notes']) : null,
            ]);

            foreach ($prepared as $item) {
                QuotationItem::create(array_merge($item, ['quotation_id' => $q->id]));
            }

            return $q->load('items');
        });

        $signedViewUrl = URL::temporarySignedRoute(
            'api.quotations.pdf',
            now()->addDays(7),
            ['quoteNumber' => $quotation->quote_number]
        );
        $signedDownloadUrl = URL::temporarySignedRoute(
            'api.quotations.pdf',
            now()->addDays(7),
            ['quoteNumber' => $quotation->quote_number, 'download' => 1]
        );

        AuditLog::record('quotation.requested', 'quotation', $quotation->id, null, [
            'quote_number' => $quotation->quote_number,
            'total_amount' => $quotation->total_amount,
        ], $user, $request);

        return response()->json([
            'quotation' => $quotation,
            'pdf_download_url' => $signedDownloadUrl,
            'pdf_view_url' => $signedViewUrl,
            'message' => 'Official quotation generated successfully.',
        ], 201);
    }

    public function pdf(string $quoteNumber, Request $request, PdfGeneratorService $pdf): Response|JsonResponse
    {
        $quotation = Quotation::with('items')->where('quote_number', $quoteNumber)->firstOrFail();

        $user = $request->user('sanctum');
        $authorized = $request->hasValidSignatureWhileIgnoring(['download'])
            || $quotation->user_id === null
            || ($user && ($user->isStaff() || $quotation->user_id === $user->id || strtolower($quotation->customer_email) === strtolower($user->email)));

        if (! $authorized) {
            return response()->json(['message' => 'Forbidden. Signed URL or authentication required.'], 403);
        }

        $res = $pdf->generateQuotation($quotation);
        $disp = $request->boolean('download') ? 'attachment' : 'inline';

        return response($res['binary'], 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "{$disp}; filename=\"{$res['filename']}\"",
            'Cache-Control' => 'private, max-age=300',
        ]);
    }
}
