# OWASP ASVS 5.0 (Level 3 Target) Security Implementation Checklist

This document maps the security controls implemented in the **Alfa Energy Tech** platform (`dev.alfa.lk`, `api.alfa.lk`, `admin.alfa.lk`) and notes infrastructure items to strengthen as hosting scales.

## Implemented Controls

| ASVS Domain | Control Implemented | Location |
|---|---|---|
| **V2 Authentication** | Argon2id password hashing (`memory=65536, time=4`) | `apps/api/config/hashing.php` |
| **V2 Password Policy** | Minimum 10 chars, mixed case, numeric & symbol enforcement | `AuthController::register`, `updatePassword` |
| **V2 Legacy Upgrade** | WordPress `$wp$2y$` hashes verified once and transparently upgraded to Argon2id | `User::verifyLegacyPassword`, `AuthController::login` |
| **V2 Multi-Factor Auth** | TOTP 2FA (Google Authenticator / Authy) with encrypted secret + 8 recovery codes | `AuthController::setupTwoFactor`, `confirmTwoFactor`, `login` |
| **V2 Brute-Force Defense** | Per-account lockout (15 min after 5 failures) + API rate throttling | `AuthController::login`, `routes/api.php` |
| **V3 Session Management** | Expiring Sanctum tokens (8h staff / 7d customer), revoke-other-sessions on password change, `logout-all` | `AuthController` |
| **V4 Access Control** | Deny-by-default server-side RBAC (`owner`, `admin`, `sales`, `editor`, `customer`), Spatie permissions middleware, object-level ownership checks (IDOR protection) | `EnsureStaffRole`, `AccountController`, `QuotationController` |
| **V5 Input Validation & Sanitization** | Strict Laravel validation rules, Eloquent parameterized queries only, allow-list HTML sanitizer stripping scripts/iframes/event handlers | `HtmlSanitizer`, all Controllers |
| **V6 Cryptography** | Encrypted-at-rest 2FA secrets & recovery codes (`APP_KEY` AES-256-GCM) | `User::$casts` |
| **V7 Audit Logging** | Append-only `audit_logs` table recording logins, failed logins, manual orders, admin/sales discounts, invoice emails, product mutations | `AuditLog::record` |
| **V12 File Security** | MIME magic-byte signature validation (`getMimeType()`), 5MB/10MB size limits, randomized filenames, private local storage outside webroot for payment slips & uploaded PDFs, signed expiring URLs for guest quotations | `CheckoutController::uploadSlip`, `AdminProductController`, `QuotationController` |
| **V13 Business Logic** | Server-side authoritative LKR pricing, coupon validation, weight-based shipping calculation (never trusting client totals) | `CheckoutController::placeOrder`, `CartController` |
| **V14 HTTP Security Headers** | `X-Content-Type-Options: nosniff`, `X-Frame-Options`, strict `Content-Security-Policy`, `Referrer-Policy`, `Permissions-Policy`, HSTS preload over HTTPS, `X-Powered-By` removed | `SecurityHeaders`, `apps/storefront/next.config.ts`, `apps/admin/public/.htaccess` |

## Shared Hosting Gaps & Future Hardening Path (for Formal L3 Audit)
1. **Hardware Security Modules (HSM) / Vault**: Hostinger shared hosting stores `APP_KEY` and payment keys in `.env`; upgrade to KMS/Vault if migrating to Cloud/VPS.
2. **Enforce Mandatory Staff 2FA**: Once all staff enroll TOTP in `/account` or Admin, enable mandatory 2FA enforcement in `EnsureStaffRole`.
3. **Payment Gateway Sandbox/Live Webhooks**: When OnePay & Koko merchant keys are added, enforce HMAC signature verification, replay-window timestamps, and idempotency keys on webhook callbacks.
4. **Independent Verification**: Schedule an external OWASP ASVS L3 penetration test before formal certification.
