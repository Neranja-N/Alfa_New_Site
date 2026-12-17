<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $fillable = [
        'legacy_wp_id',
        'title',
        'slug',
        'category',
        'client_name',
        'location',
        'capacity',
        'completed_date',
        'summary',
        'description',
        'highlights',
        'equipment_used',
        'metrics',
        'featured_image',
        'gallery',
        'is_featured',
        'status',
        'sort_order',
        'views_count',
        'seo_title',
        'seo_description',
    ];

    protected function casts(): array
    {
        return [
            'highlights' => 'array',
            'equipment_used' => 'array',
            'metrics' => 'array',
            'gallery' => 'array',
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
            'views_count' => 'integer',
        ];
    }

    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }
}
