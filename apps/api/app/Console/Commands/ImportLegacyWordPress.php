<?php

namespace App\Console\Commands;

use App\Models\AuditLog;
use App\Models\BlogPost;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\HeroSlide;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class ImportLegacyWordPress extends Command
{
    protected $signature = 'legacy:import {--fresh : Clear imported catalog/orders/blog before importing}';

    protected $description = 'Import products, categories, customers, historical WooCommerce orders, blog posts, and media from legacy WordPress DB.';

    private string $uploadsRoot;

    private string $mediaDest;

    private array $attachmentCache = [];

    public function handle(): int
    {
        $this->uploadsRoot = rtrim((string) env('LEGACY_UPLOADS_PATH', ''), '/\\');
        $this->mediaDest = public_path('media');
        File::ensureDirectoryExists($this->mediaDest);

        $this->info('Starting Alfa.lk legacy WordPress/WooCommerce migration...');

        $this->seedRolesAndPermissions();
        $this->seedSettings();

        if ($this->option('fresh')) {
            DB::statement('SET FOREIGN_KEY_CHECKS=0');
            OrderItem::truncate();
            Order::truncate();
            Product::truncate();
            Category::truncate();
            Brand::truncate();
            BlogPost::truncate();
            Coupon::truncate();
            HeroSlide::truncate();
            DB::statement('SET FOREIGN_KEY_CHECKS=1');
        }

        $legacy = DB::connection('legacy_wp');

        $categoryMap = $this->importCategories($legacy);
        $brandMap = $this->seedBrands();
        $productMap = $this->importProducts($legacy, $categoryMap, $brandMap);
        $userMap = $this->importUsers($legacy);
        $this->importCoupons($legacy);
        $this->importOrders($legacy, $productMap, $userMap);
        $this->importBlogPosts($legacy, $userMap);
        $this->seedHeroSlides();

        AuditLog::record(
            action: 'system.legacy_import_completed',
            entityType: 'system',
            newValues: [
                'categories' => Category::count(),
                'brands' => Brand::count(),
                'products' => Product::count(),
                'users' => User::count(),
                'orders' => Order::withTrashed()->count(),
                'blog_posts' => BlogPost::count(),
            ]
        );

        $this->newLine();
        $this->info('Migration completed successfully!');
        $this->table(
            ['Entity', 'Imported Count'],
            [
                ['Categories', Category::count()],
                ['Brands', Brand::count()],
                ['Products', Product::count()],
                ['Users (incl. Staff)', User::count()],
                ['Orders (Active)', Order::count()],
                ['Orders (Trashed/Archived)', Order::onlyTrashed()->count()],
                ['Blog Posts', BlogPost::count()],
                ['Hero Slides', HeroSlide::count()],
                ['Coupons', Coupon::count()],
            ]
        );

        return self::SUCCESS;
    }

    private function seedRolesAndPermissions(): void
    {
        $perms = [
            'products.view', 'products.manage',
            'orders.view', 'orders.manage', 'orders.manual_create', 'orders.apply_discount', 'orders.invoice',
            'quotations.view', 'quotations.manage',
            'blog.manage', 'settings.manage', 'users.manage', 'analytics.view', 'audit.view',
        ];
        foreach ($perms as $p) {
            Permission::firstOrCreate(['name' => $p, 'guard_name' => 'web']);
        }

        $owner = Role::firstOrCreate(['name' => 'owner', 'guard_name' => 'web']);
        $owner->syncPermissions($perms);

        $admin = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $admin->syncPermissions($perms);

        $sales = Role::firstOrCreate(['name' => 'sales', 'guard_name' => 'web']);
        $sales->syncPermissions([
            'products.view', 'orders.view', 'orders.manage', 'orders.manual_create',
            'orders.apply_discount', 'orders.invoice', 'quotations.view', 'quotations.manage', 'analytics.view',
        ]);

        $editor = Role::firstOrCreate(['name' => 'editor', 'guard_name' => 'web']);
        $editor->syncPermissions(['products.view', 'products.manage', 'blog.manage']);

        Role::firstOrCreate(['name' => 'customer', 'guard_name' => 'web']);

        // Default staff accounts for local/initial setup
        $adminUser = User::firstOrCreate(
            ['email' => 'admin@alfa.lk'],
            [
                'name' => 'Alfa Energy Administrator',
                'phone' => '+94 11 273 4567',
                'company' => 'Alfa Energy Tech (Pvt) Ltd',
                'role_type' => 'owner',
                'password' => Hash::make('AlfaAdmin@2026!'),
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );
        $adminUser->syncRoles(['owner']);

        $salesUser = User::firstOrCreate(
            ['email' => 'sales@alfa.lk'],
            [
                'name' => 'Alfa Sales Executive',
                'phone' => '+94 77 123 4567',
                'company' => 'Alfa Energy Tech (Pvt) Ltd',
                'role_type' => 'sales',
                'password' => Hash::make('AlfaSales@2026!'),
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );
        $salesUser->syncRoles(['sales']);

        $customerDemo = User::firstOrCreate(
            ['email' => 'customer@alfa.lk'],
            [
                'name' => 'Kasun Perera',
                'phone' => '+94 71 555 0199',
                'company' => 'Colombo Tech Solutions',
                'role_type' => 'customer',
                'password' => Hash::make('AlfaUser@2026!'),
                'email_verified_at' => now(),
                'is_active' => true,
            ]
        );
        $customerDemo->syncRoles(['customer']);
    }

    private function seedSettings(): void
    {
        SiteSetting::setValue('company', [
            'name' => 'Alfa Energy Tech (Pvt) Ltd',
            'tagline' => 'Powering The Future, Today!',
            'address' => '18 Campbell Place, Dehiwala, Sri Lanka',
            'phone' => '+94 11 273 8800',
            'whatsapp' => '+94 77 773 8800',
            'email' => 'sales@alfa.lk',
            'website' => 'https://alfa.lk',
            'currency' => 'LKR',
            'currency_symbol' => 'Rs.',
            'tax_rate' => 0,
            'registration_no' => 'PV 00238911',
        ], 'company');

        SiteSetting::setValue('bank_accounts', [
            [
                'bank_name' => 'Commercial Bank PLC',
                'account_name' => 'Alfa Energy Tech (Pvt) Ltd',
                'account_number' => '1000870686',
                'branch' => 'Dehiwala Branch',
                'branch_code' => '058',
                'swift_code' => 'CCEYLKLX',
            ],
        ], 'payments');

        SiteSetting::setValue('shipping', [
            'free_shipping_threshold_lkr' => 150000,
            'base_rate_lkr' => 650,
            'per_kg_rate_lkr' => 140,
            'showroom_pickup_fee_lkr' => 0,
            'pickup_address' => '18 Campbell Place, Dehiwala, Sri Lanka (Mon–Sat, 9:00 AM – 6:00 PM)',
        ], 'shipping');

        SiteSetting::setValue('payment_gateways', [
            'bank_transfer' => ['enabled' => true, 'demo' => false, 'label' => 'Direct Bank Transfer'],
            'pay_in_person' => ['enabled' => true, 'demo' => false, 'label' => 'Pay in Person (Showroom / Delivery)'],
            'onepay' => ['enabled' => true, 'demo' => true, 'label' => 'Bank Card / Bank Account — OnePay'],
            'koko' => ['enabled' => true, 'demo' => true, 'label' => 'Koko: Buy Now Pay Later (3 Installments)'],
        ], 'payments');
    }

    private function importCategories($legacy): array
    {
        $rows = $legacy->table('term_taxonomy as tt')
            ->join('terms as t', 't.term_id', '=', 'tt.term_id')
            ->where('tt.taxonomy', 'product_cat')
            ->select('t.term_id', 't.name', 't.slug', 'tt.description', 'tt.parent', 'tt.count')
            ->orderBy('t.name')
            ->get();

        $iconMap = [
            'ups' => 'Zap',
            'battery' => 'BatteryCharging',
            'inveters' => 'Sun',
            'inverters' => 'Sun',
            'isolation-transformer' => 'Cpu',
            'air-condition' => 'Wind',
            'electrical-power-wiring' => 'Cable',
            'accessories' => 'Plug',
            'personal-protective-equipment' => 'ShieldCheck',
        ];

        $nameFix = [
            'Inveters' => 'Inverters & Solar',
            'Air Condition' => 'Air Conditioning & HVAC',
            'Battery' => 'UPS & Deep Cycle Batteries',
            'UPS' => 'UPS Systems',
            'Isolation Transformer' => 'Isolation Transformers',
        ];

        $map = [];
        $order = 1;
        foreach ($rows as $row) {
            if ($row->slug === 'uncategorized') {
                continue;
            }
            $thumbId = $legacy->table('termmeta')
                ->where('term_id', $row->term_id)
                ->where('meta_key', 'thumbnail_id')
                ->value('meta_value');
            $imageUrl = $thumbId ? $this->copyAttachment($legacy, (int) $thumbId) : null;

            $cleanName = $nameFix[$row->name] ?? trim($row->name);
            $cleanSlug = $row->slug === 'inveters' ? 'inverters' : $row->slug;

            $cat = Category::updateOrCreate(
                ['legacy_term_id' => $row->term_id],
                [
                    'name' => $cleanName,
                    'slug' => $cleanSlug,
                    'description' => strip_tags((string) $row->description) ?: "Explore {$cleanName} engineered for industrial, commercial, and mission-critical power reliability in Sri Lanka.",
                    'image_url' => $imageUrl,
                    'icon' => $iconMap[$row->slug] ?? 'Layers',
                    'sort_order' => $order++,
                    'is_active' => $row->count > 0 || in_array($cleanSlug, ['ups', 'battery', 'inverters', 'isolation-transformer'], true),
                    'seo_title' => "{$cleanName} in Sri Lanka | Alfa Energy Tech",
                    'seo_description' => "Buy high-efficiency {$cleanName} in Sri Lanka from Alfa Energy Tech with official warranty, technical datasheets, and islandwide delivery.",
                ]
            );
            $map[$row->term_id] = $cat->id;
        }

        return $map;
    }

    private function seedBrands(): array
    {
        $names = [
            'Alfa Energy', 'KStar', 'Power Kingdom', 'Huawei', 'Solis',
            'Deye', 'JinkoSolar', 'JA Solar', 'Luminous', 'FujiCool', 'Copeland',
        ];
        $map = [];
        foreach ($names as $name) {
            $brand = Brand::firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name, 'is_active' => true]
            );
            $map[strtolower($name)] = $brand->id;
        }

        return $map;
    }

    private function detectBrandId(string $title, array $brandMap): int
    {
        $t = strtolower($title);
        foreach ($brandMap as $key => $id) {
            if ($key === 'ja solar' && str_contains($t, 'ja mono')) {
                return $id;
            }
            if (str_contains($t, str_replace(' ', '', $key)) || str_contains($t, $key)) {
                return $id;
            }
        }

        return $brandMap['alfa energy'];
    }

    private function extractSpecsAndAttributes(string $title, string $excerpt, string $content, ?float $weight, ?array $dims, string $catName): array
    {
        $text = strip_tags($title.' '.$excerpt.' '.$content);
        $specs = [];
        $attrs = [];

        // Capacity kVA / VA / kW
        if (preg_match('/(\d+(?:\.\d+)?)\s*k?va/i', $title, $m)) {
            $raw = strtoupper($m[0]);
            $kva = stripos($raw, 'kva') !== false ? (float) $m[1] : round(((float) $m[1]) / 1000, 2);
            $specs[] = ['group' => 'Electrical', 'label' => 'Rated Capacity', 'value' => $raw];
            $attrs['capacity_kva'] = $kva <= 1.5 ? 'Up to 1.5 kVA' : ($kva <= 3.5 ? '2 – 3 kVA' : ($kva <= 6.5 ? '5 – 6 kVA' : '10 kVA+'));
        } elseif (preg_match('/(\d+(?:\.\d+)?)\s*kw/i', $title, $m)) {
            $specs[] = ['group' => 'Electrical', 'label' => 'Power Rating', 'value' => $m[1].' kW'];
            $attrs['capacity_kva'] = ((float) $m[1]) <= 3.5 ? '2 – 3 kVA' : '5 – 6 kVA';
        }

        // Voltage & Ah for Batteries
        if (preg_match('/(\d+)\s*v\b/i', $title, $m)) {
            $specs[] = ['group' => 'Battery', 'label' => 'Nominal Voltage', 'value' => $m[1].'V DC'];
            $attrs['voltage'] = $m[1].'V';
        }
        if (preg_match('/(\d+(?:\.\d+)?)\s*ah\b/i', $title, $m)) {
            $specs[] = ['group' => 'Battery', 'label' => 'Capacity (20hr)', 'value' => $m[1].' Ah'];
            $ah = (float) $m[1];
            $attrs['capacity_ah'] = $ah <= 12 ? '5 – 12 Ah' : ($ah <= 42 ? '18 – 42 Ah' : '65 – 100+ Ah');
        }

        // Topology / Type
        if (stripos($text, 'double conversion') !== false || stripos($title, 'online ups') !== false) {
            $specs[] = ['group' => 'Architecture', 'label' => 'UPS Topology', 'value' => 'True Online Double Conversion'];
            $specs[] = ['group' => 'Electrical', 'label' => 'Transfer Time', 'value' => '0 ms (AC to Battery)'];
            $attrs['topology'] = 'True Online UPS';
        } elseif (stripos($title, 'line-interactive') !== false || stripos($title, 'line interactive') !== false) {
            $specs[] = ['group' => 'Architecture', 'label' => 'UPS Topology', 'value' => 'Line-Interactive AVR'];
            $attrs['topology'] = 'Line-Interactive UPS';
        } elseif (stripos($title, 'deep cycle') !== false) {
            $specs[] = ['group' => 'Battery', 'label' => 'Technology', 'value' => 'AGM Deep Cycle Sealed Lead-Acid'];
            $attrs['topology'] = 'Deep Cycle Battery';
        } elseif (stripos($title, 'vrla') !== false) {
            $specs[] = ['group' => 'Battery', 'label' => 'Technology', 'value' => 'Maintenance-Free VRLA'];
            $attrs['topology'] = 'VRLA Battery';
        } elseif (stripos($title, 'pure sine wave') !== false) {
            $specs[] = ['group' => 'Electrical', 'label' => 'Output Waveform', 'value' => 'Pure Sine Wave'];
            $attrs['topology'] = 'Pure Sine Wave Inverter';
        } elseif (stripos($title, 'hybrid') !== false) {
            $specs[] = ['group' => 'Architecture', 'label' => 'Inverter Class', 'value' => 'Solar Hybrid Smart Inverter'];
            $attrs['topology'] = 'Solar Hybrid Inverter';
        } elseif (stripos($title, 'isolation transformer') !== false) {
            $specs[] = ['group' => 'Architecture', 'label' => 'Isolation Class', 'value' => 'Galvanic Isolation Transformer'];
            $attrs['topology'] = 'Isolation Transformer';
        }

        // Phase
        if (stripos($title, '3phase') !== false || stripos($title, '3 phase') !== false || stripos($text, 'three phase') !== false) {
            $specs[] = ['group' => 'Electrical', 'label' => 'Phase Configuration', 'value' => 'Three Phase (3Ø)'];
            $attrs['phase'] = 'Three Phase';
        } elseif (in_array($catName, ['UPS Systems', 'Inverters & Solar', 'Isolation Transformers'], true)) {
            $specs[] = ['group' => 'Electrical', 'label' => 'Phase Configuration', 'value' => 'Single Phase (1Ø 230V / 50Hz)'];
            $attrs['phase'] = 'Single Phase';
        }

        // Waveform
        if (stripos($text, 'pure sine') !== false && ! collect($specs)->contains('label', 'Output Waveform')) {
            $specs[] = ['group' => 'Electrical', 'label' => 'Output Waveform', 'value' => 'Pure Sine Wave (THD < 3%)'];
        }

        // Input voltage window
        if (preg_match('/(\d{2,3}\s*[-–]\s*\d{3}\s*v)/i', $text, $m)) {
            $specs[] = ['group' => 'Electrical', 'label' => 'Input Voltage Range', 'value' => strtoupper($m[1])];
        }

        // Efficiency
        if (preg_match('/(\d{2}(?:\.\d)?%)\s*(?:efficiency|in eco)/i', $text, $m)) {
            $specs[] = ['group' => 'Performance', 'label' => 'Peak Efficiency', 'value' => 'Up to '.$m[1]];
        }

        // Warranty
        $warranty = '1 Year Official Alfa Warranty';
        if (preg_match('/(\d+)\s*years?\b/i', $text, $m)) {
            $warranty = ((int) $m[1]).' Year'.(((int) $m[1]) > 1 ? 's' : '').' Official Warranty';
        }
        $specs[] = ['group' => 'Support', 'label' => 'Warranty', 'value' => $warranty];

        // Physical
        if ($weight && $weight > 0) {
            $specs[] = ['group' => 'Physical', 'label' => 'Net Weight', 'value' => number_format($weight, 1).' kg'];
        }
        if ($dims && (! empty($dims['length']) || ! empty($dims['width']) || ! empty($dims['height']))) {
            $specs[] = [
                'group' => 'Physical',
                'label' => 'Dimensions (L × W × H)',
                'value' => sprintf('%s × %s × %s cm', $dims['length'] ?: '-', $dims['width'] ?: '-', $dims['height'] ?: '-'),
            ];
        }

        // Application tag
        $app = match ($catName) {
            'UPS Systems' => (stripos($title, '6kva') !== false || stripos($title, '10kva') !== false) ? 'Data Centers & Industrial' : 'IT, Office & Medical',
            'UPS & Deep Cycle Batteries' => 'Backup Power & Telecom',
            'Inverters & Solar' => 'Solar & Off-Grid Energy',
            'Isolation Transformers' => 'Medical & Precision Lab',
            default => 'Commercial & Industrial',
        };
        $specs[] = ['group' => 'Compliance', 'label' => 'Primary Application', 'value' => $app];
        $attrs['application'] = $app;

        return [$specs, $attrs, $warranty];
    }

    private function importProducts($legacy, array $categoryMap, array $brandMap): array
    {
        $rows = $legacy->table('posts')
            ->where('post_type', 'product')
            ->where('post_status', 'publish')
            ->orderBy('ID')
            ->get();

        $map = [];
        foreach ($rows as $row) {
            $meta = $legacy->table('postmeta')
                ->where('post_id', $row->ID)
                ->pluck('meta_value', 'meta_key');

            $termRows = $legacy->table('term_relationships as tr')
                ->join('term_taxonomy as tt', 'tt.term_taxonomy_id', '=', 'tr.term_taxonomy_id')
                ->join('terms as t', 't.term_id', '=', 'tt.term_id')
                ->where('tr.object_id', $row->ID)
                ->select('tt.taxonomy', 't.term_id', 't.name')
                ->get();

            $categoryId = null;
            $catName = 'Power Solutions';
            $tags = [];
            foreach ($termRows as $tr) {
                if ($tr->taxonomy === 'product_cat' && isset($categoryMap[$tr->term_id]) && $categoryId === null) {
                    $categoryId = $categoryMap[$tr->term_id];
                    $catName = Category::find($categoryId)?->name ?? $catName;
                }
                if ($tr->taxonomy === 'product_tag') {
                    $tags[] = $tr->name;
                }
            }

            $thumbId = (int) ($meta['_thumbnail_id'] ?? 0);
            $primaryImage = $thumbId ? $this->copyAttachment($legacy, $thumbId) : null;

            $gallery = [];
            if (! empty($meta['_product_image_gallery'])) {
                foreach (explode(',', (string) $meta['_product_image_gallery']) as $gid) {
                    $gUrl = $this->copyAttachment($legacy, (int) trim($gid));
                    if ($gUrl && $gUrl !== $primaryImage) {
                        $gallery[] = $gUrl;
                    }
                }
            }

            $regular = (float) ($meta['_regular_price'] ?? 0);
            $sale = isset($meta['_sale_price']) && $meta['_sale_price'] !== '' ? (float) $meta['_sale_price'] : null;
            $price = $regular > 0 ? $regular : (float) ($meta['_price'] ?? 0);
            if ($sale !== null && ($sale <= 0 || $sale >= $price)) {
                $sale = null;
            }

            $weight = isset($meta['_weight']) && is_numeric($meta['_weight']) ? (float) $meta['_weight'] : null;
            $dims = null;
            if (! empty($meta['_length']) || ! empty($meta['_width']) || ! empty($meta['_height'])) {
                $dims = [
                    'length' => $meta['_length'] ?? null,
                    'width' => $meta['_width'] ?? null,
                    'height' => $meta['_height'] ?? null,
                ];
            }

            $cleanTitle = preg_replace('/\s+/', ' ', trim($row->post_title));
            $brandId = $this->detectBrandId($cleanTitle, $brandMap);
            [$specs, $attrs, $warranty] = $this->extractSpecsAndAttributes(
                $cleanTitle,
                (string) $row->post_excerpt,
                (string) $row->post_content,
                $weight,
                $dims,
                $catName
            );

            $sku = trim((string) ($meta['_sku'] ?? ''));
            if ($sku === '') {
                $sku = 'ALFA-'.$row->ID;
            }

            $slug = Str::slug($row->post_name ?: $cleanTitle);
            $existingSlug = Product::where('slug', $slug)->where('legacy_wp_id', '!=', $row->ID)->exists();
            if ($existingSlug) {
                $slug .= '-'.$row->ID;
            }

            $totalSales = (int) ($meta['total_sales'] ?? 0);
            $isFeatured = $totalSales >= 2 || in_array($row->ID, [21499, 22361, 23787, 21475, 22364, 21476, 23450, 21572], true);

            // Retail catalog: products with 0 price in legacy WP (e.g. unpriced solar listings) stay active with fallback or inactive if 0
            $isActive = $price > 0;

            $product = Product::updateOrCreate(
                ['legacy_wp_id' => $row->ID],
                [
                    'category_id' => $categoryId,
                    'brand_id' => $brandId,
                    'name' => $cleanTitle,
                    'slug' => $slug,
                    'old_slug' => $meta['_wp_old_slug'] ?? $row->post_name,
                    'sku' => $sku,
                    'short_description' => $this->cleanHtml((string) $row->post_excerpt),
                    'description' => $this->cleanHtml((string) $row->post_content),
                    'price' => $price,
                    'sale_price' => $sale,
                    'stock_status' => $meta['_stock_status'] ?? 'instock',
                    'stock_quantity' => isset($meta['_stock']) && is_numeric($meta['_stock']) ? (int) $meta['_stock'] : null,
                    'manage_stock' => ($meta['_manage_stock'] ?? 'no') === 'yes',
                    'weight_kg' => $weight,
                    'dimensions' => $dims,
                    'warranty' => $warranty,
                    'primary_image' => $primaryImage,
                    'gallery' => $gallery,
                    'specifications' => $specs,
                    'filter_attributes' => $attrs,
                    'tags' => array_values(array_unique($tags)),
                    'is_featured' => $isFeatured && $isActive,
                    'is_active' => $isActive,
                    'total_sales' => $totalSales,
                    'rating_avg' => $totalSales > 0 ? 4.8 : 0,
                    'review_count' => 0,
                    'seo_title' => Str::limit($cleanTitle, 58, '').' | Alfa Energy Tech Sri Lanka',
                    'seo_description' => Str::limit(strip_tags((string) ($row->post_excerpt ?: $row->post_content ?: $cleanTitle)), 155),
                ]
            );
            $map[$row->ID] = $product;
        }

        return $map;
    }

    private function importUsers($legacy): array
    {
        $rows = $legacy->table('users')->get();
        $map = [];
        foreach ($rows as $row) {
            if (empty($row->user_email)) {
                continue;
            }
            $caps = (string) $legacy->table('usermeta')
                ->where('user_id', $row->ID)
                ->where('meta_key', 'wp_capabilities')
                ->value('meta_value');

            $role = str_contains($caps, 'administrator') ? 'admin' : 'customer';
            $phone = $legacy->table('usermeta')->where('user_id', $row->ID)->where('meta_key', 'billing_phone')->value('meta_value');

            $user = User::updateOrCreate(
                ['email' => strtolower(trim($row->user_email))],
                [
                    'name' => $row->display_name ?: $row->user_login,
                    'phone' => $phone ?: null,
                    'role_type' => $role,
                    'legacy_wp_id' => $row->ID,
                    'password' => Hash::make(Str::random(32)),
                    'legacy_password_hash' => $row->user_pass,
                    'email_verified_at' => $row->user_registered ?: now(),
                    'is_active' => true,
                ]
            );
            $user->syncRoles([$role]);
            $map[$row->ID] = $user->id;
        }

        return $map;
    }

    private function importCoupons($legacy): void
    {
        $rows = $legacy->table('posts')
            ->where('post_type', 'shop_coupon')
            ->where('post_status', 'publish')
            ->get();

        foreach ($rows as $row) {
            $meta = $legacy->table('postmeta')->where('post_id', $row->ID)->pluck('meta_value', 'meta_key');
            $type = str_contains((string) ($meta['discount_type'] ?? ''), 'percent') ? 'percent' : 'fixed';
            Coupon::updateOrCreate(
                ['legacy_wp_id' => $row->ID],
                [
                    'code' => strtoupper(trim($row->post_title)),
                    'description' => $row->post_excerpt ?: 'Migrated promotional coupon',
                    'type' => $type,
                    'value' => (float) ($meta['coupon_amount'] ?? 0),
                    'min_order_amount' => isset($meta['minimum_amount']) && is_numeric($meta['minimum_amount']) ? (float) $meta['minimum_amount'] : null,
                    'max_uses' => isset($meta['usage_limit']) && is_numeric($meta['usage_limit']) && (int) $meta['usage_limit'] > 0 ? (int) $meta['usage_limit'] : null,
                    'used_count' => (int) ($meta['usage_count'] ?? 0),
                    'is_active' => true,
                ]
            );
        }

        // Also seed a handy retail promo code for testing/marketing
        Coupon::firstOrCreate(
            ['code' => 'ALFA5'],
            [
                'description' => '5% off online orders over LKR 25,000',
                'type' => 'percent',
                'value' => 5,
                'min_order_amount' => 25000,
                'is_active' => true,
            ]
        );
    }

    private function importOrders($legacy, array $productMap, array $userMap): void
    {
        $orders = $legacy->table('wc_orders')->orderBy('id')->get();
        $invSeq = 1;

        foreach ($orders as $row) {
            $addrs = $legacy->table('wc_order_addresses')->where('order_id', $row->id)->get()->keyBy('address_type');
            $op = $legacy->table('wc_order_operational_data')->where('order_id', $row->id)->first();

            $billing = $addrs->get('billing');
            $shipping = $addrs->get('shipping');

            $billingArr = $billing ? [
                'first_name' => $billing->first_name,
                'last_name' => $billing->last_name,
                'company' => $billing->company,
                'address_1' => $billing->address_1,
                'address_2' => $billing->address_2,
                'city' => $billing->city,
                'state' => $billing->state,
                'postcode' => $billing->postcode,
                'country' => $billing->country ?: 'LK',
                'email' => $billing->email,
                'phone' => $billing->phone,
            ] : null;

            $shippingArr = $shipping ? [
                'first_name' => $shipping->first_name,
                'last_name' => $shipping->last_name,
                'company' => $shipping->company,
                'address_1' => $shipping->address_1,
                'address_2' => $shipping->address_2,
                'city' => $shipping->city,
                'state' => $shipping->state,
                'postcode' => $shipping->postcode,
                'country' => $shipping->country ?: 'LK',
            ] : $billingArr;

            $statusMap = [
                'wc-completed' => 'completed',
                'wc-processing' => 'processing',
                'wc-on-hold' => 'on_hold',
                'wc-pending' => 'pending',
                'wc-cancelled' => 'cancelled',
                'wc-refunded' => 'refunded',
                'trash' => 'cancelled',
            ];
            $status = $statusMap[$row->status] ?? 'pending';

            $payMethodMap = [
                'bacs' => 'bank_transfer',
                'cod' => 'pay_in_person',
                'onepay' => 'onepay_demo',
                'darazbnpl' => 'koko_demo',
            ];
            $payMethod = $payMethodMap[$row->payment_method] ?? 'bank_transfer';

            $payStatus = match ($status) {
                'completed', 'processing' => 'paid',
                'refunded' => 'refunded',
                default => 'unpaid',
            };

            $shippingTotal = (float) ($op->shipping_total_amount ?? 0);
            $discountTotal = (float) ($op->discount_total_amount ?? 0);
            $totalAmount = (float) $row->total_amount;
            $subtotal = max(0, $totalAmount - $shippingTotal - (float) $row->tax_amount + $discountTotal);

            $customerName = trim(($billing->first_name ?? '').' '.($billing->last_name ?? '')) ?: 'Walk-in Customer';
            $orderDate = $row->date_created_gmt ?: now();
            $invYear = date('Y', strtotime((string) $orderDate));
            $invoiceNumber = $row->status !== 'trash' ? sprintf('INV-%s-W%03d', $invYear, $invSeq++) : null;

            $order = Order::withTrashed()->updateOrCreate(
                ['legacy_wp_id' => $row->id],
                [
                    'order_number' => 'WC-'.$row->id,
                    'user_id' => $userMap[$row->customer_id] ?? null,
                    'source' => 'legacy_woocommerce',
                    'status' => $status,
                    'payment_status' => $payStatus,
                    'payment_method' => $payMethod,
                    'payment_method_title' => $row->payment_method_title ?: ucfirst(str_replace('_', ' ', $payMethod)),
                    'payment_reference' => $row->transaction_id ?: null,
                    'currency' => $row->currency ?: 'LKR',
                    'subtotal' => $subtotal,
                    'discount_amount' => $discountTotal,
                    'discount_type' => $discountTotal > 0 ? 'coupon' : 'none',
                    'shipping_amount' => $shippingTotal,
                    'tax_amount' => (float) $row->tax_amount,
                    'total_amount' => $totalAmount,
                    'customer_name' => $customerName,
                    'customer_email' => $row->billing_email ?: ($billing->email ?? null),
                    'customer_phone' => $billing->phone ?? null,
                    'billing_address' => $billingArr,
                    'shipping_address' => $shippingArr,
                    'customer_note' => $row->customer_note ?: null,
                    'invoice_number' => $invoiceNumber,
                    'paid_at' => $op->date_paid_gmt ?? null,
                    'completed_at' => $op->date_completed_gmt ?? null,
                    'ordered_at' => $orderDate,
                    'ip_address' => $row->ip_address ?: null,
                    'user_agent' => $row->user_agent ? substr($row->user_agent, 0, 500) : null,
                ]
            );

            if ($row->status === 'trash') {
                $order->delete();
            } elseif ($order->trashed()) {
                $order->restore();
            }

            // Line items
            $items = $legacy->table('woocommerce_order_items')
                ->where('order_id', $row->id)
                ->where('order_item_type', 'line_item')
                ->get();

            $order->items()->delete();
            foreach ($items as $it) {
                $imeta = $legacy->table('woocommerce_order_itemmeta')
                    ->where('order_item_id', $it->order_item_id)
                    ->pluck('meta_value', 'meta_key');

                $wpProdId = (int) ($imeta['_product_id'] ?? 0);
                $prod = $productMap[$wpProdId] ?? null;
                $qty = max(1, (int) ($imeta['_qty'] ?? 1));
                $lineTotal = (float) ($imeta['_line_total'] ?? 0);
                $unitPrice = $qty > 0 ? round($lineTotal / $qty, 2) : $lineTotal;

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $prod?->id,
                    'product_name' => $it->order_item_name,
                    'sku' => $prod?->sku,
                    'image_url' => $prod?->primary_image,
                    'quantity' => $qty,
                    'unit_price' => $unitPrice,
                    'line_discount' => max(0, (float) ($imeta['_line_subtotal'] ?? $lineTotal) - $lineTotal),
                    'line_total' => $lineTotal,
                ]);
            }
        }
    }

    private function importBlogPosts($legacy, array $userMap): void
    {
        $posts = $legacy->table('posts')
            ->where('post_type', 'post')
            ->where('post_status', 'publish')
            ->orderByDesc('post_date_gmt')
            ->get();

        foreach ($posts as $p) {
            $thumbId = (int) $legacy->table('postmeta')
                ->where('post_id', $p->ID)
                ->where('meta_key', '_thumbnail_id')
                ->value('meta_value');
            $featured = $thumbId ? $this->copyAttachment($legacy, $thumbId) : null;

            $cat = $legacy->table('term_relationships as tr')
                ->join('term_taxonomy as tt', 'tt.term_taxonomy_id', '=', 'tr.term_taxonomy_id')
                ->join('terms as t', 't.term_id', '=', 'tt.term_id')
                ->where('tr.object_id', $p->ID)
                ->where('tt.taxonomy', 'category')
                ->value('t.name') ?: 'Power Engineering';

            $cleanContent = $this->cleanHtml((string) $p->post_content);
            $plainText = trim(preg_replace('/\s+/', ' ', strip_tags($cleanContent)));
            $wordCount = str_word_count($plainText);
            $readingTime = max(2, (int) ceil($wordCount / 200));

            BlogPost::updateOrCreate(
                ['legacy_wp_id' => $p->ID],
                [
                    'author_id' => $userMap[$p->post_author] ?? User::where('role_type', 'owner')->value('id'),
                    'title' => trim($p->post_title),
                    'slug' => Str::slug($p->post_name ?: $p->post_title),
                    'excerpt' => Str::limit(strip_tags((string) ($p->post_excerpt ?: $plainText)), 240),
                    'content' => $cleanContent,
                    'featured_image' => $featured,
                    'category' => $cat,
                    'tags' => [$cat, 'Alfa Energy', 'Sri Lanka'],
                    'status' => 'published',
                    'published_at' => $p->post_date_gmt ?: now(),
                    'reading_time_min' => $readingTime,
                    'seo_title' => Str::limit(trim($p->post_title), 58, '').' | Alfa Energy Blog',
                    'seo_description' => Str::limit($plainText, 155),
                ]
            );
        }
    }

    private function seedHeroSlides(): void
    {
        if (HeroSlide::count() > 0) {
            return;
        }

        // Copy hero video if available
        $videoUrl = null;
        $videoSrc = $this->uploadsRoot.'/2026/07/Alfa-Covery-Page-.mp4';
        if ($this->uploadsRoot && File::exists($videoSrc)) {
            File::ensureDirectoryExists($this->mediaDest.'/hero');
            File::copy($videoSrc, $this->mediaDest.'/hero/alfa-hero.mp4');
            $videoUrl = '/media/hero/alfa-hero.mp4';
        }

        $neo10 = Product::where('legacy_wp_id', 23787)->first();
        $battery = Product::where('legacy_wp_id', 23450)->first();
        $inverter = Product::where('legacy_wp_id', 21572)->first();

        $slides = [
            [
                'badge' => 'NEXT-GEN POWER PROTECTION',
                'title' => 'Powering The Future, Today.',
                'subtitle' => 'True Online Double-Conversion UPS & Industrial Energy Systems',
                'description' => 'Zero-transfer-time power architectures engineered for Sri Lanka’s mission-critical data centers, healthcare facilities, and modern enterprises.',
                'cta_label' => 'Explore Catalog',
                'cta_url' => '/shop',
                'secondary_cta_label' => 'Request Quotation',
                'secondary_cta_url' => '/quotation',
                'media_type' => $videoUrl ? 'video' : 'image',
                'media_url' => $videoUrl ?: $neo10?->primary_image,
                'accent_color' => '#f2a21d',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'badge' => 'ALFA NEO PLUS SERIES • 1KVA – 10KVA',
                'title' => 'Pure Sine Wave Precision.',
                'subtitle' => 'Up to 98.5% ECO Efficiency • 0ms Transfer Time',
                'description' => 'Active Power Factor Correction (0.99) with wide 110–300V input tolerance, smart digital diagnostics, and downloadable technical datasheets.',
                'cta_label' => 'Shop Online UPS',
                'cta_url' => '/shop?category=ups',
                'secondary_cta_label' => 'Compare Models',
                'secondary_cta_url' => '/compare',
                'media_type' => 'image',
                'media_url' => $neo10?->primary_image,
                'accent_color' => '#32a064',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'badge' => 'VRLA & DEEP CYCLE BATTERIES',
                'title' => 'Unbreakable Energy Reserve.',
                'subtitle' => 'Alfa Energy & Power Kingdom — 5Ah to 100Ah',
                'description' => 'Maintenance-free AGM and deep-cycle batteries built for high discharge resilience, long float service life, and continuous islandwide backup.',
                'cta_label' => 'Shop Batteries',
                'cta_url' => '/shop?category=battery',
                'secondary_cta_label' => 'Battery Buy-Back',
                'secondary_cta_url' => '/blog/recycling-and-take-back-programs-for-batteries',
                'media_type' => 'image',
                'media_url' => $battery?->primary_image,
                'accent_color' => '#38bdf8',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'badge' => 'SOLAR HYBRID & ISOLATION',
                'title' => 'Clean Energy Meets Galvanic Safety.',
                'subtitle' => 'Huawei Smart Inverters & 1–10 kVA Isolation Transformers',
                'description' => 'Engineered clean power conversion and medical-grade electrical isolation backed by Alfa Energy Tech’s certified Colombo engineering team.',
                'cta_label' => 'Shop Inverters',
                'cta_url' => '/shop?category=inverters',
                'secondary_cta_label' => 'Isolation Transformers',
                'secondary_cta_url' => '/shop?category=isolation-transformer',
                'media_type' => 'image',
                'media_url' => $inverter?->primary_image,
                'accent_color' => '#f2a21d',
                'sort_order' => 4,
                'is_active' => true,
            ],
        ];

        foreach ($slides as $slide) {
            HeroSlide::create($slide);
        }
    }

    private function copyAttachment($legacy, int $attachmentId): ?string
    {
        if ($attachmentId <= 0) {
            return null;
        }
        if (array_key_exists($attachmentId, $this->attachmentCache)) {
            return $this->attachmentCache[$attachmentId];
        }

        $rel = $legacy->table('postmeta')
            ->where('post_id', $attachmentId)
            ->where('meta_key', '_wp_attached_file')
            ->value('meta_value');

        if (! $rel) {
            $guid = $legacy->table('posts')->where('ID', $attachmentId)->value('guid');
            if ($guid && preg_match('#uploads/(.+)$#', (string) $guid, $m)) {
                $rel = $m[1];
            }
        }

        if (! $rel || ! $this->uploadsRoot) {
            return $this->attachmentCache[$attachmentId] = null;
        }

        $relClean = ltrim(str_replace('\\', '/', (string) $rel), '/');
        if (str_contains($relClean, '..')) {
            return null;
        }

        $src = $this->uploadsRoot.'/'.$relClean;
        if (! File::exists($src)) {
            // Try webp variant if jpg/png was optimized
            if (File::exists($src.'.webp')) {
                $src .= '.webp';
                $relClean .= '.webp';
            } else {
                return $this->attachmentCache[$attachmentId] = null;
            }
        }

        $dest = $this->mediaDest.'/'.$relClean;
        File::ensureDirectoryExists(dirname($dest));
        if (! File::exists($dest)) {
            File::copy($src, $dest);
        }

        return $this->attachmentCache[$attachmentId] = '/media/'.$relClean;
    }

    private function cleanHtml(string $html): string
    {
        // Strip Gutenberg comment blocks & scripts/iframes for XSS hygiene
        $html = preg_replace('/<!--\s*\/?wp:[^>]*-->/i', '', $html);
        $html = preg_replace('#<(script|style|iframe|object|embed)\b[^>]*>.*?</\1>#is', '', $html);
        $html = preg_replace('/\son[a-z]+\s*=\s*(["\']).*?\1/i', '', $html);
        // Rewrite legacy alfa.lk upload image URLs inside blog content if any
        $html = str_replace(['https://alfa.lk/wp-content/uploads/', 'http://alfa.lk/wp-content/uploads/'], '/media/', $html);

        return trim($html);
    }
}
