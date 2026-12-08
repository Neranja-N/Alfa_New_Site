<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HeroSlide extends Model
{
    protected $fillable = [
        'badge', 'title', 'subtitle', 'description', 'cta_label', 'cta_url',
        'secondary_cta_label', 'secondary_cta_url', 'media_type', 'media_url',
        'accent_color', 'sort_order', 'is_active',
    ];

    protected $casts = ['is_active' => 'boolean'];
}
