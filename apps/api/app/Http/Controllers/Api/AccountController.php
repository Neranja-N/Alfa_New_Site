<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Quotation;
use App\Models\Wishlist;
use App\Services\PdfGeneratorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class AccountController extends Controller
{
    public function orders(Request $request): JsonResponse
    {
        $user = $request->user();
        $orders = Order::with('items')
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                    ->orWhere('customer_email', $user->email);
            })
            ->orderByDesc('ordered_at')
            ->paginate(15);

        return response()->json($orders);
    }

    public function showOrder(int $id, Request $request): JsonResponse
    {
        $user = $request->user();
        $order = Order::with('items')->findOrFail($id);

        // Object-level authorization (OWASP IDOR prevention)
        if ($order->user_id !== $user->id && strtolower((string) $order->customer_email) !== strtolower($user->email) && ! $user->isStaff()) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        return response()->json(['order' => $order]);
    }

    public function downloadInvoice(int $id, Request $request, PdfGeneratorService $pdf): Response|JsonResponse
    {
        $user = $request->user();
        $order = Order::with('items')->findOrFail($id);

        if ($order->user_id !== $user->id && strtolower((string) $order->customer_email) !== strtolower($user->email) && ! $user->isStaff()) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $res = $pdf->generateInvoice($order);
        $disp = $request->boolean('inline') ? 'inline' : 'attachment';

        return response($res['binary'], 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "{$disp}; filename=\"{$res['filename']}\"",
        ]);
    }

    public function quotations(Request $request): JsonResponse
    {
        $user = $request->user();
        $quotes = Quotation::with('items')
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                    ->orWhere('customer_email', $user->email);
            })
            ->latest()
            ->paginate(15);

        return response()->json($quotes);
    }

    public function wishlist(Request $request): JsonResponse
    {
        $items = Wishlist::with(['product.category:id,name,slug', 'product.brand:id,name,slug'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get()
            ->pluck('product')
            ->filter();

        return response()->json(['items' => $items->values()]);
    }

    public function toggleWishlist(int $productId, Request $request): JsonResponse
    {
        $user = $request->user();
        $existing = Wishlist::where('user_id', $user->id)->where('product_id', $productId)->first();

        if ($existing) {
            $existing->delete();

            return response()->json(['wishlisted' => false]);
        }

        Wishlist::create(['user_id' => $user->id, 'product_id' => $productId]);

        return response()->json(['wishlisted' => true], 201);
    }
}
