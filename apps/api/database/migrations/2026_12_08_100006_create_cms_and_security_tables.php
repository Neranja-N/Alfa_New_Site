<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('blog_posts', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('legacy_wp_id')->nullable()->unique();
            $table->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title', 255);
            $table->string('slug', 255)->unique();
            $table->text('excerpt')->nullable();
            $table->longText('content');
            $table->string('featured_image', 500)->nullable();
            $table->string('category', 80)->default('Energy & Power')->index();
            $table->json('tags')->nullable();
            $table->string('status', 20)->default('published')->index();
            $table->timestamp('published_at')->nullable()->index();
            $table->unsignedSmallInteger('reading_time_min')->default(3);
            $table->unsignedInteger('views_count')->default(0);
            $table->string('seo_title', 255)->nullable();
            $table->string('seo_description', 360)->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('hero_slides', function (Blueprint $table) {
            $table->id();
            $table->string('badge', 80)->nullable();
            $table->string('title', 200);
            $table->string('subtitle', 255)->nullable();
            $table->text('description')->nullable();
            $table->string('cta_label', 80)->nullable();
            $table->string('cta_url', 255)->nullable();
            $table->string('secondary_cta_label', 80)->nullable();
            $table->string('secondary_cta_url', 255)->nullable();
            $table->string('media_type', 16)->default('image'); // image | video
            $table->string('media_url', 500)->nullable();
            $table->string('accent_color', 24)->default('#f2a21d');
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('site_settings', function (Blueprint $table) {
            $table->string('key', 100)->primary();
            $table->json('value')->nullable();
            $table->string('group', 40)->default('general')->index();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('user_email', 180)->nullable();
            $table->string('user_role', 40)->nullable();
            $table->string('action', 80)->index();
            $table->string('entity_type', 80)->nullable();
            $table->string('entity_id', 64)->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('site_settings');
        Schema::dropIfExists('hero_slides');
        Schema::dropIfExists('blog_posts');
    }
};
