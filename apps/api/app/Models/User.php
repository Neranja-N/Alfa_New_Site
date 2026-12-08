<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, HasRoles, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'company',
        'role_type',
        'legacy_wp_id',
        'password',
        'legacy_password_hash',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'two_factor_confirmed_at',
        'is_active',
        'failed_login_attempts',
        'locked_until',
        'last_login_at',
        'last_login_ip',
        'billing_address',
        'shipping_address',
    ];

    protected $hidden = [
        'password',
        'legacy_password_hash',
        'remember_token',
        'two_factor_secret',
        'two_factor_recovery_codes',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_secret' => 'encrypted',
            'two_factor_recovery_codes' => 'encrypted:array',
            'two_factor_confirmed_at' => 'datetime',
            'is_active' => 'boolean',
            'locked_until' => 'datetime',
            'last_login_at' => 'datetime',
            'billing_address' => 'array',
            'shipping_address' => 'array',
        ];
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function quotations(): HasMany
    {
        return $this->hasMany(Quotation::class);
    }

    public function wishlists(): HasMany
    {
        return $this->hasMany(Wishlist::class);
    }

    public function isStaff(): bool
    {
        return in_array($this->role_type, ['owner', 'admin', 'sales', 'editor'], true);
    }

    public function canApplyDiscount(): bool
    {
        return in_array($this->role_type, ['owner', 'admin', 'sales'], true);
    }

    public function hasTwoFactorEnabled(): bool
    {
        return $this->two_factor_confirmed_at !== null && ! empty($this->two_factor_secret);
    }

    /**
     * Verify WordPress 6.8+ ($wp$2y$...) or standard bcrypt legacy hash,
     * so migrated WooCommerce users can log in seamlessly and upgrade to Argon2id.
     */
    public function verifyLegacyPassword(string $plain): bool
    {
        if (empty($this->legacy_password_hash)) {
            return false;
        }
        $hash = $this->legacy_password_hash;

        // WordPress 6.8+ format: $wp$2y$10$... where password was pre-hashed with hmac-sha384 base64
        if (str_starts_with($hash, '$wp$')) {
            $bcryptHash = substr($hash, 3);
            $preHashed = base64_encode(hash_hmac('sha384', $plain, 'wp-sha384', true));

            return password_verify($preHashed, $bcryptHash);
        }

        if (str_starts_with($hash, '$2y$') || str_starts_with($hash, '$2a$')) {
            return password_verify($plain, $hash);
        }

        return false;
    }
}
