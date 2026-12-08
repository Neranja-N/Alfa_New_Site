<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 40)->nullable()->after('email');
            $table->string('company', 160)->nullable()->after('phone');
            $table->string('role_type', 32)->default('customer')->index()->after('company');
            $table->unsignedBigInteger('legacy_wp_id')->nullable()->unique()->after('role_type');
            $table->string('legacy_password_hash', 255)->nullable()->after('password');
            $table->text('two_factor_secret')->nullable()->after('legacy_password_hash');
            $table->text('two_factor_recovery_codes')->nullable()->after('two_factor_secret');
            $table->timestamp('two_factor_confirmed_at')->nullable()->after('two_factor_recovery_codes');
            $table->boolean('is_active')->default(true)->after('two_factor_confirmed_at');
            $table->unsignedSmallInteger('failed_login_attempts')->default(0)->after('is_active');
            $table->timestamp('locked_until')->nullable()->after('failed_login_attempts');
            $table->timestamp('last_login_at')->nullable()->after('locked_until');
            $table->string('last_login_ip', 45)->nullable()->after('last_login_at');
            $table->json('billing_address')->nullable()->after('last_login_ip');
            $table->json('shipping_address')->nullable()->after('billing_address');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'phone', 'company', 'role_type', 'legacy_wp_id', 'legacy_password_hash',
                'two_factor_secret', 'two_factor_recovery_codes', 'two_factor_confirmed_at',
                'is_active', 'failed_login_attempts', 'locked_until', 'last_login_at',
                'last_login_ip', 'billing_address', 'shipping_address',
            ]);
        });
    }
};
