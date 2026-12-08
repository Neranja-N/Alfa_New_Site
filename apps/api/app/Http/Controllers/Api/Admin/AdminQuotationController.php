<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Mail\QuotationMail;
use App\Models\AuditLog;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Services\PdfGeneratorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class AdminQuotationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Quotation::with('items');
        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }
        if ($q = trim((string) $request->query('q', ''))) {
            $like = '%'.$q.'%';
            $query->where(fn ($s) => $s->where('quote_number', 'like', $like)->orWhere('customer_name', 'like', $like)->orWhere('company_name', 'like', $like));
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'customer_name' => ['required', 'string', 'max:180'],
            'customer_email' => ['required', 'email', 'max:180'],
            'customer_phone' => ['nullable', 'string', 'max:32'],
            'company_name' => ['nullable', 'string', 'max:180'],
            'discount_type' => ['nullable', 'in:none,staff_fixed,staff_percent'],
            'discount_value' => ['nullable', 'numeric', 'min:0'],
            'discount_reason' => ['nullable', 'string', 'max:255'],
            'shipping_amount' => ['nullable', 'numeric', 'min:0'],
            'valid_until' => ['nullable', 'date'],
            'terms_and_conditions' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['nullable', 'integer', 'exists:products,id'],
            'items.*.product_name' => ['nullable', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.unit_price' => ['nullable', 'numeric', 'min:0'],
        ]);

        $products = Product::whereIn('id', collect($data['items'])->pluck('product_id')->filter())->get()->keyBy('id');
        $subtotal = 0.0;
        $prepared = [];
        foreach ($data['items'] as $row) {
            $p = ! empty($row['product_id']) ? $products->get($row['product_id']) : null;
            $qty = (int) $row['quantity'];
            $unit = isset($row['unit_price']) && $row['unit_price'] !== null ? (float) $row['unit_price'] : ($p?->effective_price ?? 0.0);
            $line = round($unit * $qty, 2);
            $subtotal += $line;
            $prepared[] = [
                'product_id' => $p?->id,
                'product_name' => $p?->name ?? strip_tags((string) ($row['product_name'] ?? 'Item')),
                'sku' => $p?->sku,
                'quantity' => $qty,
                'unit_price' => $unit,
                'line_discount' => 0,
                'line_total' => $line,
            ];
        }

        $dType = $data['discount_type'] ?? 'none';
        $dVal = (float) ($data['discount_value'] ?? 0);
        $disc = $dType === 'staff_percent' ? round($subtotal * (min(100, $dVal) / 100), 2) : ($dType === 'staff_fixed' ? min($subtotal, $dVal) : 0);
        $ship = round((float) ($data['shipping_amount'] ?? 0), 2);
        $total = max(0, round($subtotal - $disc + $ship, 2));

        $quotation = DB::transaction(function () use ($data, $subtotal, $disc, $dType, $ship, $total, $prepared, $request) {
            $q = Quotation::create([
                'quote_number' => Quotation::nextQuoteNumber(),
                'customer_name' => strip_tags($data['customer_name']),
                'customer_email' => strtolower(trim($data['customer_email'])),
                'customer_phone' => $data['customer_phone'] ?? null,
                'company_name' => $data['company_name'] ?? null,
                'status' => 'approved',
                'currency' => 'LKR',
                'subtotal' => $subtotal,
                'discount_amount' => $disc,
                'discount_type' => $disc > 0 ? $dType : 'none',
                'discount_reason' => $disc > 0 ? ($data['discount_reason'] ?? 'Sales quotation discount') : null,
                'shipping_amount' => $ship,
                'tax_amount' => 0,
                'total_amount' => $total,
                'valid_until' => $data['valid_until'] ?? now()->addDays(14)->toDateString(),
                'terms_and_conditions' => $data['terms_and_conditions'] ?? null,
                'created_by' => $request->user()->id,
                'approved_by' => $request->user()->id,
            ]);
            foreach ($prepared as $item) {
                QuotationItem::create(array_merge($item, ['quotation_id' => $q->id]));
            }

            return $q->load('items');
        });

        AuditLog::record('quotation.created_by_staff', 'quotation', $quotation->id, null, ['quote_number' => $quotation->quote_number, 'total' => $quotation->total_amount], $request->user(), $request);

        return response()->json(['quotation' => $quotation], 201);
    }

    public function update(int $id, Request $request): JsonResponse
    {
        $quotation = Quotation::with('items')->findOrFail($id);
        $data = $request->validate([
            'status' => ['sometimes', 'in:draft,requested,sent,approved,converted,expired,rejected'],
            'discount_type' => ['sometimes', 'in:none,staff_fixed,staff_percent'],
            'discount_value' => ['sometimes', 'numeric', 'min:0'],
            'discount_reason' => ['nullable', 'string', 'max:255'],
            'shipping_amount' => ['sometimes', 'numeric', 'min:0'],
            'valid_until' => ['nullable', 'date'],
            'terms_and_conditions' => ['nullable', 'string'],
        ]);

        if (isset($data['discount_type'])) {
            $val = (float) ($data['discount_value'] ?? 0);
            $disc = $data['discount_type'] === 'staff_percent'
                ? round((float) $quotation->subtotal * (min(100, $val) / 100), 2)
                : ($data['discount_type'] === 'staff_fixed' ? min((float) $quotation->subtotal, $val) : 0);
            $quotation->discount_type = $data['discount_type'];
            $quotation->discount_amount = $disc;
            $quotation->discount_reason = $data['discount_reason'] ?? $quotation->discount_reason;
        }
        if (isset($data['shipping_amount'])) {
            $quotation->shipping_amount = (float) $data['shipping_amount'];
        }
        if (isset($data['status'])) {
            $quotation->status = $data['status'];
        }
        if (isset($data['valid_until'])) {
            $quotation->valid_until = $data['valid_until'];
        }
        if (array_key_exists('terms_and_conditions', $data)) {
            $quotation->terms_and_conditions = $data['terms_and_conditions'];
        }

        $quotation->total_amount = max(0, round((float) $quotation->subtotal - (float) $quotation->discount_amount + (float) $quotation->shipping_amount + (float) $quotation->tax_amount, 2));
        $quotation->save();

        AuditLog::record('quotation.updated', 'quotation', $quotation->id, null, $quotation->only(['status', 'discount_amount', 'total_amount']), $request->user(), $request);

        return response()->json(['quotation' => $quotation->fresh()->load('items')]);
    }

    public function pdf(int $id, Request $request, PdfGeneratorService $pdf): Response
    {
        $quotation = Quotation::with('items')->findOrFail($id);
        $res = $pdf->generateQuotation($quotation);
        $disp = $request->boolean('download') ? 'attachment' : 'inline';

        return response($res['binary'], 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "{$disp}; filename=\"{$res['filename']}\"",
        ]);
    }

    public function email(int $id, Request $request, PdfGeneratorService $pdf): JsonResponse
    {
        $quotation = Quotation::with('items')->findOrFail($id);
        $to = $request->input('email') ?: $quotation->customer_email;
        $res = $pdf->generateQuotation($quotation);

        Mail::to($to)->send(new QuotationMail($quotation, $res['binary'], $res['filename']));
        $quotation->update(['status' => 'sent', 'sent_at' => now()]);

        AuditLog::record('quotation.emailed', 'quotation', $quotation->id, null, ['recipient' => $to], $request->user(), $request);

        return response()->json(['message' => "Quotation {$quotation->quote_number} emailed to {$to}."]);
    }

    public function convertToOrder(int $id, Request $request): JsonResponse
    {
        $quotation = Quotation::with('items')->findOrFail($id);
        if ($quotation->converted_order_id) {
            return response()->json(['message' => 'Quotation has already been converted to an order.'], 422);
        }

        $order = DB::transaction(function () use ($quotation, $request) {
            $order = Order::create([
                'order_number' => Order::nextOrderNumber(),
                'invoice_number' => Order::nextInvoiceNumber(),
                'user_id' => $quotation->user_id,
                'source' => 'quotation',
                'status' => 'processing',
                'payment_status' => 'unpaid',
                'payment_method' => 'bank_transfer',
                'payment_method_title' => 'Direct Bank Transfer (From Quotation)',
                'currency' => 'LKR',
                'subtotal' => $quotation->subtotal,
                'discount_amount' => $quotation->discount_amount,
                'discount_type' => $quotation->discount_type,
                'discount_reason' => $quotation->discount_reason,
                'discount_applied_by' => $quotation->discount_amount > 0 ? $request->user()->id : null,
                'shipping_amount' => $quotation->shipping_amount,
                'tax_amount' => $quotation->tax_amount,
                'total_amount' => $quotation->total_amount,
                'customer_name' => $quotation->customer_name,
                'customer_email' => $quotation->customer_email,
                'customer_phone' => $quotation->customer_phone,
                'billing_address' => ['company' => $quotation->company_name],
                'admin_notes' => "Converted from Quotation {$quotation->quote_number}",
                'created_by' => $request->user()->id,
                'ordered_at' => now(),
            ]);

            foreach ($quotation->items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'product_name' => $item->product_name,
                    'sku' => $item->sku,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'line_discount' => $item->line_discount,
                    'line_total' => $item->line_total,
                ]);
            }

            $quotation->update(['status' => 'converted', 'converted_order_id' => $order->id]);

            return $order->load('items');
        });

        AuditLog::record('quotation.converted_to_order', 'quotation', $quotation->id, null, ['order_number' => $order->order_number], $request->user(), $request);

        return response()->json(['order' => $order, 'message' => "Converted to order {$order->order_number}."], 201);
    }
}
