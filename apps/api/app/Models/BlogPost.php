<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class BlogPost extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'legacy_wp_id', 'author_id', 'title', 'slug', 'excerpt', 'content',
        'featured_image', 'gallery', 'category', 'tags', 'status', 'published_at',
        'reading_time_min', 'views_count', 'seo_title', 'seo_description',
    ];

    protected $casts = [
        'gallery' => 'array',
        'tags' => 'array',
        'published_at' => 'datetime',
    ];

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
