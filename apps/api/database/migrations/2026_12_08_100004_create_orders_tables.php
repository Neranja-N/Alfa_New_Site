<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 40)->unique();
            $table->unsignedBigInteger('legacy_wp_id')->nullable()->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('source', 32)->default('storefront')->index(); // storefront | manual_admin | quotation | legacy_woocommerce
            $table->string('status', 32)->default('pending')->index(); // pending | on_hold | processing | completed | cancelled | refunded
            $table->string('payment_status', 32)->default('unpaid')->index(); // unpaid | pending_verification | paid | refunded
            $table->string('payment_method', 40)->default('bank_transfer')->index(); // bank_transfer | pay_in_person | onepay_demo | koko_demo
            $table->string('payment_method_title', 120)->nullable();
            $table->string('payment_reference', 160)->nullable();
            $table->string('payment_slip_path', 500)->nullable();
            $table->timestamp('payment_verified_at')->nullable();
            $table->foreignId('payment_verified_by')->nullable()->constrained('users')->nullOnDelete();

            $table->string('currency', 8)->default('LKR');
            $table->decimal('subtotal', 12, 2)->default(0);
            $table->decimal('discount_amount', 12, 2)->default(0);
            $table->string('discount_type', 24)->default('none'); // none | coupon | staff_fixed | staff_percent
            $table->string('discount_reason', 255)->nullable();
            $table->foreignId('discount_applied_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('coupon_code', 64)->nullable();
            $table->decimal('shipping_amount', 12, 2)->default(0);
            $table->decimal('tax_amount', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2)->default(0);

            $table->string('customer_name', 180)->nullable();
            $table->string('customer_email', 180)->nullable()->index();
            $table->string('customer_phone', 40)->nullable();
            $table->json('billing_address')->nullable();
            $table->json('shipping_address')->nullable();
            $table->text('customer_note')->nullable();
            $table->text('admin_notes')->nullable();

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('invoice_number', 40)->nullable()->unique();
            $table->timestamp('invoice_sent_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('ordered_at')->useCurrent()->index();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->string('product_name', 255);
            $table->string('sku', 100)->nullable();
            $table->string('image_url', 500)->nullable();
            $table->unsignedInteger('quantity')->default(1);
            $table->decimal('unit_price', 12, 2)->default(0);
            $table->decimal('line_discount', 12, 2)->default(0);
            $table->decimal('line_total', 12, 2)->default(0);
            $table->json('meta')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
    }
};
