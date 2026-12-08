<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AlfaPlatformTest extends TestCase
{
    use RefreshDatabase;

    private Product $product;

    private User $owner;

    private User $customer;

    protected function setUp(): void
    {
        parent::setUp();

        $perms = ['analytics.view', 'orders.view', 'orders.manage', 'orders.manual_create', 'orders.apply_discount', 'orders.invoice'];
        foreach ($perms as $p) {
            Permission::firstOrCreate(['name' => $p, 'guard_name' => 'web']);
        }
        $ownerRole = Role::firstOrCreate(['name' => 'owner', 'guard_name' => 'web']);
        $ownerRole->syncPermissions($perms);
        Role::firstOrCreate(['name' => 'customer', 'guard_name' => 'web']);

        $this->owner = User::create([
            'name' => 'Test Owner',
            'email' => 'owner@alfa.lk',
            'role_type' => 'owner',
            'password' => Hash::make('OwnerPass@2026!'),
            'is_active' => true,
        ]);
        $this->owner->syncRoles(['owner']);

        $this->customer = User::create([
            'name' => 'Test Customer',
            'email' => 'buyer@alfa.lk',
            'role_type' => 'customer',
            'password' => Hash::make('BuyerPass@2026!'),
            'is_active' => true,
        ]);
        $this->customer->syncRoles(['customer']);

        $cat = Category::create(['name' => 'UPS Systems', 'slug' => 'ups', 'is_active' => true]);
        $brand = Brand::create(['name' => 'Alfa Energy', 'slug' => 'alfa-energy', 'is_active' => true]);

        $this->product = Product::create([
            'category_id' => $cat->id,
            'brand_id' => $brand->id,
            'name' => 'Alfa Neo Plus 3KVA Online UPS',
            'slug' => 'alfa-neo-plus-3kva',
            'sku' => 'NEO-3KVA',
            'price' => 126000,
            'sale_price' => 119000,
            'stock_status' => 'instock',
            'warranty' => '2 Years Official Warranty',
            'specifications' => [
                ['group' => 'Electrical', 'label' => 'Rated Capacity', 'value' => '3KVA / 3KW'],
            ],
            'filter_attributes' => ['topology' => 'True Online UPS', 'capacity_kva' => '2 – 3 kVA'],
            'is_featured' => true,
            'is_active' => true,
        ]);
    }

    public function test_home_and_catalog_return_products_with_owasp_headers(): void
    {
        $res = $this->getJson('/api/v1/home');
        $res->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertJsonStructure(['slides', 'categories', 'featured_products', 'latest_posts']);

        $catalog = $this->getJson('/api/v1/products?category=ups');
        $catalog->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonStructure(['data', 'meta', 'facets']);
    }

    public function test_product_spec_sheet_streams_valid_pdf(): void
    {
        $res = $this->get("/api/v1/products/{$this->product->slug}/spec-sheet");
        $res->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $res->headers->get('Content-Type'));
        $this->assertStringStartsWith('%PDF-', $res->getContent());
    }

    public function test_customer_cannot_access_admin_endpoints_rbac(): void
    {
        $res = $this->actingAs($this->customer, 'sanctum')->getJson('/api/v1/admin/analytics');
        $res->assertForbidden();
    }

    public function test_quotation_generation_and_idor_protection(): void
    {
        $res = $this->postJson('/api/v1/quotations', [
            'customer_name' => 'Procurement Officer',
            'customer_email' => 'procurement@example.lk',
            'company_name' => 'Lanka Grid Corp',
            'items' => [['product_id' => $this->product->id, 'quantity' => 2]],
        ]);

        $res->assertCreated()
            ->assertJsonPath('quotation.total_amount', '238000.00');

        $quoteNum = $res->json('quotation.quote_number');

        // Unsigned direct access without auth must be denied (OWASP IDOR check)
        $this->getJson("/api/v1/quotations/{$quoteNum}/pdf")->assertForbidden();
    }

    public function test_staff_manual_order_with_discount_audit_log_and_invoice_pdf(): void
    {
        $res = $this->actingAs($this->owner, 'sanctum')->postJson('/api/v1/admin/orders/manual', [
            'customer_name' => 'Walk-in Showroom Client',
            'customer_phone' => '+94 77 888 9999',
            'customer_email' => 'walkin@example.lk',
            'payment_method' => 'pay_in_person',
            'payment_status' => 'paid',
            'status' => 'completed',
            'discount_type' => 'staff_percent',
            'discount_value' => 10,
            'discount_reason' => 'Showroom loyalty discount',
            'items' => [['product_id' => $this->product->id, 'quantity' => 1]],
        ]);

        $res->assertCreated();
        $orderId = $res->json('order.id');
        $this->assertEquals(11900.00, (float) $res->json('order.discount_amount'));
        $this->assertEquals(107100.00, (float) $res->json('order.total_amount'));
        $this->assertTrue(AuditLog::where('action', 'order.manual_created')->where('entity_id', (string) $orderId)->exists());

        $pdf = $this->actingAs($this->owner, 'sanctum')->get("/api/v1/admin/orders/{$orderId}/invoice");
        $pdf->assertOk();
        $this->assertStringStartsWith('%PDF-', $pdf->getContent());
    }
}
