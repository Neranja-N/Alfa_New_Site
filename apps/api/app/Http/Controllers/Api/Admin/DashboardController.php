<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Quotation;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function analytics(Request $request): JsonResponse
    {
        $days = min(730, max(7, (int) $request->query('days', 365)));
        $from = now()->subDays($days)->startOfDay();

        $activeOrders = Order::whereNull('deleted_at')->where('status', '!=', 'cancelled');
        $rangeOrders = (clone $activeOrders)->where('ordered_at', '>=', $from);

        $totalRevenue = (float) (clone $activeOrders)->whereIn('status', ['completed', 'processing'])->sum('total_amount');
        $rangeRevenue = (float) (clone $rangeOrders)->whereIn('status', ['completed', 'processing'])->sum('total_amount');
        $pendingRevenue = (float) (clone $activeOrders)->whereIn('status', ['on_hold', 'pending'])->sum('total_amount');
        $totalOrdersCount = (clone $activeOrders)->count();
        $completedCount = (clone $activeOrders)->where('status', 'completed')->count();
        $aov = $completedCount > 0 ? round($totalRevenue / $completedCount, 2) : 0;

        // Monthly revenue & order trend (all history + recent range)
        $monthlySeries = Order::whereNull('deleted_at')
            ->where('status', '!=', 'cancelled')
            ->where('ordered_at', '>=', $from)
            ->selectRaw("DATE_FORMAT(ordered_at, '%Y-%m') as month, COUNT(*) as orders_count, SUM(CASE WHEN status IN ('completed','processing') THEN total_amount ELSE 0 END) as revenue, SUM(total_amount) as gross_volume")
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        // Sales by Payment Method
        $byPayment = Order::whereNull('deleted_at')
            ->where('status', '!=', 'cancelled')
            ->selectRaw('payment_method, COUNT(*) as count, SUM(total_amount) as total')
            ->groupBy('payment_method')
            ->get()
            ->map(fn ($r) => [
                'method' => match ($r->payment_method) {
                    'bank_transfer' => 'Direct Bank Transfer',
                    'pay_in_person' => 'Pay in Person',
                    'onepay_demo' => 'OnePay (Card/Bank)',
                    'koko_demo' => 'Koko BNPL',
                    default => ucfirst(str_replace('_', ' ', (string) $r->payment_method)),
                },
                'key' => $r->payment_method,
                'count' => (int) $r->count,
                'total' => round((float) $r->total, 2),
            ]);

        // Order status distribution
        $byStatus = Order::whereNull('deleted_at')
            ->selectRaw('status, COUNT(*) as count, SUM(total_amount) as total')
            ->groupBy('status')
            ->get();

        // Revenue by Category
        $byCategory = DB::table('order_items as oi')
            ->join('orders as o', 'o.id', '=', 'oi.order_id')
            ->leftJoin('products as p', 'p.id', '=', 'oi.product_id')
            ->leftJoin('categories as c', 'c.id', '=', 'p.category_id')
            ->whereNull('o.deleted_at')
            ->where('o.status', '!=', 'cancelled')
            ->selectRaw("COALESCE(c.name, 'Other') as category, SUM(oi.quantity) as units, SUM(oi.line_total) as revenue")
            ->groupBy('category')
            ->orderByDesc('revenue')
            ->get();

        // Top selling products
        $topProducts = OrderItem::query()
            ->join('orders as o', 'o.id', '=', 'order_items.order_id')
            ->whereNull('o.deleted_at')
            ->where('o.status', '!=', 'cancelled')
            ->selectRaw('order_items.product_id, order_items.product_name, SUM(order_items.quantity) as units_sold, SUM(order_items.line_total) as revenue')
            ->groupBy('order_items.product_id', 'order_items.product_name')
            ->orderByDesc('revenue')
            ->limit(8)
            ->get();

        $recentOrders = Order::with('items')
            ->orderByDesc('ordered_at')
            ->limit(8)
            ->get();

        $lowStock = Product::where('is_active', true)
            ->where(function ($q) {
                $q->where('stock_status', '!=', 'instock')
                    ->orWhere(fn ($s) => $s->where('manage_stock', true)->where('stock_quantity', '<=', 3));
            })
            ->limit(10)
            ->get(['id', 'name', 'sku', 'stock_status', 'stock_quantity', 'price']);

        $totalQuotes = Quotation::count();
        $convertedQuotes = Quotation::where('status', 'converted')->count();

        return response()->json([
            'currency' => 'LKR',
            'kpis' => [
                'total_revenue' => round($totalRevenue, 2),
                'range_revenue' => round($rangeRevenue, 2),
                'pending_revenue' => round($pendingRevenue, 2),
                'total_orders' => $totalOrdersCount,
                'completed_orders' => $completedCount,
                'average_order_value' => $aov,
                'total_customers' => User::where('role_type', 'customer')->count() + Order::whereNull('user_id')->distinct('customer_email')->count('customer_email'),
                'active_products' => Product::where('is_active', true)->count(),
                'pending_quotations' => Quotation::whereIn('status', ['requested', 'draft', 'sent'])->count(),
                'quote_conversion_rate' => $totalQuotes > 0 ? round(($convertedQuotes / $totalQuotes) * 100, 1) : 0,
                'published_posts' => BlogPost::where('status', 'published')->count(),
            ],
            'monthly_series' => $monthlySeries,
            'by_payment' => $byPayment,
            'by_status' => $byStatus,
            'by_category' => $byCategory,
            'top_products' => $topProducts,
            'recent_orders' => $recentOrders,
            'low_stock' => $lowStock,
        ]);
    }

    public function exportSalesCsv(): Response
    {
        $orders = Order::whereNull('deleted_at')->orderByDesc('ordered_at')->get();
        $lines = ['Order Number,Invoice,Date,Customer,Email,Source,Status,Payment Method,Payment Status,Subtotal (LKR),Discount (LKR),Shipping (LKR),Total (LKR)'];
        foreach ($orders as $o) {
            $lines[] = sprintf(
                '"%s","%s","%s","%s","%s","%s","%s","%s","%s",%.2f,%.2f,%.2f,%.2f',
                $o->order_number,
                $o->invoice_number ?? '',
                ($o->ordered_at ?? $o->created_at)->format('Y-m-d H:i'),
                str_replace('"', '""', (string) $o->customer_name),
                $o->customer_email ?? '',
                $o->source,
                $o->status,
                $o->payment_method,
                $o->payment_status,
                (float) $o->subtotal,
                (float) $o->discount_amount,
                (float) $o->shipping_amount,
                (float) $o->total_amount
            );
        }

        return response(implode("\n", $lines), 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="alfa-sales-report-'.now()->format('Y-m-d').'.csv"',
        ]);
    }
}
