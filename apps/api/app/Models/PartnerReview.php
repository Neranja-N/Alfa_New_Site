<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PartnerReview extends Model
{
    protected $fillable = [
        'author_name',
        'role_title',
        'company_name',
        'company_logo',
        'rating',
        'project_tag',
        'quote',
        'is_visible',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'is_visible' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
