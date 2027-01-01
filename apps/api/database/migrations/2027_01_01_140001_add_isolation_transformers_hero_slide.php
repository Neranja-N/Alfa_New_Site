<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('hero_slides')) {
            return;
        }

        $exists = DB::table('hero_slides')
            ->where('sort_order', 5)
            ->orWhere('title', 'GALVANIC ISOLATION TRANSFORMERS')
            ->exists();

        if (! $exists) {
            DB::table('hero_slides')->insert([
                'badge' => 'ULTRA-ISOLATION & NOISE-SUPPRESSION',
                'title' => 'GALVANIC ISOLATION TRANSFORMERS',
                'subtitle' => 'Single Phase & Three Phase Systems • 1 kVA to 1000+ kVA',
                'description' => 'Medical-grade and industrial galvanic isolation transformers engineered to eliminate earth-to-neutral noise, voltage spikes, and harmonic distortion.',
                'cta_label' => 'Explore Transformers',
                'cta_url' => '/solutions/isolation-transformers',
                'secondary_cta_label' => 'Shop Models',
                'secondary_cta_url' => '/shop?category=isolation-transformer',
                'media_type' => 'image',
                'media_url' => '/hero/alfa-isolation-transformers-showcase.jpg',
                'accent_color' => '#f2a21d',
                'sort_order' => 5,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('hero_slides')) {
            DB::table('hero_slides')
                ->where('title', 'GALVANIC ISOLATION TRANSFORMERS')
                ->delete();
        }
    }
};
