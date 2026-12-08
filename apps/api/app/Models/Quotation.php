<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Quotation extends Model
{
    protected $fillable = [
        'quote_number', 'user_id', 'customer_name', 'customer_email', 'customer_phone',
        'company_name', 'billing_address', 'status', 'currency', 'subtotal',
        'discount_amount', 'discount_type', 'discount_reason', 'shipping_amount',
        'tax_amount', 'total_amount', 'valid_until', 'customer_notes',
        'terms_and_conditions', 'created_by', 'approved_by', 'converted_order_id', 'sent_at',
    ];

    protected $casts = [
        'subtotal' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'shipping_amount' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'billing_address' => 'array',
        'valid_until' => 'date',
        'sent_at' => 'datetime',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(QuotationItem::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function convertedOrder(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'converted_order_id');
    }

    public static function nextQuoteNumber(): string
    {
        $year = now()->format('Y');
        $count = self::where('quote_number', 'like', "QT-{$year}-%")->count() + 1;
        do {
            $num = sprintf('QT-%s-%04d', $year, $count++);
        } while (self::where('quote_number', $num)->exists());

        return $num;
    }
}
