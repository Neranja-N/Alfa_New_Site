<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('legacy_wp_id')->nullable()->unique();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('category', 80)->default('UPS Systems')->index();
            $table->string('client_name', 160)->nullable();
            $table->string('location', 160)->nullable();
            $table->string('capacity', 120)->nullable();
            $table->string('completed_date', 40)->nullable();
            $table->text('summary')->nullable();
            $table->longText('description')->nullable();
            $table->json('highlights')->nullable();
            $table->json('equipment_used')->nullable();
            $table->json('metrics')->nullable();
            $table->string('featured_image', 500)->nullable();
            $table->json('gallery')->nullable();
            $table->boolean('is_featured')->default(false)->index();
            $table->enum('status', ['draft', 'published'])->default('published')->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->unsignedInteger('views_count')->default(0);
            $table->string('seo_title')->nullable();
            $table->string('seo_description', 360)->nullable();
            $table->timestamps();
        });

        Schema::create('contact_inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('reference_code', 40)->unique();
            $table->string('name', 160);
            $table->string('email', 180)->index();
            $table->string('phone', 60)->nullable();
            $table->string('company', 160)->nullable();
            $table->string('service_type', 100)->default('General Inquiry');
            $table->string('subject', 220);
            $table->text('message');
            $table->enum('status', ['new', 'in_progress', 'replied', 'archived'])->default('new')->index();
            $table->text('admin_notes')->nullable();
            $table->string('emailed_to', 180)->default('info@alfa.lk');
            $table->boolean('mail_sent')->default(false);
            $table->string('ip_address', 64)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contact_inquiries');
        Schema::dropIfExists('projects');
    }
};
