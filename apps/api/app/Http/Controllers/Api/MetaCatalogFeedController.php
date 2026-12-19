<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Product;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MetaCatalogFeedController extends Controller
{
    private const SETTING_KEY = 'meta_catalog_feed';

    private const STATS_KEY = 'meta_catalog_feed_stats';

    public function defaultSettings(): array
    {
        $storefront = rtrim((string) env('FRONTEND_URL', env('STOREFRONT_URL', 'https://new.alfa.lk')), '/');

        return [
            'feed_enabled' => true,
            'storefront_url' => $storefront,
            'default_brand' => 'Alfa Energy Tech',
            'currency' => 'LKR',
            'condition' => 'new',
            'id_source' => 'sku', // sku | legacy_wp_id | id
            'include_out_of_stock' => true,
            'require_image' => true,
            'require_price' => true,
            'default_stock_quantity' => 10,
            'default_google_category' => 'Electronics > Electronics Accessories > Power > Uninterruptible Power Supplies',
            'default_fb_category' => 'electronics > power protection & backup',
            'excluded_category_ids' => [],
            'excluded_product_ids' => [],
            'category_mappings' => [], // [category_id => ['google_category' => '...', 'fb_category' => '...']]
            'protect_with_token' => false,
            'feed_token' => '',
            'utm_source' => 'facebook_catalog',
            'utm_medium' => 'social',
            'utm_campaign' => 'meta_scheduled_feed',
            'append_utm' => true,
            'product_overrides' => [],
        ];
    }

    public function getSettings(): array
    {
        $saved = SiteSetting::getValue(self::SETTING_KEY, []);

        return array_merge($this->defaultSettings(), is_array($saved) ? $saved : []);
    }

    /* =========================================================================
       PUBLIC FEED ENDPOINTS (Crawled by Meta Commerce Manager hourly / daily)
       ========================================================================= */

    public function xml(Request $request): Response
    {
        $settings = $this->getSettings();

        if (! $this->verifyFeedAccess($request, $settings)) {
            return response('Forbidden. Valid feed token required.', 403, [
                'Content-Type' => 'text/plain; charset=UTF-8',
                'X-Robots-Tag' => 'noindex, nofollow',
            ]);
        }

        $items = $settings['feed_enabled'] ? $this->buildFeedItems($settings, onlySynced: true) : [];
        $this->recordFetchStat($request, 'xml', count($items));

        $storefrontUrl = $this->cleanXmlText(rtrim($settings['storefront_url'], '/'));
        $xml = new \XMLWriter;
        $xml->openMemory();
        $xml->startDocument('1.0', 'UTF-8');
        $xml->setIndent(true);
        $xml->setIndentString('  ');

        $xml->startElement('rss');
        $xml->writeAttribute('version', '2.0');
        $xml->writeAttribute('xmlns:g', 'http://base.google.com/ns/1.0');

        $xml->startElement('channel');
        $xml->writeElement('title', 'Alfa Energy Tech — Official Meta Product Catalog');
        $xml->writeElement('link', $storefrontUrl);
        $xml->writeElement('description', 'Auto-synced live product, stock & LKR pricing feed for Meta Commerce Manager (Facebook & Instagram).');
        $xml->writeElement('lastBuildDate', now()->toRfc2822String());

        foreach ($items as $item) {
            $xml->startElement('item');
            $xml->writeElement('g:id', $this->cleanXmlText($item['id']));
            $xml->writeElement('g:title', $this->cleanXmlText($item['title']));
            $xml->writeElement('g:description', $this->cleanXmlText($item['description']));
            $xml->writeElement('g:link', $this->cleanXmlText($item['link']));
            $xml->writeElement('g:image_link', $this->cleanXmlText($item['image_link']));

            foreach (array_slice($item['additional_image_links'], 0, 10) as $extraImg) {
                $xml->writeElement('g:additional_image_link', $this->cleanXmlText($extraImg));
            }

            $xml->writeElement('g:brand', $this->cleanXmlText($item['brand']));
            $xml->writeElement('g:condition', $this->cleanXmlText($item['condition']));
            $xml->writeElement('g:availability', $this->cleanXmlText($item['availability']));
            $xml->writeElement('g:inventory', (string) $item['inventory']);
            $xml->writeElement('g:price', $this->cleanXmlText($item['price']));

            if (! empty($item['sale_price'])) {
                $xml->writeElement('g:sale_price', $this->cleanXmlText($item['sale_price']));
            }

            if (! empty($item['google_product_category'])) {
                $xml->writeElement('g:google_product_category', $this->cleanXmlText($item['google_product_category']));
            }

            if (! empty($item['fb_product_category'])) {
                $xml->writeElement('g:fb_product_category', $this->cleanXmlText($item['fb_product_category']));
            }

            if (! empty($item['product_type'])) {
                $xml->writeElement('g:product_type', $this->cleanXmlText($item['product_type']));
            }

            if (! empty($item['custom_label_0'])) {
                $xml->writeElement('g:custom_label_0', $this->cleanXmlText($item['custom_label_0']));
            }

            $xml->writeElement('g:identifier_exists', 'no');
            $xml->endElement(); // item
        }

        $xml->endElement(); // channel
        $xml->endElement(); // rss
        $xml->endDocument();

        return response($xml->outputMemory(), 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
            'Cache-Control' => 'no-cache, no-store, must-revalidate, max-age=0',
            'X-Robots-Tag' => 'noindex, nofollow',
        ]);
    }

    public function csv(Request $request): StreamedResponse|Response
    {
        $settings = $this->getSettings();

        if (! $this->verifyFeedAccess($request, $settings)) {
            return response('Forbidden. Valid feed token required.', 403, [
                'Content-Type' => 'text/plain; charset=UTF-8',
                'X-Robots-Tag' => 'noindex, nofollow',
            ]);
        }

        $items = $settings['feed_enabled'] ? $this->buildFeedItems($settings, onlySynced: true) : [];
        $this->recordFetchStat($request, 'csv', count($items));

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'inline; filename="alfa-meta-catalog.csv"',
            'Cache-Control' => 'no-cache, no-store, must-revalidate, max-age=0',
            'X-Robots-Tag' => 'noindex, nofollow',
        ];

        $columns = [
            'id',
            'title',
            'description',
            'availability',
            'condition',
            'price',
            'sale_price',
            'link',
            'image_link',
            'additional_image_link',
            'brand',
            'inventory',
            'google_product_category',
            'fb_product_category',
            'product_type',
            'custom_label_0',
            'identifier_exists',
        ];

        return response()->stream(function () use ($items, $columns) {
            $out = fopen('php://output', 'w');
            // UTF-8 BOM for clean Excel compatibility
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, $columns);

            foreach ($items as $item) {
                fputcsv($out, [
                    $this->csvSafe($item['id']),
                    $this->csvSafe($item['title']),
                    $this->csvSafe($item['description']),
                    $this->csvSafe($item['availability']),
                    $this->csvSafe($item['condition']),
                    $this->csvSafe($item['price']),
                    $this->csvSafe($item['sale_price'] ?? ''),
                    $this->csvSafe($item['link']),
                    $this->csvSafe($item['image_link']),
                    $this->csvSafe(implode(',', array_slice($item['additional_image_links'], 0, 10))),
                    $this->csvSafe($item['brand']),
                    (int) $item['inventory'],
                    $this->csvSafe($item['google_product_category']),
                    $this->csvSafe($item['fb_product_category']),
                    $this->csvSafe($item['product_type']),
                    $this->csvSafe($item['custom_label_0']),
                    'no',
                ]);
            }

            fclose($out);
        }, 200, $headers);
    }

    /* =========================================================================
       ADMIN PRO CONTROL PANEL ENDPOINTS (auth:sanctum + staff RBAC)
       ========================================================================= */

    public function adminOverview(Request $request): JsonResponse
    {
        $user = $request->user();
        $canManageSettings = $user && ($user->hasRole('owner') || $user->can('settings.manage'));

        $settings = $this->getSettings();
        $stats = SiteSetting::getValue(self::STATS_KEY, []);
        $allEvaluated = $this->buildFeedItems($settings, onlySynced: false);

        $syncedCount = 0;
        $inStockCount = 0;
        $outOfStockCount = 0;
        $saleCount = 0;
        $excludedCount = 0;
        $issueCount = 0;

        foreach ($allEvaluated as $row) {
            if ($row['will_sync']) {
                $syncedCount++;
                if ($row['availability'] === 'in stock') {
                    $inStockCount++;
                } elseif ($row['availability'] === 'out of stock') {
                    $outOfStockCount++;
                }
                if (! empty($row['sale_price'])) {
                    $saleCount++;
                }
            }
            if ($row['is_excluded'] || $row['is_category_excluded']) {
                $excludedCount++;
            }
            if (! empty($row['issues'])) {
                $issueCount++;
            }
        }

        // Only expose secret feed token & token-bearing URLs to Owner / settings.manage staff
        $hasToken = ! empty($settings['protect_with_token']) && ! empty($settings['feed_token']);
        $querySuffix = ($hasToken && $canManageSettings)
            ? '?token='.urlencode($settings['feed_token'])
            : '';

        $xmlUrl = url('/api/v1/feeds/meta-catalog.xml').$querySuffix;
        $csvUrl = url('/api/v1/feeds/meta-catalog.csv').$querySuffix;

        $safeSettings = $settings;
        if (! $canManageSettings) {
            $safeSettings['feed_token'] = $hasToken ? '********' : '';
        }

        $categories = Category::orderBy('sort_order')
            ->withCount('products')
            ->get()
            ->map(function (Category $cat) use ($settings) {
                $mapping = $settings['category_mappings'][$cat->id] ?? [];

                return [
                    'id' => $cat->id,
                    'name' => $cat->name,
                    'slug' => $cat->slug,
                    'products_count' => $cat->products_count,
                    'excluded' => in_array($cat->id, $settings['excluded_category_ids'], true),
                    'google_category' => $mapping['google_category'] ?? '',
                    'fb_category' => $mapping['fb_category'] ?? '',
                ];
            });

        return response()->json([
            'settings' => $safeSettings,
            'can_manage_settings' => $canManageSettings,
            'urls' => [
                'xml' => $xmlUrl,
                'csv' => $csvUrl,
                'xml_public' => url('/api/v1/feeds/meta-catalog.xml'),
                'csv_public' => url('/api/v1/feeds/meta-catalog.csv'),
            ],
            'stats' => [
                'total_products' => count($allEvaluated),
                'synced_count' => $syncedCount,
                'in_stock_count' => $inStockCount,
                'out_of_stock_count' => $outOfStockCount,
                'sale_count' => $saleCount,
                'excluded_count' => $excludedCount,
                'issue_count' => $issueCount,
                'last_fetch' => is_array($stats) ? $stats : null,
            ],
            'categories' => $categories,
            'products' => $allEvaluated,
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $data = $request->validate([
            'feed_enabled' => ['required', 'boolean'],
            'storefront_url' => ['required', 'url', 'regex:/^https?:\/\//i', 'max:255'],
            'default_brand' => ['required', 'string', 'max:100'],
            'currency' => ['required', 'string', 'regex:/^[A-Za-z]{3}$/'],
            'condition' => ['required', 'in:new,refurbished,used'],
            'id_source' => ['required', 'in:sku,legacy_wp_id,id'],
            'include_out_of_stock' => ['required', 'boolean'],
            'require_image' => ['required', 'boolean'],
            'require_price' => ['required', 'boolean'],
            'default_stock_quantity' => ['required', 'integer', 'min:0', 'max:100000'],
            'default_google_category' => ['nullable', 'string', 'max:255'],
            'default_fb_category' => ['nullable', 'string', 'max:255'],
            'excluded_category_ids' => ['array'],
            'excluded_category_ids.*' => ['integer'],
            'excluded_product_ids' => ['array'],
            'excluded_product_ids.*' => ['integer'],
            'category_mappings' => ['array'],
            'category_mappings.*.google_category' => ['nullable', 'string', 'max:255'],
            'category_mappings.*.fb_category' => ['nullable', 'string', 'max:255'],
            'protect_with_token' => ['required', 'boolean'],
            'append_utm' => ['required', 'boolean'],
            'utm_source' => ['nullable', 'string', 'max:64', 'regex:/^[a-zA-Z0-9_\-\.]*$/'],
            'utm_medium' => ['nullable', 'string', 'max:64', 'regex:/^[a-zA-Z0-9_\-\.]*$/'],
            'utm_campaign' => ['nullable', 'string', 'max:64', 'regex:/^[a-zA-Z0-9_\-\.]*$/'],
        ]);

        // Sanitize nested category_mappings strictly by integer key
        $cleanMappings = [];
        foreach (($data['category_mappings'] ?? []) as $catId => $map) {
            if (! is_numeric($catId) || ! is_array($map)) {
                continue;
            }
            $gCat = $this->cleanXmlText(trim((string) ($map['google_category'] ?? '')));
            $fCat = $this->cleanXmlText(trim((string) ($map['fb_category'] ?? '')));
            if ($gCat !== '' || $fCat !== '') {
                $cleanMappings[(int) $catId] = [
                    'google_category' => Str::limit($gCat, 255, ''),
                    'fb_category' => Str::limit($fCat, 255, ''),
                ];
            }
        }

        $current = $this->getSettings();
        $data['storefront_url'] = rtrim($data['storefront_url'], '/');
        $data['default_brand'] = $this->cleanXmlText(trim($data['default_brand']));
        $data['currency'] = strtoupper($data['currency']);
        $data['default_google_category'] = $this->cleanXmlText(trim((string) ($data['default_google_category'] ?? '')));
        $data['default_fb_category'] = $this->cleanXmlText(trim((string) ($data['default_fb_category'] ?? '')));
        $data['excluded_category_ids'] = array_values(array_unique(array_map('intval', $data['excluded_category_ids'] ?? [])));
        $data['excluded_product_ids'] = array_values(array_unique(array_map('intval', $data['excluded_product_ids'] ?? [])));
        $data['category_mappings'] = $cleanMappings;
        $data['feed_token'] = $current['feed_token'] ?? '';
        $data['product_overrides'] = $current['product_overrides'] ?? [];

        if ($data['protect_with_token'] && empty($data['feed_token'])) {
            $data['feed_token'] = Str::random(40);
        }

        $merged = array_merge($current, $data);
        SiteSetting::setValue(self::SETTING_KEY, $merged, 'integrations');

        AuditLog::record(
            'meta_feed.settings_updated',
            'site_setting',
            self::SETTING_KEY,
            null,
            [
                'feed_enabled' => $merged['feed_enabled'],
                'excluded_products' => count($merged['excluded_product_ids']),
                'excluded_categories' => count($merged['excluded_category_ids']),
                'protect_with_token' => $merged['protect_with_token'],
            ],
            $request->user(),
            $request
        );

        return response()->json([
            'message' => 'Meta / Facebook Catalog Feed settings saved.',
            'settings' => $merged,
        ]);
    }

    public function toggleProduct(Request $request, int $productId): JsonResponse
    {
        $product = Product::findOrFail($productId);
        $settings = $this->getSettings();
        $excluded = array_values(array_unique(array_map('intval', $settings['excluded_product_ids'] ?? [])));

        if (in_array($product->id, $excluded, true)) {
            $excluded = array_values(array_diff($excluded, [$product->id]));
            $included = true;
        } else {
            $excluded[] = $product->id;
            $included = false;
        }

        $settings['excluded_product_ids'] = $excluded;
        SiteSetting::setValue(self::SETTING_KEY, $settings, 'integrations');

        AuditLog::record(
            $included ? 'meta_feed.product_included' : 'meta_feed.product_excluded',
            'product',
            $product->id,
            null,
            ['sku' => $product->sku, 'name' => $product->name],
            $request->user(),
            $request
        );

        return response()->json([
            'message' => $included
                ? "\"{$product->name}\" added back to Facebook Catalog feed."
                : "\"{$product->name}\" excluded from Facebook Catalog feed.",
            'included' => $included,
            'excluded_product_ids' => $excluded,
        ]);
    }

    public function bulkToggle(Request $request): JsonResponse
    {
        $data = $request->validate([
            'action' => ['required', 'in:include_all,exclude_out_of_stock,include_ids,exclude_ids'],
            'product_ids' => ['array'],
            'product_ids.*' => ['integer'],
        ]);

        $settings = $this->getSettings();
        $excluded = array_values(array_unique(array_map('intval', $settings['excluded_product_ids'] ?? [])));

        switch ($data['action']) {
            case 'include_all':
                $excluded = [];
                $msg = 'All active products included in Facebook Catalog feed.';
                break;

            case 'exclude_out_of_stock':
                $oosIds = Product::where(function ($q) {
                    $q->whereIn('stock_status', ['outofstock', 'out_of_stock'])
                        ->orWhere(function ($sub) {
                            $sub->where('manage_stock', true)->where('stock_quantity', '<=', 0);
                        });
                })->pluck('id')->map(fn ($id) => (int) $id)->all();
                $excluded = array_values(array_unique(array_merge($excluded, $oosIds)));
                $msg = count($oosIds).' out-of-stock product(s) excluded from Facebook Catalog feed.';
                break;

            case 'include_ids':
                $ids = array_map('intval', $data['product_ids'] ?? []);
                $excluded = array_values(array_diff($excluded, $ids));
                $msg = count($ids).' selected product(s) included in Facebook Catalog feed.';
                break;

            case 'exclude_ids':
                $ids = array_map('intval', $data['product_ids'] ?? []);
                $excluded = array_values(array_unique(array_merge($excluded, $ids)));
                $msg = count($ids).' selected product(s) excluded from Facebook Catalog feed.';
                break;
        }

        $settings['excluded_product_ids'] = $excluded;
        SiteSetting::setValue(self::SETTING_KEY, $settings, 'integrations');

        AuditLog::record(
            'meta_feed.bulk_toggle',
            'site_setting',
            self::SETTING_KEY,
            null,
            ['action' => $data['action'], 'excluded_total' => count($excluded)],
            $request->user(),
            $request
        );

        return response()->json([
            'message' => $msg,
            'excluded_product_ids' => $excluded,
        ]);
    }

    public function regenerateToken(Request $request): JsonResponse
    {
        $settings = $this->getSettings();
        $settings['feed_token'] = Str::random(40);
        $settings['protect_with_token'] = true;
        SiteSetting::setValue(self::SETTING_KEY, $settings, 'integrations');

        AuditLog::record(
            'meta_feed.token_regenerated',
            'site_setting',
            self::SETTING_KEY,
            null,
            null,
            $request->user(),
            $request
        );

        return response()->json([
            'message' => 'New private feed token generated. Update your scheduled feed URL in Meta Commerce Manager.',
            'feed_token' => $settings['feed_token'],
        ]);
    }

    /* =========================================================================
       INTERNAL HELPERS
       ========================================================================= */

    private function verifyFeedAccess(Request $request, array $settings): bool
    {
        if (empty($settings['protect_with_token'])) {
            return true;
        }

        $expected = (string) ($settings['feed_token'] ?? '');
        if ($expected === '') {
            return true;
        }

        $provided = (string) $request->query('token', '');

        return hash_equals($expected, $provided);
    }

    private function recordFetchStat(Request $request, string $format, int $itemCount): void
    {
        try {
            $prev = SiteSetting::getValue(self::STATS_KEY, []);
            $prev = is_array($prev) ? $prev : [];
            $upperFormat = strtoupper($format);

            // Throttle DB writes to avoid write amplification during rapid bursts
            $lastAt = isset($prev['last_fetched_at']) ? strtotime((string) $prev['last_fetched_at']) : 0;
            if ($lastAt && (time() - $lastAt) < 30 && ($prev['last_format'] ?? '') === $upperFormat && (int) ($prev['last_item_count'] ?? -1) === $itemCount) {
                return;
            }

            SiteSetting::setValue(self::STATS_KEY, [
                'last_fetched_at' => now()->toIso8601String(),
                'last_format' => $upperFormat,
                'last_item_count' => $itemCount,
                'last_ip' => $request->ip(),
                'last_user_agent' => Str::limit($this->cleanXmlText((string) $request->userAgent()), 140),
                'total_fetches' => ((int) ($prev['total_fetches'] ?? 0)) + 1,
            ], 'integrations');
        } catch (\Throwable) {
            // Never fail a live Meta crawl because of telemetry logging
        }
    }

    private function cleanXmlText(string $value): string
    {
        // Strip illegal XML 1.0 ASCII control characters (keeps tab/LF/CR)
        return (string) preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value);
    }

    private function csvSafe(string $value): string
    {
        $clean = $this->cleanXmlText($value);
        // Prevent CSV / Excel formula injection (CWE-1236)
        if ($clean !== '' && in_array($clean[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'".$clean;
        }

        return $clean;
    }

    private function buildFeedItems(array $settings, bool $onlySynced = true): array
    {
        $products = Product::with(['category', 'brand'])
            ->where('is_active', true)
            ->orderBy('id')
            ->get();

        $excludedProductIds = array_map('intval', $settings['excluded_product_ids'] ?? []);
        $excludedCategoryIds = array_map('intval', $settings['excluded_category_ids'] ?? []);
        $catMappings = is_array($settings['category_mappings'] ?? null) ? $settings['category_mappings'] : [];
        $currency = strtoupper((string) ($settings['currency'] ?? 'LKR'));
        $storefrontBase = rtrim((string) ($settings['storefront_url'] ?? 'https://new.alfa.lk'), '/');
        $defaultBrand = (string) ($settings['default_brand'] ?? 'Alfa Energy Tech');
        $defaultQty = max(0, (int) ($settings['default_stock_quantity'] ?? 10));
        $condition = (string) ($settings['condition'] ?? 'new');
        $isProduction = app()->environment('production');

        $seenIds = [];
        $results = [];

        foreach ($products as $product) {
            $issues = [];
            $isExcluded = in_array((int) $product->id, $excludedProductIds, true);
            $isCategoryExcluded = $product->category_id !== null && in_array((int) $product->category_id, $excludedCategoryIds, true);

            $rawSku = trim((string) ($product->sku ?? ''));
            $idSource = (string) ($settings['id_source'] ?? 'sku');
            if ($idSource === 'legacy_wp_id') {
                if (! empty($product->legacy_wp_id)) {
                    $metaId = (string) $product->legacy_wp_id;
                } elseif ($rawSku !== '') {
                    $metaId = $this->cleanXmlText($rawSku);
                    $issues[] = 'Missing legacy WordPress ID (using SKU fallback)';
                } else {
                    $metaId = 'ALFA-'.$product->id;
                    $issues[] = 'Missing legacy WordPress ID (using ALFA-'.$product->id.')';
                }
            } elseif ($idSource === 'sku' && $rawSku !== '') {
                $metaId = $this->cleanXmlText($rawSku);
            } else {
                $metaId = 'ALFA-'.$product->id;
            }

            // Detect and safely deduplicate duplicate SKU / Meta IDs so Meta never rejects the feed
            $idKey = strtolower($metaId);
            if (isset($seenIds[$idKey])) {
                $issues[] = "Duplicate Meta ID/SKU \"{$metaId}\" — auto-suffixed to avoid Meta conflict";
                $metaId = $metaId.'-'.$product->id;
                $idKey = strtolower($metaId);
            }
            $seenIds[$idKey] = true;

            if ($idSource === 'sku' && $rawSku === '') {
                $issues[] = 'Missing SKU (using ALFA-'.$product->id.')';
            }

            $title = Str::limit($this->cleanXmlText(trim(strip_tags((string) $product->name))), 200, '');
            if ($title === '') {
                $issues[] = 'Missing product title';
            }

            $rawDesc = $product->short_description ?: $product->description ?: '';
            $desc = $this->cleanXmlText(trim((string) preg_replace('/\s+/', ' ', html_entity_decode(strip_tags((string) $rawDesc), ENT_QUOTES | ENT_HTML5, 'UTF-8'))));
            if ($desc === '') {
                $desc = $title.($product->warranty ? ' — Warranty: '.$product->warranty : '');
                $issues[] = 'Using fallback description (add short description for better ad quality)';
            }
            $desc = Str::limit($desc, 4900, '...');

            $priceVal = (float) $product->price;
            $saleVal = $product->sale_price !== null ? (float) $product->sale_price : 0.0;
            $hasValidPrice = $priceVal > 0;
            if (! $hasValidPrice) {
                $issues[] = 'Missing or zero price';
            }

            if ($saleVal > 0 && $saleVal >= $priceVal) {
                $issues[] = 'Sale price must be lower than regular price (sale price ignored in feed)';
            }

            $priceStr = number_format($priceVal, 2, '.', '').' '.$currency;
            $salePriceStr = ($saleVal > 0 && $saleVal < $priceVal)
                ? number_format($saleVal, 2, '.', '').' '.$currency
                : null;

            // Match BOTH WooCommerce/Laravel format (instock/outofstock/onbackorder) & underscored fallback
            $normalizedStatus = strtolower(trim((string) $product->stock_status));
            $isOutOfStock = in_array($normalizedStatus, ['outofstock', 'out_of_stock'], true)
                || ($product->manage_stock && (int) $product->stock_quantity <= 0);
            $isBackorder = ! $isOutOfStock && in_array($normalizedStatus, ['onbackorder', 'on_backorder'], true);

            if ($isOutOfStock) {
                $availability = 'out of stock';
                $inventory = 0;
            } elseif ($isBackorder) {
                $availability = 'available for order';
                $inventory = $product->manage_stock ? max(0, (int) $product->stock_quantity) : $defaultQty;
            } else {
                $availability = 'in stock';
                $inventory = $product->manage_stock ? max(1, (int) $product->stock_quantity) : $defaultQty;
            }

            $primaryImg = $this->absoluteMediaUrl($product->primary_image);
            if (! $primaryImg) {
                $issues[] = 'Missing primary product image';
            } elseif ($isProduction && str_starts_with($primaryImg, 'http://')) {
                $issues[] = 'Image URL uses HTTP instead of HTTPS (Meta prefers HTTPS)';
            }

            $extraImages = [];
            if (is_array($product->gallery)) {
                foreach ($product->gallery as $gImg) {
                    $abs = $this->absoluteMediaUrl(is_string($gImg) ? $gImg : null);
                    if ($abs && $abs !== $primaryImg && ! in_array($abs, $extraImages, true)) {
                        $extraImages[] = $abs;
                    }
                }
            }

            $link = $storefrontBase.'/product/'.rawurlencode((string) $product->slug);
            if (! empty($settings['append_utm'])) {
                $utm = http_build_query(array_filter([
                    'utm_source' => $settings['utm_source'] ?? 'facebook_catalog',
                    'utm_medium' => $settings['utm_medium'] ?? 'social',
                    'utm_campaign' => $settings['utm_campaign'] ?? 'meta_scheduled_feed',
                ]));
                if ($utm !== '') {
                    $link .= '?'.$utm;
                }
            }

            $catMap = $product->category_id ? ($catMappings[$product->category_id] ?? []) : [];
            $googleCat = trim((string) ($catMap['google_category'] ?? '')) ?: (string) ($settings['default_google_category'] ?? '');
            $fbCat = trim((string) ($catMap['fb_category'] ?? '')) ?: (string) ($settings['default_fb_category'] ?? '');
            $brandName = $product->brand?->name ?: $defaultBrand;
            $productType = $product->category?->name ?: '';

            // Blocking validation rules
            $blocked = $isExcluded || $isCategoryExcluded;
            if (! $settings['include_out_of_stock'] && $isOutOfStock) {
                $blocked = true;
            }
            if (! empty($settings['require_image']) && ! $primaryImg) {
                $blocked = true;
            }
            if (! empty($settings['require_price']) && ! $hasValidPrice) {
                $blocked = true;
            }

            $willSync = (bool) $settings['feed_enabled'] && ! $blocked;

            if ($onlySynced && ! $willSync) {
                continue;
            }

            $results[] = [
                'product_id' => $product->id,
                'sku' => $product->sku,
                'slug' => $product->slug,
                'id' => $metaId,
                'title' => $title,
                'description' => $desc,
                'link' => $link,
                'image_link' => $primaryImg ?? '',
                'additional_image_links' => $extraImages,
                'brand' => $brandName,
                'condition' => $condition,
                'availability' => $availability,
                'stock_status' => $product->stock_status,
                'manage_stock' => (bool) $product->manage_stock,
                'stock_quantity' => (int) $product->stock_quantity,
                'inventory' => $inventory,
                'price_numeric' => $priceVal,
                'sale_price_numeric' => $saleVal > 0 ? $saleVal : null,
                'price' => $priceStr,
                'sale_price' => $salePriceStr,
                'google_product_category' => $googleCat,
                'fb_product_category' => $fbCat,
                'product_type' => $productType,
                'category_id' => $product->category_id,
                'custom_label_0' => $product->is_featured ? 'featured' : 'standard',
                'is_featured' => (bool) $product->is_featured,
                'is_excluded' => $isExcluded,
                'is_category_excluded' => $isCategoryExcluded,
                'will_sync' => $willSync,
                'issues' => $issues,
                'updated_at' => $product->updated_at?->toIso8601String(),
            ];
        }

        return $results;
    }

    private function absoluteMediaUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }
        $clean = trim($path);
        if ($clean === '') {
            return null;
        }
        if (str_starts_with($clean, 'http://') || str_starts_with($clean, 'https://')) {
            return $clean;
        }

        return url(str_starts_with($clean, '/') ? $clean : '/'.$clean);
    }
}
