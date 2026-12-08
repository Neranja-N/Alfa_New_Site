<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CartController extends Controller
{
    private function resolveCart(Request $request): Cart
    {
        $user = $request->user('sanctum');
        $token = trim((string) $request->header('X-Cart-Session', ''));

        if ($user) {
            $cart = Cart::where('user_id', $user->id)->first();
            if (! $cart && $token !== '') {
                $cart = Cart::where('session_token', $token)->first();
                if ($cart) {
                    $cart->update(['user_id' => $user->id]);
                }
            }
            if (! $cart) {
                $cart = Cart::create([
                    'user_id' => $user->id,
                    'session_token' => $token ?: Str::random(48),
                    'items' => [],
                    'saved_for_later' => [],
                ]);
            }

            return $cart;
        }

        if ($token === '') {
            $token = Str::random(48);
        }

        return Cart::firstOrCreate(
            ['session_token' => $token],
            ['items' => [], 'saved_for_later' => []]
        );
    }

    public function buildSummary(Cart $cart, string $deliveryMethod = 'delivery'): array
    {
        $rawItems = $cart->items ?? [];
        $productIds = collect($rawItems)->pluck('product_id')->merge(collect($cart->saved_for_later ?? [])->pluck('product_id'))->unique()->values();
        $products = Product::whereIn('id', $productIds)->get()->keyBy('id');

        $items = [];
        $subtotal = 0.0;
        $totalWeight = 0.0;
        $totalQty = 0;

        foreach ($rawItems as $entry) {
            $prod = $products->get($entry['product_id']);
            if (! $prod || ! $prod->is_active) {
                continue;
            }
            $qty = max(1, min(99, (int) $entry['quantity']));
            $unit = $prod->effective_price;
            $lineTotal = round($unit * $qty, 2);
            $subtotal += $lineTotal;
            $totalWeight += ((float) ($prod->weight_kg ?: 2.5)) * $qty;
            $totalQty += $qty;

            $items[] = [
                'product_id' => $prod->id,
                'name' => $prod->name,
                'slug' => $prod->slug,
                'sku' => $prod->sku,
                'primary_image' => $prod->primary_image,
                'price' => (float) $prod->price,
                'effective_price' => $unit,
                'quantity' => $qty,
                'line_total' => $lineTotal,
                'weight_kg' => (float) ($prod->weight_kg ?: 2.5),
                'stock_status' => $prod->stock_status,
            ];
        }

        $saved = [];
        foreach (($cart->saved_for_later ?? []) as $entry) {
            $prod = $products->get($entry['product_id']);
            if ($prod && $prod->is_active) {
                $saved[] = [
                    'product_id' => $prod->id,
                    'name' => $prod->name,
                    'slug' => $prod->slug,
                    'primary_image' => $prod->primary_image,
                    'effective_price' => $prod->effective_price,
                    'stock_status' => $prod->stock_status,
                ];
            }
        }

        $discount = 0.0;
        $couponInfo = null;
        if ($cart->coupon_code) {
            $coupon = Coupon::where('code', strtoupper($cart->coupon_code))->first();
            if ($coupon && $coupon->isValidForAmount($subtotal)) {
                $discount = $coupon->calculateDiscount($subtotal);
                $couponInfo = [
                    'code' => $coupon->code,
                    'type' => $coupon->type,
                    'value' => (float) $coupon->value,
                    'description' => $coupon->description,
                ];
            }
        }

        $shipCfg = SiteSetting::getValue('shipping', [
            'free_shipping_threshold_lkr' => 150000,
            'base_rate_lkr' => 650,
            'per_kg_rate_lkr' => 140,
        ]);

        $shipping = 0.0;
        if ($totalQty > 0 && $deliveryMethod !== 'pickup') {
            $threshold = (float) ($shipCfg['free_shipping_threshold_lkr'] ?? 150000);
            if ($subtotal < $threshold) {
                $shipping = round(
                    (float) ($shipCfg['base_rate_lkr'] ?? 650) + max(0, $totalWeight - 1) * (float) ($shipCfg['per_kg_rate_lkr'] ?? 140),
                    2
                );
            }
        }

        $total = max(0, round($subtotal - $discount + $shipping, 2));

        return [
            'session_token' => $cart->session_token,
            'currency' => 'LKR',
            'items' => $items,
            'saved_for_later' => $saved,
            'item_count' => $totalQty,
            'total_weight_kg' => round($totalWeight, 2),
            'subtotal' => round($subtotal, 2),
            'discount_amount' => $discount,
            'coupon' => $couponInfo,
            'shipping_amount' => $shipping,
            'free_shipping_threshold' => (float) ($shipCfg['free_shipping_threshold_lkr'] ?? 150000),
            'total_amount' => $total,
        ];
    }

    public function show(Request $request): JsonResponse
    {
        $cart = $this->resolveCart($request);

        return response()->json($this->buildSummary($cart, (string) $request->query('delivery_method', 'delivery')));
    }

    public function addItem(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:99'],
        ]);

        $product = Product::where('id', $data['product_id'])->where('is_active', true)->firstOrFail();
        $cart = $this->resolveCart($request);
        $items = $cart->items ?? [];
        $qty = $data['quantity'] ?? 1;

        $found = false;
        foreach ($items as &$item) {
            if ((int) $item['product_id'] === $product->id) {
                $item['quantity'] = min(99, (int) $item['quantity'] + $qty);
                $found = true;
                break;
            }
        }
        unset($item);

        if (! $found) {
            $items[] = ['product_id' => $product->id, 'quantity' => $qty];
        }

        $cart->update(['items' => array_values($items)]);

        return response()->json($this->buildSummary($cart));
    }

    public function updateItem(int $productId, Request $request): JsonResponse
    {
        $data = $request->validate(['quantity' => ['required', 'integer', 'min:0', 'max:99']]);
        $cart = $this->resolveCart($request);
        $items = collect($cart->items ?? []);

        if ($data['quantity'] === 0) {
            $items = $items->reject(fn ($i) => (int) $i['product_id'] === $productId);
        } else {
            $items = $items->map(function ($i) use ($productId, $data) {
                if ((int) $i['product_id'] === $productId) {
                    $i['quantity'] = $data['quantity'];
                }

                return $i;
            });
        }

        $cart->update(['items' => $items->values()->all()]);

        return response()->json($this->buildSummary($cart));
    }

    public function removeItem(int $productId, Request $request): JsonResponse
    {
        $cart = $this->resolveCart($request);
        $items = collect($cart->items ?? [])->reject(fn ($i) => (int) $i['product_id'] === $productId)->values()->all();
        $cart->update(['items' => $items]);

        return response()->json($this->buildSummary($cart));
    }

    public function saveForLater(int $productId, Request $request): JsonResponse
    {
        $cart = $this->resolveCart($request);
        $items = collect($cart->items ?? [])->reject(fn ($i) => (int) $i['product_id'] === $productId)->values()->all();
        $saved = collect($cart->saved_for_later ?? []);
        if (! $saved->contains('product_id', $productId)) {
            $saved->push(['product_id' => $productId]);
        }
        $cart->update(['items' => $items, 'saved_for_later' => $saved->values()->all()]);

        return response()->json($this->buildSummary($cart));
    }

    public function moveToCart(int $productId, Request $request): JsonResponse
    {
        $cart = $this->resolveCart($request);
        $saved = collect($cart->saved_for_later ?? [])->reject(fn ($i) => (int) $i['product_id'] === $productId)->values()->all();
        $items = collect($cart->items ?? []);
        if (! $items->contains('product_id', $productId)) {
            $items->push(['product_id' => $productId, 'quantity' => 1]);
        }
        $cart->update(['items' => $items->values()->all(), 'saved_for_later' => $saved]);

        return response()->json($this->buildSummary($cart));
    }

    public function applyCoupon(Request $request): JsonResponse
    {
        $data = $request->validate(['code' => ['required', 'string', 'max:64']]);
        $cart = $this->resolveCart($request);
        $summary = $this->buildSummary($cart);

        $coupon = Coupon::where('code', strtoupper(trim($data['code'])))->first();
        if (! $coupon || ! $coupon->isValidForAmount($summary['subtotal'])) {
            return response()->json(['message' => 'Coupon is invalid, expired, or does not meet minimum order value.'], 422);
        }

        $cart->update(['coupon_code' => $coupon->code]);

        return response()->json($this->buildSummary($cart->fresh()));
    }

    public function removeCoupon(Request $request): JsonResponse
    {
        $cart = $this->resolveCart($request);
        $cart->update(['coupon_code' => null]);

        return response()->json($this->buildSummary($cart->fresh()));
    }
}
