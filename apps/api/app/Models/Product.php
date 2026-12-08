<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'legacy_wp_id', 'category_id', 'brand_id', 'name', 'slug', 'old_slug', 'sku',
        'short_description', 'description', 'price', 'sale_price', 'stock_status',
        'stock_quantity', 'manage_stock', 'weight_kg', 'dimensions', 'warranty',
        'primary_image', 'gallery', 'spec_sheet_path', 'specifications', 'filter_attributes',
        'tags', 'is_featured', 'is_active', 'total_sales', 'rating_avg', 'review_count',
        'seo_title', 'seo_description',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'sale_price' => 'decimal:2',
        'weight_kg' => 'decimal:2',
        'rating_avg' => 'decimal:2',
        'manage_stock' => 'boolean',
        'is_featured' => 'boolean',
        'is_active' => 'boolean',
        'dimensions' => 'array',
        'gallery' => 'array',
        'specifications' => 'array',
        'filter_attributes' => 'array',
        'tags' => 'array',
    ];

    protected $appends = ['effective_price', 'discount_percent'];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(ProductReview::class);
    }

    public function approvedReviews(): HasMany
    {
        return $this->hasMany(ProductReview::class)->where('is_approved', true)->latest();
    }

    public function getEffectivePriceAttribute(): float
    {
        if ($this->sale_price !== null && (float) $this->sale_price > 0 && (float) $this->sale_price < (float) $this->price) {
            return (float) $this->sale_price;
        }

        return (float) $this->price;
    }

    public function getDiscountPercentAttribute(): int
    {
        if ($this->sale_price !== null && (float) $this->price > 0 && (float) $this->sale_price < (float) $this->price) {
            return (int) round((1 - ((float) $this->sale_price / (float) $this->price)) * 100);
        }

        return 0;
    }
}
