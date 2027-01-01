<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('categories')) {
            DB::table('categories')
                ->whereIn('slug', ['vrla-battery', 'battery'])
                ->orWhereIn('name', ['UPS & Deep Cycle Batteries', 'Storage Systems'])
                ->update([
                    'name' => 'Battery Storage Systems',
                    'updated_at' => now(),
                ]);
        }

        if (Schema::hasTable('hero_slides')) {
            DB::table('hero_slides')
                ->where('sort_order', 1)
                ->orWhere('subtitle', 'True Online Double-Conversion UPS & Industrial Energy Systems')
                ->update([
                    'subtitle' => 'We help become more productive, efficient and sustainable With INTEGRATED POWER SOLUTIONS',
                    'updated_at' => now(),
                ]);

            DB::table('hero_slides')
                ->where('sort_order', 4)
                ->orWhere('title', 'Clean Energy Meets Galvanic Safety.')
                ->update([
                    'title' => 'ENERGY STORAGE SOLUTIONS',
                    'subtitle' => 'High-Performance Batteries for Solar, Industrial & Backup Power',
                    'updated_at' => now(),
                ]);
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('categories')) {
            DB::table('categories')
                ->where('slug', 'vrla-battery')
                ->update([
                    'name' => 'UPS & Deep Cycle Batteries',
                    'updated_at' => now(),
                ]);
        }

        if (Schema::hasTable('hero_slides')) {
            DB::table('hero_slides')
                ->where('sort_order', 1)
                ->update([
                    'subtitle' => 'True Online Double-Conversion UPS & Industrial Energy Systems',
                    'updated_at' => now(),
                ]);
        }
    }
};
