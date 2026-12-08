<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use PragmaRX\Google2FA\Google2FA;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'string', 'email:rfc', 'max:180', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:32'],
            'company' => ['nullable', 'string', 'max:160'],
            'password' => ['required', 'confirmed', Password::min(10)->mixedCase()->numbers()->symbols()],
        ]);

        $user = User::create([
            'name' => strip_tags($data['name']),
            'email' => strtolower(trim($data['email'])),
            'phone' => $data['phone'] ?? null,
            'company' => $data['company'] ?? null,
            'role_type' => 'customer',
            'password' => Hash::make($data['password']),
            'is_active' => true,
            'last_login_at' => now(),
            'last_login_ip' => $request->ip(),
        ]);
        $user->assignRole('customer');

        $token = $user->createToken('storefront-auth', ['customer'], now()->addDays(7))->plainTextToken;

        AuditLog::record('auth.registered', 'user', $user->id, null, ['email' => $user->email], $user, $request);

        return response()->json([
            'token' => $token,
            'user' => $this->formatUser($user),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'otp_code' => ['nullable', 'string', 'max:16'],
            'portal' => ['nullable', 'in:storefront,admin'],
        ]);

        $email = strtolower(trim($data['email']));
        $user = User::where('email', $email)->first();

        if (! $user) {
            AuditLog::record('auth.login_failed', 'user', null, null, ['email' => $email, 'reason' => 'not_found'], null, $request);

            return response()->json(['message' => 'Invalid credentials.'], 401);
        }

        if (! $user->is_active) {
            return response()->json(['message' => 'Account is suspended. Contact Alfa Energy support.'], 403);
        }

        if ($user->locked_until && now()->lt($user->locked_until)) {
            $mins = (int) ceil(now()->diffInSeconds($user->locked_until) / 60);

            return response()->json([
                'message' => "Account temporarily locked due to failed attempts. Try again in {$mins} minute(s).",
            ], 429);
        }

        $valid = Hash::check($data['password'], $user->password);
        $upgradedLegacy = false;

        if (! $valid && $user->verifyLegacyPassword($data['password'])) {
            $valid = true;
            $upgradedLegacy = true;
            // Transparently upgrade legacy WordPress hash to Argon2id
            $user->password = Hash::make($data['password']);
            $user->legacy_password_hash = null;
        }

        if (! $valid) {
            $user->failed_login_attempts++;
            if ($user->failed_login_attempts >= 5) {
                $user->locked_until = now()->addMinutes(15);
            }
            $user->save();

            AuditLog::record('auth.login_failed', 'user', $user->id, null, [
                'attempts' => $user->failed_login_attempts,
                'locked' => $user->locked_until !== null,
            ], $user, $request);

            return response()->json(['message' => 'Invalid credentials.'], 401);
        }

        if (($data['portal'] ?? 'storefront') === 'admin' && ! $user->isStaff()) {
            AuditLog::record('auth.admin_unauthorized', 'user', $user->id, null, null, $user, $request);

            return response()->json(['message' => 'Staff privileges are required to access admin.alfa.lk.'], 403);
        }

        // Verify 2FA TOTP if enabled
        if ($user->hasTwoFactorEnabled()) {
            $otp = trim((string) ($data['otp_code'] ?? ''));
            if ($otp === '') {
                return response()->json([
                    'requires_2fa' => true,
                    'message' => 'Two-factor authentication code required.',
                ], 200);
            }
            $google2fa = new Google2FA();
            $otpOk = $google2fa->verifyKey($user->two_factor_secret, $otp);

            if (! $otpOk) {
                // Check recovery codes
                $codes = $user->two_factor_recovery_codes ?? [];
                if (in_array($otp, $codes, true)) {
                    $otpOk = true;
                    $user->two_factor_recovery_codes = array_values(array_diff($codes, [$otp]));
                }
            }

            if (! $otpOk) {
                AuditLog::record('auth.2fa_failed', 'user', $user->id, null, null, $user, $request);

                return response()->json(['message' => 'Invalid 2FA verification code.'], 401);
            }
        }

        $user->failed_login_attempts = 0;
        $user->locked_until = null;
        $user->last_login_at = now();
        $user->last_login_ip = $request->ip();
        $user->save();

        $ability = $user->isStaff() ? ['staff', $user->role_type] : ['customer'];
        $ttl = $user->isStaff() ? now()->addHours(8) : now()->addDays(7);
        $token = $user->createToken(($data['portal'] ?? 'storefront').'-token', $ability, $ttl)->plainTextToken;

        AuditLog::record('auth.login', 'user', $user->id, null, [
            'portal' => $data['portal'] ?? 'storefront',
            'upgraded_legacy_hash' => $upgradedLegacy,
        ], $user, $request);

        return response()->json([
            'token' => $token,
            'user' => $this->formatUser($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $this->formatUser($request->user())]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['nullable', 'string', 'max:32'],
            'company' => ['nullable', 'string', 'max:160'],
            'billing_address' => ['nullable', 'array'],
            'shipping_address' => ['nullable', 'array'],
        ]);

        $user->update([
            'name' => strip_tags($data['name']),
            'phone' => $data['phone'] ?? $user->phone,
            'company' => $data['company'] ?? $user->company,
            'billing_address' => $data['billing_address'] ?? $user->billing_address,
            'shipping_address' => $data['shipping_address'] ?? $user->shipping_address,
        ]);

        return response()->json(['user' => $this->formatUser($user->fresh())]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'confirmed', Password::min(10)->mixedCase()->numbers()->symbols()],
        ]);

        if (! Hash::check($data['current_password'], $user->password)) {
            return response()->json(['message' => 'Current password is incorrect.'], 422);
        }

        $user->update(['password' => Hash::make($data['password'])]);
        // Revoke all other tokens on password change (ASVS V3)
        $currentId = $user->currentAccessToken()?->id;
        $user->tokens()->where('id', '!=', $currentId)->delete();

        AuditLog::record('auth.password_changed', 'user', $user->id, null, null, $user, $request);

        return response()->json(['message' => 'Password updated and other sessions revoked.']);
    }

    public function setupTwoFactor(Request $request): JsonResponse
    {
        $user = $request->user();
        $google2fa = new Google2FA();
        $secret = $google2fa->generateSecretKey(32);

        $recoveryCodes = [];
        for ($i = 0; $i < 8; $i++) {
            $recoveryCodes[] = strtoupper(Str::random(4).'-'.Str::random(4));
        }

        $user->update([
            'two_factor_secret' => $secret,
            'two_factor_recovery_codes' => $recoveryCodes,
            'two_factor_confirmed_at' => null,
        ]);

        $qrUrl = $google2fa->getQRCodeUrl('Alfa Energy Tech', $user->email, $secret);
        $renderer = new ImageRenderer(new RendererStyle(220), new SvgImageBackEnd());
        $svg = (new Writer($renderer))->writeString($qrUrl);

        return response()->json([
            'secret' => $secret,
            'qr_svg' => $svg,
            'recovery_codes' => $recoveryCodes,
        ]);
    }

    public function confirmTwoFactor(Request $request): JsonResponse
    {
        $request->validate(['code' => ['required', 'string', 'size:6']]);
        $user = $request->user();

        if (empty($user->two_factor_secret)) {
            return response()->json(['message' => '2FA setup has not been initiated.'], 422);
        }

        $google2fa = new Google2FA();
        if (! $google2fa->verifyKey($user->two_factor_secret, $request->code)) {
            return response()->json(['message' => 'Invalid authenticator code.'], 422);
        }

        $user->update(['two_factor_confirmed_at' => now()]);
        AuditLog::record('security.2fa_enabled', 'user', $user->id, null, null, $user, $request);

        return response()->json([
            'message' => 'Two-factor authentication enabled.',
            'user' => $this->formatUser($user->fresh()),
        ]);
    }

    public function disableTwoFactor(Request $request): JsonResponse
    {
        $request->validate(['password' => ['required', 'string']]);
        $user = $request->user();

        if (! Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Invalid password.'], 422);
        }

        $user->update([
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_confirmed_at' => null,
        ]);
        AuditLog::record('security.2fa_disabled', 'user', $user->id, null, null, $user, $request);

        return response()->json([
            'message' => 'Two-factor authentication disabled.',
            'user' => $this->formatUser($user->fresh()),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json(['message' => 'Logged out.']);
    }

    public function logoutAll(Request $request): JsonResponse
    {
        $user = $request->user();
        $user?->tokens()->delete();
        AuditLog::record('auth.logout_all', 'user', $user?->id, null, null, $user, $request);

        return response()->json(['message' => 'All active sessions revoked.']);
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'company' => $user->company,
            'role_type' => $user->role_type,
            'roles' => $user->getRoleNames()->values(),
            'permissions' => $user->getAllPermissions()->pluck('name')->values(),
            'can_apply_discount' => $user->canApplyDiscount(),
            'two_factor_enabled' => $user->hasTwoFactorEnabled(),
            'billing_address' => $user->billing_address,
            'shipping_address' => $user->shipping_address,
            'last_login_at' => $user->last_login_at,
        ];
    }
}
