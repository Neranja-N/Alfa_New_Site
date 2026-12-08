<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Cart;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CheckoutController extends Controller
{
    public function config(): JsonResponse
    {
        return response()->json([
            'currency' => 'LKR',
            'bank_accounts' => SiteSetting::getValue('bank_accounts', []),
            'shipping' => SiteSetting::getValue('shipping', []),
            'payment_gateways' => SiteSetting::getValue('payment_gateways', []),
            'company' => SiteSetting::getValue('company', []),
        ]);
    }

    public function placeOrder(Request $request): JsonResponse
    {
        $data = $request->validate([
            'customer_name' => ['required', 'string', 'min:2', 'max:180'],
            'customer_email' => ['required', 'email', 'max:180'],
            'customer_phone' => ['required', 'string', 'min:7', 'max:32'],
            'company' => ['nullable', 'string', 'max:160'],
            'delivery_method' => ['required', 'in:delivery,pickup'],
            'payment_method' => ['required', 'in:bank_transfer,pay_in_person,onepay_demo,koko_demo'],
            'billing_address' => ['required', 'array'],
            'billing_address.address_1' => ['required', 'string', 'max:240'],
            'billing_address.city' => ['required', 'string', 'max:120'],
            'billing_address.postcode' => ['nullable', 'string', 'max:20'],
            'shipping_address' => ['nullable', 'array'],
            'customer_note' => ['nullable', 'string', 'max:1000'],
            'coupon_code' => ['nullable', 'string', 'max:64'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ]);

        // Server-side authoritative pricing & shipping calculation (OWASP ASVS business logic integrity)
        $productIds = collect($data['items'])->pluck('product_id')->unique();
        $products = Product::whereIn('id', $productIds)->where('is_active', true)->get()->keyBy('id');

        if ($products->isEmpty()) {
            return response()->json(['message' => 'No valid active products in order.'], 422);
        }

        $subtotal = 0.0;
        $totalWeight = 0.0;
        $preparedItems = [];

        foreach ($data['items'] as $row) {
            $prod = $products->get($row['product_id']);
            if (! $prod) {
                continue;
            }
            $qty = (int) $row['quantity'];
            $unit = $prod->effective_price;
            $lineTotal = round($unit * $qty, 2);
            $subtotal += $lineTotal;
            $totalWeight += ((float) ($prod->weight_kg ?: 2.5)) * $qty;

            $preparedItems[] = [
                'product_id' => $prod->id,
                'product_name' => $prod->name,
                'sku' => $prod->sku,
                'image_url' => $prod->primary_image,
                'quantity' => $qty,
                'unit_price' => $unit,
                'line_discount' => 0,
                'line_total' => $lineTotal,
            ];
        }

        $discount = 0.0;
        $couponCode = null;
        if (! empty($data['coupon_code'])) {
            $coupon = Coupon::where('code', strtoupper(trim($data['coupon_code'])))->first();
            if ($coupon && $coupon->isValidForAmount($subtotal)) {
                $discount = $coupon->calculateDiscount($subtotal);
                $couponCode = $coupon->code;
                $coupon->increment('used_count');
            }
        }

        $shipCfg = SiteSetting::getValue('shipping', [
            'free_shipping_threshold_lkr' => 150000,
            'base_rate_lkr' => 650,
            'per_kg_rate_lkr' => 140,
        ]);

        $shipping = 0.0;
        if ($data['delivery_method'] === 'delivery' && $subtotal < (float) ($shipCfg['free_shipping_threshold_lkr'] ?? 150000)) {
            $shipping = round(
                (float) ($shipCfg['base_rate_lkr'] ?? 650) + max(0, $totalWeight - 1) * (float) ($shipCfg['per_kg_rate_lkr'] ?? 140),
                2
            );
        }

        $total = max(0, round($subtotal - $discount + $shipping, 2));

        $methodMeta = [
            'bank_transfer' => ['title' => 'Direct Bank Transfer', 'status' => 'on_hold', 'pay_status' => 'unpaid'],
            'pay_in_person' => ['title' => 'Pay in Person', 'status' => 'processing', 'pay_status' => 'unpaid'],
            'onepay_demo' => ['title' => 'Bank Card / Bank Account — OnePay (Demo)', 'status' => 'on_hold', 'pay_status' => 'pending_verification'],
            'koko_demo' => ['title' => 'Koko: Buy Now Pay Later (Demo)', 'status' => 'on_hold', 'pay_status' => 'pending_verification'],
        ][$data['payment_method']];

        $user = $request->user('sanctum');

        $order = DB::transaction(function () use ($data, $user, $subtotal, $discount, $couponCode, $shipping, $total, $methodMeta, $preparedItems, $request) {
            $order = Order::create([
                'order_number' => Order::nextOrderNumber(),
                'invoice_number' => Order::nextInvoiceNumber(),
                'user_id' => $user?->id,
                'source' => 'storefront',
                'status' => $methodMeta['status'],
                'payment_status' => $methodMeta['pay_status'],
                'payment_method' => $data['payment_method'],
                'payment_method_title' => $methodMeta['title'],
                'payment_reference' => str_ends_with($data['payment_method'], '_demo') ? 'DEMO-'.strtoupper(Str::random(10)) : null,
                'currency' => 'LKR',
                'subtotal' => round($subtotal, 2),
                'discount_amount' => $discount,
                'discount_type' => $discount > 0 ? 'coupon' : 'none',
                'coupon_code' => $couponCode,
                'shipping_amount' => $shipping,
                'tax_amount' => 0,
                'total_amount' => $total,
                'customer_name' => strip_tags($data['customer_name']),
                'customer_email' => strtolower(trim($data['customer_email'])),
                'customer_phone' => strip_tags($data['customer_phone']),
                'billing_address' => array_merge($data['billing_address'], ['company' => $data['company'] ?? null]),
                'shipping_address' => $data['shipping_address'] ?? $data['billing_address'],
                'customer_note' => isset($data['customer_note']) ? strip_tags($data['customer_note']) : null,
                'ordered_at' => now(),
                'ip_address' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 500),
            ]);

            foreach ($preparedItems as $it) {
                OrderItem::create(array_merge($it, ['order_id' => $order->id]));
                Product::where('id', $it['product_id'])->increment('total_sales', $it['quantity']);
            }

            // Clear user/session cart
            $token = trim((string) $request->header('X-Cart-Session', ''));
            if ($user) {
                Cart::where('user_id', $user->id)->update(['items' => [], 'coupon_code' => null]);
            } elseif ($token !== '') {
                Cart::where('session_token', $token)->update(['items' => [], 'coupon_code' => null]);
            }

            return $order->load('items');
        });

        AuditLog::record('order.placed', 'order', $order->id, null, [
            'order_number' => $order->order_number,
            'total_amount' => $order->total_amount,
            'payment_method' => $order->payment_method,
        ], $user, $request);

        return response()->json([
            'order' => $order,
            'bank_accounts' => SiteSetting::getValue('bank_accounts', []),
            'is_demo_gateway' => str_ends_with($order->payment_method, '_demo'),
            'message' => 'Order placed successfully.',
        ], 201);
    }

    public function uploadSlip(string $orderNumber, Request $request): JsonResponse
    {
        $order = Order::where('order_number', $orderNumber)->firstOrFail();

        $request->validate([
            'slip' => ['required', 'file', 'max:5120', 'mimes:jpg,jpeg,png,pdf'],
            'reference' => ['nullable', 'string', 'max:120'],
        ]);

        $file = $request->file('slip');
        // Verify true MIME magic bytes (ASVS V12)
        $mime = $file->getMimeType();
        if (! in_array($mime, ['image/jpeg', 'image/png', 'application/pdf'], true)) {
            return response()->json(['message' => 'Invalid file signature. Upload a genuine JPG, PNG, or PDF slip.'], 422);
        }

        $ext = match ($mime) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'application/pdf' => 'pdf',
        };
        $path = 'slips/'.$order->order_number.'-'.Str::random(12).'.'.$ext;
        Storage::disk('local')->put($path, file_get_contents($file->getRealPath()));

        $order->update([
            'payment_slip_path' => $path,
            'payment_reference' => $request->input('reference') ?: $order->payment_reference,
            'payment_status' => 'pending_verification',
        ]);

        AuditLog::record('order.slip_uploaded', 'order', $order->id, null, ['path' => $path], $request->user('sanctum'), $request);

        return response()->json([
            'message' => 'Payment slip uploaded. Our team will verify it shortly.',
            'order' => $order->fresh(),
        ]);
    }
}
