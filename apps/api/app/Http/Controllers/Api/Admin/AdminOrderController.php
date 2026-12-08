<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Mail\InvoiceMail;
use App\Models\AuditLog;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Services\PdfGeneratorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

class AdminOrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['items', 'creator:id,name', 'discountApplier:id,name']);

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }
        if ($source = $request->query('source')) {
            $query->where('source', $source);
        }
        if ($pay = $request->query('payment_status')) {
            $query->where('payment_status', $pay);
        }
        if ($q = trim((string) $request->query('q', ''))) {
            $like = '%'.$q.'%';
            $query->where(function ($sub) use ($like) {
                $sub->where('order_number', 'like', $like)
                    ->orWhere('invoice_number', 'like', $like)
                    ->orWhere('customer_name', 'like', $like)
                    ->orWhere('customer_email', 'like', $like)
                    ->orWhere('customer_phone', 'like', $like);
            });
        }

        return response()->json($query->orderByDesc('ordered_at')->paginate(20));
    }

    public function show(int $id): JsonResponse
    {
        $order = Order::with(['items', 'user:id,name,email', 'creator:id,name', 'discountApplier:id,name'])->findOrFail($id);

        return response()->json(['order' => $order]);
    }

    /**
     * Manual order creation for Pay in Person / Showroom / Phone sales
     * with role-gated Admin & Sales Team discount support (LKR fixed or %).
     */
    public function storeManual(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'customer_name' => ['required', 'string', 'min:2', 'max:180'],
            'customer_email' => ['nullable', 'email', 'max:180'],
            'customer_phone' => ['required', 'string', 'max:32'],
            'company' => ['nullable', 'string', 'max:160'],
            'billing_address' => ['nullable', 'array'],
            'payment_method' => ['required', 'in:pay_in_person,bank_transfer,onepay_demo,koko_demo'],
            'payment_status' => ['required', 'in:unpaid,pending_verification,paid'],
            'status' => ['required', 'in:pending,on_hold,processing,completed'],
            'shipping_amount' => ['nullable', 'numeric', 'min:0'],
            'discount_type' => ['nullable', 'in:none,staff_fixed,staff_percent'],
            'discount_value' => ['nullable', 'numeric', 'min:0'],
            'discount_reason' => ['nullable', 'string', 'max:255'],
            'admin_notes' => ['nullable', 'string', 'max:1500'],
            'send_invoice_email' => ['nullable', 'boolean'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.product_id' => ['nullable', 'integer', 'exists:products,id'],
            'items.*.product_name' => ['nullable', 'string', 'max:255'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:500'],
            'items.*.unit_price' => ['nullable', 'numeric', 'min:0'],
        ]);

        $discountType = $data['discount_type'] ?? 'none';
        $discountValue = (float) ($data['discount_value'] ?? 0);

        if ($discountType !== 'none' && $discountValue > 0 && ! $user->canApplyDiscount()) {
            return response()->json(['message' => 'Your role is not authorized to apply staff discounts.'], 403);
        }

        $productIds = collect($data['items'])->pluck('product_id')->filter()->unique();
        $products = Product::whereIn('id', $productIds)->get()->keyBy('id');

        $subtotal = 0.0;
        $prepared = [];
        foreach ($data['items'] as $row) {
            $prod = ! empty($row['product_id']) ? $products->get($row['product_id']) : null;
            $qty = (int) $row['quantity'];
            $unit = isset($row['unit_price']) && $row['unit_price'] !== null
                ? (float) $row['unit_price']
                : ($prod ? $prod->effective_price : 0.0);
            $line = round($unit * $qty, 2);
            $subtotal += $line;

            $prepared[] = [
                'product_id' => $prod?->id,
                'product_name' => $prod?->name ?? strip_tags((string) ($row['product_name'] ?? 'Custom Item')),
                'sku' => $prod?->sku,
                'image_url' => $prod?->primary_image,
                'quantity' => $qty,
                'unit_price' => $unit,
                'line_discount' => 0,
                'line_total' => $line,
            ];
        }

        $discountAmount = 0.0;
        if ($discountType === 'staff_fixed') {
            $discountAmount = min($subtotal, round($discountValue, 2));
        } elseif ($discountType === 'staff_percent') {
            $pct = min(100, max(0, $discountValue));
            $discountAmount = round($subtotal * ($pct / 100), 2);
        }

        $shipping = round((float) ($data['shipping_amount'] ?? 0), 2);
        $total = max(0, round($subtotal - $discountAmount + $shipping, 2));

        $methodTitles = [
            'pay_in_person' => 'Pay in Person (Showroom)',
            'bank_transfer' => 'Direct Bank Transfer',
            'onepay_demo' => 'Bank Card / Bank Account — OnePay (Demo)',
            'koko_demo' => 'Koko: Buy Now Pay Later (Demo)',
        ];

        $order = DB::transaction(function () use ($data, $user, $subtotal, $discountAmount, $discountType, $shipping, $total, $methodTitles, $prepared, $request) {
            $order = Order::create([
                'order_number' => Order::nextOrderNumber(),
                'invoice_number' => Order::nextInvoiceNumber(),
                'source' => 'manual_admin',
                'status' => $data['status'],
                'payment_status' => $data['payment_status'],
                'payment_method' => $data['payment_method'],
                'payment_method_title' => $methodTitles[$data['payment_method']],
                'currency' => 'LKR',
                'subtotal' => round($subtotal, 2),
                'discount_amount' => $discountAmount,
                'discount_type' => $discountAmount > 0 ? $discountType : 'none',
                'discount_reason' => $discountAmount > 0 ? ($data['discount_reason'] ?? 'Staff retail discount') : null,
                'discount_applied_by' => $discountAmount > 0 ? $user->id : null,
                'shipping_amount' => $shipping,
                'tax_amount' => 0,
                'total_amount' => $total,
                'customer_name' => strip_tags($data['customer_name']),
                'customer_email' => ! empty($data['customer_email']) ? strtolower(trim($data['customer_email'])) : null,
                'customer_phone' => strip_tags($data['customer_phone']),
                'billing_address' => array_merge($data['billing_address'] ?? [], ['company' => $data['company'] ?? null]),
                'shipping_address' => $data['billing_address'] ?? null,
                'admin_notes' => $data['admin_notes'] ?? null,
                'created_by' => $user->id,
                'paid_at' => $data['payment_status'] === 'paid' ? now() : null,
                'completed_at' => $data['status'] === 'completed' ? now() : null,
                'ordered_at' => now(),
                'ip_address' => $request->ip(),
            ]);

            foreach ($prepared as $item) {
                OrderItem::create(array_merge($item, ['order_id' => $order->id]));
                if ($item['product_id']) {
                    Product::where('id', $item['product_id'])->increment('total_sales', $item['quantity']);
                }
            }

            return $order->load('items');
        });

        AuditLog::record('order.manual_created', 'order', $order->id, null, [
            'order_number' => $order->order_number,
            'total_amount' => $order->total_amount,
            'discount_amount' => $order->discount_amount,
            'discount_reason' => $order->discount_reason,
        ], $user, $request);

        return response()->json(['order' => $order, 'message' => 'Manual order created successfully.'], 201);
    }

    public function updateStatus(int $id, Request $request): JsonResponse
    {
        $order = Order::findOrFail($id);
        $old = $order->only(['status', 'payment_status', 'discount_amount', 'total_amount']);

        $data = $request->validate([
            'status' => ['sometimes', 'in:pending,on_hold,processing,completed,cancelled,refunded'],
            'payment_status' => ['sometimes', 'in:unpaid,pending_verification,paid,refunded'],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
            'discount_type' => ['sometimes', 'in:none,staff_fixed,staff_percent'],
            'discount_value' => ['sometimes', 'numeric', 'min:0'],
            'discount_reason' => ['nullable', 'string', 'max:255'],
        ]);

        if (isset($data['discount_type']) && $data['discount_type'] !== 'none') {
            if (! $request->user()->canApplyDiscount()) {
                return response()->json(['message' => 'Not authorized to apply staff discounts.'], 403);
            }
            $val = (float) ($data['discount_value'] ?? 0);
            $disc = $data['discount_type'] === 'staff_percent'
                ? round((float) $order->subtotal * (min(100, $val) / 100), 2)
                : min((float) $order->subtotal, round($val, 2));

            $order->discount_type = $data['discount_type'];
            $order->discount_amount = $disc;
            $order->discount_reason = $data['discount_reason'] ?? 'Staff adjustment';
            $order->discount_applied_by = $request->user()->id;
            $order->total_amount = max(0, round((float) $order->subtotal - $disc + (float) $order->shipping_amount + (float) $order->tax_amount, 2));
        }

        if (isset($data['status'])) {
            $order->status = $data['status'];
            if ($data['status'] === 'completed' && ! $order->completed_at) {
                $order->completed_at = now();
            }
        }

        if (isset($data['payment_status'])) {
            $order->payment_status = $data['payment_status'];
            if ($data['payment_status'] === 'paid') {
                $order->paid_at = $order->paid_at ?? now();
                $order->payment_verified_at = now();
                $order->payment_verified_by = $request->user()->id;
            }
        }

        if (array_key_exists('admin_notes', $data)) {
            $order->admin_notes = $data['admin_notes'];
        }

        if (! $order->invoice_number) {
            $order->invoice_number = Order::nextInvoiceNumber();
        }

        $order->save();

        AuditLog::record('order.updated', 'order', $order->id, $old, $order->only(array_keys($old)), $request->user(), $request);

        return response()->json(['order' => $order->fresh()->load('items')]);
    }

    public function invoicePdf(int $id, Request $request, PdfGeneratorService $pdf): Response
    {
        $order = Order::with('items')->findOrFail($id);
        if (! $order->invoice_number) {
            $order->update(['invoice_number' => Order::nextInvoiceNumber()]);
        }

        $res = $pdf->generateInvoice($order);
        $disp = $request->boolean('download') ? 'attachment' : 'inline';

        return response($res['binary'], 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "{$disp}; filename=\"{$res['filename']}\"",
        ]);
    }

    public function sendInvoiceEmail(int $id, Request $request, PdfGeneratorService $pdf): JsonResponse
    {
        $order = Order::with('items')->findOrFail($id);
        $to = $request->input('email') ?: $order->customer_email;

        if (! $to || ! filter_var($to, FILTER_VALIDATE_EMAIL)) {
            return response()->json(['message' => 'Valid recipient email address is required.'], 422);
        }

        if (! $order->invoice_number) {
            $order->update(['invoice_number' => Order::nextInvoiceNumber()]);
        }

        $res = $pdf->generateInvoice($order);
        Mail::to($to)->send(new InvoiceMail($order, $res['binary'], $res['filename']));

        $order->update(['invoice_sent_at' => now()]);
        AuditLog::record('order.invoice_emailed', 'order', $order->id, null, ['recipient' => $to, 'invoice_number' => $order->invoice_number], $request->user(), $request);

        return response()->json([
            'message' => "Invoice {$order->invoice_number} emailed to {$to}.",
            'invoice_sent_at' => $order->invoice_sent_at,
        ]);
    }

    public function viewSlip(int $id): Response|JsonResponse
    {
        $order = Order::findOrFail($id);
        if (! $order->payment_slip_path || ! Storage::disk('local')->exists($order->payment_slip_path)) {
            return response()->json(['message' => 'No payment slip uploaded for this order.'], 404);
        }

        $bytes = Storage::disk('local')->get($order->payment_slip_path);
        $mime = Storage::disk('local')->mimeType($order->payment_slip_path) ?: 'application/octet-stream';

        return response($bytes, 200, ['Content-Type' => $mime]);
    }
}
