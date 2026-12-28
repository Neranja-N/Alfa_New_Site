<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GoogleReview extends Model
{
    protected $fillable = [
        'external_id',
        'author_name',
        'author_meta',
        'author_avatar',
        'rating',
        'relative_time',
        'reviewed_at',
        'comment',
        'owner_reply',
        'photos',
        'topic',
        'source',
        'is_featured',
        'is_visible',
        'sort_order',
    ];

    protected $casts = [
        'rating' => 'integer',
        'photos' => 'array',
        'reviewed_at' => 'datetime',
        'is_featured' => 'boolean',
        'is_visible' => 'boolean',
        'sort_order' => 'integer',
    ];
}
