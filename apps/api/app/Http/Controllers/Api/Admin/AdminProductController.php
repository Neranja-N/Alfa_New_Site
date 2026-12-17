<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Product;
use App\Services\HtmlSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AdminProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Product::with(['category:id,name,slug', 'brand:id,name,slug']);

        if ($q = trim((string) $request->query('q', ''))) {
            $like = '%'.$q.'%';
            $query->where(fn ($sub) => $sub->where('name', 'like', $like)->orWhere('sku', 'like', $like));
        }

        if ($cat = $request->query('category_id')) {
            $query->where('category_id', (int) $cat);
        }

        if ($stock = $request->query('stock_status')) {
            $query->where('stock_status', $stock);
        }

        return response()->json($query->orderByDesc('updated_at')->paginate(25));
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(['product' => Product::with(['category', 'brand'])->findOrFail($id)]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validateProduct($request);
        $slug = Str::slug($data['slug'] ?? $data['name']);
        if (Product::where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $product = Product::create([
            'category_id' => $data['category_id'] ?? null,
            'brand_id' => $data['brand_id'] ?? null,
            'name' => strip_tags($data['name']),
            'slug' => $slug,
            'sku' => $data['sku'] ?? ('ALFA-'.strtoupper(Str::random(6))),
            'short_description' => HtmlSanitizer::clean($data['short_description'] ?? ''),
            'description' => HtmlSanitizer::clean($data['description'] ?? ''),
            'price' => $data['price'],
            'sale_price' => $data['sale_price'] ?? null,
            'stock_status' => $data['stock_status'] ?? 'instock',
            'stock_quantity' => $data['stock_quantity'] ?? null,
            'manage_stock' => (bool) ($data['manage_stock'] ?? false),
            'weight_kg' => $data['weight_kg'] ?? null,
            'dimensions' => $data['dimensions'] ?? null,
            'warranty' => $data['warranty'] ?? '1 Year Official Warranty',
            'primary_image' => $data['primary_image'] ?? null,
            'gallery' => $data['gallery'] ?? [],
            'specifications' => $data['specifications'] ?? [],
            'filter_attributes' => $data['filter_attributes'] ?? [],
            'tags' => $data['tags'] ?? [],
            'is_featured' => (bool) ($data['is_featured'] ?? false),
            'is_active' => (bool) ($data['is_active'] ?? true),
            'seo_title' => $data['seo_title'] ?? (Str::limit($data['name'], 58, '').' | Alfa Energy Tech'),
            'seo_description' => $data['seo_description'] ?? Str::limit(strip_tags($data['short_description'] ?? $data['name']), 155),
        ]);

        AuditLog::record('product.created', 'product', $product->id, null, ['name' => $product->name, 'price' => $product->price], $request->user(), $request);

        return response()->json(['product' => $product->load(['category', 'brand'])], 201);
    }

    public function update(int $id, Request $request): JsonResponse
    {
        $product = Product::findOrFail($id);
        $old = $product->only(['name', 'price', 'sale_price', 'stock_status', 'stock_quantity', 'is_active']);
        $data = $this->validateProduct($request, $product->id);

        if (isset($data['short_description'])) {
            $data['short_description'] = HtmlSanitizer::clean($data['short_description']);
        }
        if (isset($data['description'])) {
            $data['description'] = HtmlSanitizer::clean($data['description']);
        }
        if (isset($data['name'])) {
            $data['name'] = strip_tags($data['name']);
        }

        $product->update($data);

        AuditLog::record('product.updated', 'product', $product->id, $old, $product->only(array_keys($old)), $request->user(), $request);

        return response()->json(['product' => $product->fresh()->load(['category', 'brand'])]);
    }

    public function destroy(int $id, Request $request): JsonResponse
    {
        $product = Product::findOrFail($id);
        $product->delete();

        AuditLog::record('product.deleted', 'product', $product->id, ['name' => $product->name], null, $request->user(), $request);

        return response()->json(['message' => 'Product deleted.']);
    }

    public function uploadImage(Request $request): JsonResponse
    {
        $request->validate(['image' => ['required', 'file', 'max:5120', 'mimes:jpg,jpeg,png,webp']]);
        $file = $request->file('image');
        $mime = $file->getMimeType();
        if (! in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            return response()->json(['message' => 'Invalid image signature.'], 422);
        }

        $ext = match ($mime) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
        };

        $dir = public_path('media/products/'.now()->format('Y/m'));
        File::ensureDirectoryExists($dir);
        $filename = Str::random(16).'.'.$ext;
        $file->move($dir, $filename);

        return response()->json(['url' => '/media/products/'.now()->format('Y/m').'/'.$filename], 201);
    }

    public function uploadSpecSheet(int $id, Request $request): JsonResponse
    {
        $product = Product::findOrFail($id);
        $request->validate(['spec_sheet' => ['required', 'file', 'max:15360']]);

        $file = $request->file('spec_sheet');
        $bytes = file_get_contents($file->getRealPath());
        $isPdfHeader = is_string($bytes) && str_starts_with(ltrim($bytes), '%PDF-');
        if (! $isPdfHeader) {
            return response()->json(['message' => 'File must be a valid PDF document.'], 422);
        }

        // Remove previous custom PDF file if present
        if ($product->spec_sheet_path && Storage::disk('local')->exists($product->spec_sheet_path)) {
            Storage::disk('local')->delete($product->spec_sheet_path);
        }

        $path = 'spec-sheets/product-'.$product->id.'-'.Str::random(8).'.pdf';
        Storage::disk('local')->put($path, $bytes);
        $product->update(['spec_sheet_path' => $path]);
        $product->touch();

        AuditLog::record('product.spec_sheet_uploaded', 'product', $product->id, null, ['path' => $path], $request->user(), $request);

        return response()->json([
            'message' => 'Original custom technical PDF datasheet uploaded and active on storefront.',
            'spec_sheet_path' => $path,
            'spec_sheet_url' => url("/api/v1/products/{$product->slug}/spec-sheet?v=".time()),
            'product' => $product->fresh()->load(['category', 'brand']),
        ]);
    }

    public function deleteSpecSheet(int $id, Request $request): JsonResponse
    {
        $product = Product::findOrFail($id);
        $oldPath = $product->spec_sheet_path;
        if ($oldPath && Storage::disk('local')->exists($oldPath)) {
            Storage::disk('local')->delete($oldPath);
        }

        $product->update(['spec_sheet_path' => null]);
        $product->touch();

        AuditLog::record('product.spec_sheet_deleted', 'product', $product->id, ['path' => $oldPath], null, $request->user(), $request);

        return response()->json([
            'message' => 'Custom datasheet removed. Storefront will auto-generate specification PDF for this product.',
            'product' => $product->fresh()->load(['category', 'brand']),
        ]);
    }

    private function validateProduct(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'brand_id' => ['nullable', 'integer', 'exists:brands,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:products,slug'.($ignoreId ? ','.$ignoreId : '')],
            'sku' => ['nullable', 'string', 'max:100'],
            'short_description' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'sale_price' => ['nullable', 'numeric', 'min:0'],
            'stock_status' => ['nullable', 'in:instock,outofstock,onbackorder'],
            'stock_quantity' => ['nullable', 'integer', 'min:0'],
            'manage_stock' => ['nullable', 'boolean'],
            'weight_kg' => ['nullable', 'numeric', 'min:0'],
            'dimensions' => ['nullable', 'array'],
            'warranty' => ['nullable', 'string', 'max:120'],
            'primary_image' => ['nullable', 'string', 'max:500'],
            'gallery' => ['nullable', 'array'],
            'specifications' => ['nullable', 'array'],
            'filter_attributes' => ['nullable', 'array'],
            'tags' => ['nullable', 'array'],
            'is_featured' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:360'],
        ]);
    }
}
