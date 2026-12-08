<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Order extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'order_number', 'legacy_wp_id', 'user_id', 'source', 'status', 'payment_status',
        'payment_method', 'payment_method_title', 'payment_reference', 'payment_slip_path',
        'payment_verified_at', 'payment_verified_by', 'currency', 'subtotal', 'discount_amount',
        'discount_type', 'discount_reason', 'discount_applied_by', 'coupon_code',
        'shipping_amount', 'tax_amount', 'total_amount', 'customer_name', 'customer_email',
        'customer_phone', 'billing_address', 'shipping_address', 'customer_note', 'admin_notes',
        'created_by', 'invoice_number', 'invoice_sent_at', 'paid_at', 'completed_at',
        'ordered_at', 'ip_address', 'user_agent',
    ];

    protected $casts = [
        'subtotal' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'shipping_amount' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'billing_address' => 'array',
        'shipping_address' => 'array',
        'payment_verified_at' => 'datetime',
        'invoice_sent_at' => 'datetime',
        'paid_at' => 'datetime',
        'completed_at' => 'datetime',
        'ordered_at' => 'datetime',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function discountApplier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'discount_applied_by');
    }

    public static function nextOrderNumber(): string
    {
        $maxLegacy = (int) (self::withTrashed()->max('legacy_wp_id') ?? 24562);
        $maxId = (int) (self::withTrashed()->max('id') ?? 0);
        $seq = max($maxLegacy, 24562) + $maxId + 1;

        while (self::withTrashed()->where('order_number', "ALFA-{$seq}")->exists()) {
            $seq++;
        }

        return "ALFA-{$seq}";
    }

    public static function nextInvoiceNumber(): string
    {
        $year = now()->format('Y');
        $count = self::withTrashed()->where('invoice_number', 'like', "INV-{$year}-%")->count() + 1;
        do {
            $num = sprintf('INV-%s-%04d', $year, $count++);
        } while (self::withTrashed()->where('invoice_number', $num)->exists());

        return $num;
    }
}
