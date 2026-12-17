<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\Brand;
use App\Models\Category;
use App\Models\HeroSlide;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductReview;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Services\PdfGeneratorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class CatalogController extends Controller
{
    public function home(): JsonResponse
    {
        $slides = HeroSlide::where('is_active', true)->orderBy('sort_order')->get();
        $categories = Category::where('is_active', true)
            ->withCount(['products' => fn ($q) => $q->where('is_active', true)])
            ->orderBy('sort_order')
            ->get();

        $featured = Product::with(['category:id,name,slug', 'brand:id,name,slug'])
            ->where('is_active', true)
            ->where('is_featured', true)
            ->orderByDesc('total_sales')
            ->limit(12)
            ->get();

        $bestSellers = Product::with(['category:id,name,slug', 'brand:id,name,slug'])
            ->where('is_active', true)
            ->orderByDesc('total_sales')
            ->limit(8)
            ->get();

        $latestPosts = BlogPost::where('status', 'published')
            ->orderByDesc('published_at')
            ->limit(4)
            ->get(['id', 'title', 'slug', 'excerpt', 'featured_image', 'category', 'published_at', 'reading_time_min']);

        return response()->json([
            'slides' => $slides,
            'categories' => $categories,
            'featured_products' => $featured,
            'best_sellers' => $bestSellers,
            'latest_posts' => $latestPosts,
            'brands' => Brand::where('is_active', true)->orderBy('name')->get(),
            'company' => SiteSetting::getValue('company', []),
            'stats' => [
                'products_count' => Product::where('is_active', true)->count(),
                'orders_fulfilled' => Order::where('status', 'completed')->count() + 450,
                'categories_count' => $categories->count(),
                'warranty_support' => '24/7 Islandwide',
            ],
        ]);
    }

    public function categories(): JsonResponse
    {
        $categories = Category::where('is_active', true)
            ->withCount(['products' => fn ($q) => $q->where('is_active', true)])
            ->with(['products' => fn ($q) => $q->where('is_active', true)->orderByDesc('total_sales')->limit(3)->select('id', 'category_id', 'name', 'slug', 'price', 'sale_price', 'primary_image')])
            ->orderBy('sort_order')
            ->get();

        return response()->json(['categories' => $categories]);
    }

    public function products(Request $request): JsonResponse
    {
        $query = Product::with(['category:id,name,slug', 'brand:id,name,slug'])
            ->where('is_active', true);

        if ($cat = $request->query('category')) {
            $slugs = array_filter(explode(',', (string) $cat));
            $query->whereHas('category', fn ($q) => $q->whereIn('slug', $slugs));
        }

        if ($brand = $request->query('brand')) {
            $slugs = array_filter(explode(',', (string) $brand));
            $query->whereHas('brand', fn ($q) => $q->whereIn('slug', $slugs));
        }

        if ($stock = $request->query('stock_status')) {
            $statuses = array_filter(explode(',', (string) $stock));
            $query->whereIn('stock_status', $statuses);
        }

        if ($minPrice = $request->query('min_price')) {
            $query->whereRaw('COALESCE(sale_price, price) >= ?', [(float) $minPrice]);
        }

        if ($maxPrice = $request->query('max_price')) {
            $query->whereRaw('COALESCE(sale_price, price) <= ?', [(float) $maxPrice]);
        }

        // ATG-inspired technical faceted JSON filters
        foreach (['topology', 'capacity_kva', 'voltage', 'capacity_ah', 'phase', 'application'] as $attrKey) {
            if ($val = $request->query($attrKey)) {
                $vals = array_filter(explode(',', (string) $val));
                $query->where(function ($sub) use ($attrKey, $vals) {
                    foreach ($vals as $v) {
                        $sub->orWhere("filter_attributes->{$attrKey}", $v);
                    }
                });
            }
        }

        if ($q = trim((string) $request->query('q', ''))) {
            $query->where(function ($sub) use ($q) {
                $like = '%'.$q.'%';
                $sub->where('name', 'like', $like)
                    ->orWhere('sku', 'like', $like)
                    ->orWhere('short_description', 'like', $like)
                    ->orWhere('description', 'like', $like);
            });
        }

        match ($request->query('sort', 'featured')) {
            'price_asc' => $query->orderByRaw('COALESCE(sale_price, price) ASC'),
            'price_desc' => $query->orderByRaw('COALESCE(sale_price, price) DESC'),
            'newest' => $query->orderByDesc('created_at'),
            'popular' => $query->orderByDesc('total_sales'),
            'name_asc' => $query->orderBy('name'),
            default => $query->orderByDesc('is_featured')->orderByDesc('total_sales')->orderBy('name'),
        };

        $perPage = min(48, max(6, (int) $request->query('per_page', 12)));
        $paginated = $query->paginate($perPage);

        // Compute dynamic ATG-style facets over active catalog
        $allActive = Product::with(['category:id,name,slug', 'brand:id,name,slug'])
            ->where('is_active', true)
            ->get(['id', 'category_id', 'brand_id', 'price', 'sale_price', 'stock_status', 'filter_attributes']);

        $facets = [
            'categories' => [],
            'brands' => [],
            'topology' => [],
            'capacity_kva' => [],
            'voltage' => [],
            'capacity_ah' => [],
            'phase' => [],
            'application' => [],
            'stock_status' => [],
            'price_range' => [
                'min' => (float) ($allActive->min('effective_price') ?? 0),
                'max' => (float) ($allActive->max('effective_price') ?? 500000),
            ],
        ];

        $catCounts = [];
        $brandCounts = [];
        $attrBuckets = ['topology' => [], 'capacity_kva' => [], 'voltage' => [], 'capacity_ah' => [], 'phase' => [], 'application' => []];
        $stockCounts = [];

        foreach ($allActive as $p) {
            if ($p->category) {
                $k = $p->category->slug;
                $catCounts[$k] = ['slug' => $k, 'name' => $p->category->name, 'count' => ($catCounts[$k]['count'] ?? 0) + 1];
            }
            if ($p->brand) {
                $k = $p->brand->slug;
                $brandCounts[$k] = ['slug' => $k, 'name' => $p->brand->name, 'count' => ($brandCounts[$k]['count'] ?? 0) + 1];
            }
            $stockCounts[$p->stock_status] = ($stockCounts[$p->stock_status] ?? 0) + 1;
            foreach ($attrBuckets as $ak => &$bucket) {
                $v = $p->filter_attributes[$ak] ?? null;
                if ($v) {
                    $bucket[$v] = ($bucket[$v] ?? 0) + 1;
                }
            }
        }
        unset($bucket);

        $facets['categories'] = array_values($catCounts);
        $facets['brands'] = array_values($brandCounts);
        foreach ($attrBuckets as $ak => $b) {
            ksort($b);
            $facets[$ak] = collect($b)->map(fn ($c, $v) => ['value' => $v, 'count' => $c])->values();
        }
        $facets['stock_status'] = collect($stockCounts)->map(fn ($c, $v) => ['value' => $v, 'count' => $c])->values();

        return response()->json([
            'data' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
            'facets' => $facets,
        ]);
    }

    public function search(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));
        if (mb_strlen($q) < 2) {
            return response()->json(['results' => []]);
        }

        $like = '%'.$q.'%';
        $results = Product::with(['category:id,name,slug'])
            ->where('is_active', true)
            ->where(function ($sub) use ($like) {
                $sub->where('name', 'like', $like)
                    ->orWhere('sku', 'like', $like)
                    ->orWhere('short_description', 'like', $like);
            })
            ->orderByDesc('total_sales')
            ->limit(8)
            ->get(['id', 'category_id', 'name', 'slug', 'sku', 'price', 'sale_price', 'primary_image', 'stock_status']);

        return response()->json(['results' => $results]);
    }

    public function compare(Request $request): JsonResponse
    {
        $ids = collect(explode(',', (string) $request->query('ids', '')))
            ->map(fn ($v) => (int) trim($v))
            ->filter(fn ($v) => $v > 0)
            ->unique()
            ->take(4)
            ->values();

        if ($ids->isEmpty()) {
            return response()->json(['products' => [], 'spec_rows' => []]);
        }

        $products = Product::with(['category:id,name,slug', 'brand:id,name,slug'])
            ->where('is_active', true)
            ->whereIn('id', $ids)
            ->get();

        // Build unified specification comparison matrix with difference flags
        $allLabels = [];
        foreach ($products as $p) {
            foreach (($p->specifications ?? []) as $s) {
                if (! empty($s['label'])) {
                    $allLabels[$s['label']] = $s['group'] ?? 'Technical';
                }
            }
        }

        $rows = [];
        foreach ($allLabels as $label => $group) {
            $values = [];
            foreach ($products as $p) {
                $match = collect($p->specifications ?? [])->firstWhere('label', $label);
                $values[$p->id] = $match['value'] ?? '—';
            }
            $unique = array_unique(array_values($values));
            $rows[] = [
                'group' => $group,
                'label' => $label,
                'values' => $values,
                'has_diff' => count($unique) > 1,
            ];
        }

        return response()->json([
            'products' => $products,
            'spec_rows' => $rows,
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $product = Product::with(['category', 'brand', 'approvedReviews'])
            ->where('is_active', true)
            ->where(fn ($q) => $q->where('slug', $slug)->orWhere('old_slug', $slug))
            ->firstOrFail();

        $related = Product::with(['category:id,name,slug', 'brand:id,name,slug'])
            ->where('is_active', true)
            ->where('id', '!=', $product->id)
            ->where('category_id', $product->category_id)
            ->orderByDesc('total_sales')
            ->limit(6)
            ->get();

        $ver = $product->updated_at ? $product->updated_at->timestamp : time();

        return response()->json([
            'product' => $product,
            'related' => $related,
            'has_custom_spec_sheet' => ! empty($product->spec_sheet_path),
            'spec_sheet_view_url' => url("/api/v1/products/{$product->slug}/spec-sheet?v={$ver}"),
            'spec_sheet_download_url' => url("/api/v1/products/{$product->slug}/spec-sheet?download=1&v={$ver}"),
        ]);
    }

    public function specSheet(string $slug, Request $request, PdfGeneratorService $pdf): Response
    {
        $product = Product::where('slug', $slug)->orWhere('old_slug', $slug)->firstOrFail();
        $result = $pdf->generateSpecSheet($product);

        $disposition = $request->boolean('download') ? 'attachment' : 'inline';

        return response($result['binary'], 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => "{$disposition}; filename=\"{$result['filename']}\"",
            'Cache-Control' => 'no-store, no-cache, must-revalidate, max-age=0',
            'Pragma' => 'no-cache',
            'X-Spec-Sheet-Source' => $result['source'] ?? 'generated',
        ]);
    }

    public function storeReview(string $slug, Request $request): JsonResponse
    {
        $product = Product::where('slug', $slug)->firstOrFail();
        $data = $request->validate([
            'author_name' => ['required', 'string', 'min:2', 'max:120'],
            'author_email' => ['required', 'email', 'max:160'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'title' => ['nullable', 'string', 'max:180'],
            'comment' => ['required', 'string', 'min:5', 'max:1500'],
        ]);

        $review = ProductReview::create([
            'product_id' => $product->id,
            'user_id' => $request->user()?->id,
            'author_name' => strip_tags($data['author_name']),
            'author_email' => strtolower(trim($data['author_email'])),
            'rating' => $data['rating'],
            'title' => isset($data['title']) ? strip_tags($data['title']) : null,
            'comment' => strip_tags($data['comment']),
            'is_approved' => true,
        ]);

        $avg = ProductReview::where('product_id', $product->id)->where('is_approved', true)->avg('rating');
        $cnt = ProductReview::where('product_id', $product->id)->where('is_approved', true)->count();
        $product->update(['rating_avg' => round((float) $avg, 2), 'review_count' => $cnt]);

        return response()->json(['review' => $review, 'message' => 'Thank you for your review!'], 201);
    }

    public function sitemapData(): JsonResponse
    {
        return response()->json([
            'products' => Product::where('is_active', true)->get(['slug', 'updated_at']),
            'categories' => Category::where('is_active', true)->get(['slug', 'updated_at']),
            'posts' => BlogPost::where('status', 'published')->get(['slug', 'updated_at']),
            'projects' => Project::where('status', 'published')->get(['slug', 'updated_at']),
        ]);
    }
}
