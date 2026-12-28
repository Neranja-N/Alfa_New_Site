<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\GoogleReview;
use App\Models\SiteSetting;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class GoogleReviewController extends Controller
{
    private const CONFIG_KEY = 'google_reviews_config';

    private function defaultConfig(): array
    {
        return [
            'business_name' => 'Alfa Energy',
            'rating' => 4.9,
            'total_reviews' => 103,
            'maps_url' => 'https://maps.google.com/maps?cid=15978281395682250189',
            'write_review_url' => 'https://search.google.com/local/writereview?placeid=ChIJWV38sgatC60RzY3f1kVCvt0',
            'place_id' => 'ChIJWV38sgatC60RzY3f1kVCvt0',
            'oauth_client_id' => '524357214407-p0pasmvm9lnfvbf0egtbepd58n4qa1gl.apps.googleusercontent.com',
            'oauth_client_secret_enc' => '',
            'oauth_access_token_enc' => '',
            'oauth_refresh_token_enc' => '',
            'oauth_expires_at' => null,
            'oauth_connected_at' => null,
            'gbp_location_path' => '',
            'gbp_location_title' => '',
            'auto_sync' => true,
            'last_synced_at' => null,
        ];
    }

    private function getConfig(): array
    {
        if (! Schema::hasTable('site_settings')) {
            return $this->defaultConfig();
        }
        $saved = SiteSetting::getValue(self::CONFIG_KEY, []);

        return array_merge($this->defaultConfig(), is_array($saved) ? $saved : []);
    }

    private function saveConfig(array $updates): array
    {
        $merged = array_merge($this->getConfig(), $updates);
        SiteSetting::setValue(self::CONFIG_KEY, $merged, 'google_reviews');

        return $merged;
    }

    private function decryptSafe(?string $cipher): string
    {
        if (! $cipher) {
            return '';
        }
        try {
            return Crypt::decryptString($cipher);
        } catch (\Throwable) {
            return '';
        }
    }

    private function resolveOAuthCredentials(array $cfg): array
    {
        $clientId = trim((string) ($cfg['oauth_client_id'] ?: env('GOOGLE_GBP_CLIENT_ID', '')));
        $secretFromDb = $this->decryptSafe($cfg['oauth_client_secret_enc'] ?? '');
        $clientSecret = trim($secretFromDb !== '' ? $secretFromDb : (string) env('GOOGLE_GBP_CLIENT_SECRET', ''));

        return [$clientId, $clientSecret];
    }

    private function resolveRedirectUri(Request $request): string
    {
        $host = strtolower($request->getHost());
        if (in_array($host, ['127.0.0.1', 'localhost'], true)) {
            return 'http://127.0.0.1:8000/api/v1/admin/google-reviews/oauth/callback';
        }

        return 'https://api.alfa.lk/api/v1/admin/google-reviews/oauth/callback';
    }

    /**
     * Build an HTTP client with a verified Mozilla CA bundle on Windows dev machines
     * where php.ini lacks curl.cainfo, while using native system CAs on Linux/Hostinger.
     */
    private function googleHttp(): \Illuminate\Http\Client\PendingRequest
    {
        $req = Http::acceptJson();

        if (PHP_OS_FAMILY === 'Windows' && ! ini_get('curl.cainfo') && ! ini_get('openssl.cafile')) {
            $candidates = [
                'C:\\Program Files\\Git\\usr\\ssl\\certs\\ca-bundle.crt',
                'C:\\Program Files\\Git\\mingw64\\etc\\ssl\\certs\\ca-bundle.crt',
            ];
            foreach ($candidates as $caPath) {
                if (is_file($caPath)) {
                    return $req->withOptions(['verify' => $caPath]);
                }
            }
        }

        return $req;
    }

    private function buildSummary(): array
    {
        $cfg = $this->getConfig();

        return [
            'business_name' => (string) $cfg['business_name'],
            'rating' => (float) $cfg['rating'],
            'total_reviews' => (int) $cfg['total_reviews'],
            'maps_url' => (string) $cfg['maps_url'],
            'write_review_url' => (string) $cfg['write_review_url'],
            'last_synced_at' => $cfg['last_synced_at'] ?? null,
        ];
    }

    private function maskSecret(string $val): string
    {
        if ($val === '') {
            return '';
        }
        if (strlen($val) <= 10) {
            return '••••••••';
        }

        return substr($val, 0, 6) . str_repeat('•', 12) . substr($val, -4);
    }

    /**
     * Public endpoint: GET /api/v1/google-reviews
     */
    public function publicIndex(): JsonResponse
    {
        if (! Schema::hasTable('google_reviews')) {
            return response()->json([
                'summary' => $this->buildSummary(),
                'reviews' => [],
            ]);
        }

        // 24-hour cached background Google Business OAuth sync
        $cfg = $this->getConfig();
        $autoSync = (bool) ($cfg['auto_sync'] ?? false);
        if ($autoSync && ! Cache::has('alfa_google_reviews_synced_24h')) {
            Cache::put('alfa_google_reviews_synced_24h', true, now()->addHours(24));
            try {
                if (! empty($cfg['oauth_refresh_token_enc'])) {
                    $this->performGbpOAuthSync();
                }
            } catch (\Throwable) {
                // Silent fallback to stored DB reviews
            }
        }

        $reviews = GoogleReview::query()
            ->where('is_visible', true)
            ->orderBy('sort_order')
            ->orderByDesc('reviewed_at')
            ->orderByDesc('id')
            ->limit(150)
            ->get();

        return response()->json([
            'summary' => $this->buildSummary(),
            'reviews' => $reviews,
        ]);
    }

    /**
     * Admin overview: GET /api/v1/admin/google-reviews
     */
    public function adminIndex(): JsonResponse
    {
        $cfg = $this->getConfig();
        [$oauthClientId, $oauthClientSecret] = $this->resolveOAuthCredentials($cfg);
        $hasRefreshToken = $this->decryptSafe($cfg['oauth_refresh_token_enc'] ?? '') !== ''
            || $this->decryptSafe($cfg['oauth_access_token_enc'] ?? '') !== '';

        $reviews = Schema::hasTable('google_reviews')
            ? GoogleReview::query()->orderBy('sort_order')->orderByDesc('reviewed_at')->orderByDesc('id')->get()
            : collect();

        return response()->json([
            'summary' => $this->buildSummary(),
            'config' => [
                'oauth_client_id' => $oauthClientId,
                'has_oauth_secret' => $oauthClientSecret !== '',
                'masked_oauth_secret' => $this->maskSecret($oauthClientSecret),
                'oauth_connected' => $hasRefreshToken,
                'oauth_connected_at' => $cfg['oauth_connected_at'] ?? null,
                'gbp_location_title' => (string) ($cfg['gbp_location_title'] ?? ''),
                'auto_sync' => (bool) ($cfg['auto_sync'] ?? true),
            ],
            'reviews' => $reviews,
        ]);
    }

    /**
     * Admin update summary & OAuth config: PUT /api/v1/admin/google-reviews/settings
     */
    public function updateSettings(Request $request): JsonResponse
    {
        $data = $request->validate([
            'business_name' => 'required|string|max:120',
            'rating' => 'required|numeric|min:1|max:5',
            'total_reviews' => 'required|integer|min:1|max:100000',
            'maps_url' => 'required|url|max:500',
            'write_review_url' => 'required|url|max:500',
            'oauth_client_id' => 'nullable|string|max:240',
            'oauth_client_secret' => 'nullable|string|max:240',
            'auto_sync' => 'nullable|boolean',
        ]);

        $updates = [
            'business_name' => strip_tags($data['business_name']),
            'rating' => round((float) $data['rating'], 1),
            'total_reviews' => (int) $data['total_reviews'],
            'maps_url' => $data['maps_url'],
            'write_review_url' => $data['write_review_url'],
        ];

        if (array_key_exists('oauth_client_id', $data)) {
            $updates['oauth_client_id'] = trim((string) $data['oauth_client_id']);
        }
        if (! empty($data['oauth_client_secret']) && ! str_contains($data['oauth_client_secret'], '•')) {
            $updates['oauth_client_secret_enc'] = Crypt::encryptString(trim($data['oauth_client_secret']));
        }
        if (array_key_exists('auto_sync', $data)) {
            $updates['auto_sync'] = (bool) $data['auto_sync'];
        }
        $this->saveConfig($updates);

        Cache::forget('alfa_google_reviews_synced_24h');
        AuditLog::record('google_reviews.settings_updated', 'site_setting', null, null, ['rating' => $data['rating'], 'total' => $data['total_reviews']], $request->user(), $request);

        return $this->adminIndex();
    }

    /* =========================================================================
       GOOGLE BUSINESS PROFILE OAUTH 2.0 (FULL 103+ REVIEWS SYNC)
       ========================================================================= */

    /**
     * Step 1: Generate Google OAuth 2.0 Consent URL
     * GET /api/v1/admin/google-reviews/oauth/url
     */
    public function oauthUrl(Request $request): JsonResponse
    {
        $cfg = $this->getConfig();
        [$clientId, $clientSecret] = $this->resolveOAuthCredentials($cfg);

        if ($clientId === '' || $clientSecret === '') {
            return response()->json([
                'message' => 'Please enter and save your Google OAuth Client ID and Client Secret first.',
            ], 422);
        }

        $returnOrigin = trim((string) $request->query('return_origin', env('ADMIN_URL', 'http://localhost:5173')));
        $allowedOrigins = [
            'http://localhost:5173',
            'http://127.0.0.1:5173',
            'https://admin.alfa.lk',
        ];
        if (! in_array(rtrim($returnOrigin, '/'), $allowedOrigins, true)) {
            $returnOrigin = rtrim((string) env('ADMIN_URL', 'http://localhost:5173'), '/');
        } else {
            $returnOrigin = rtrim($returnOrigin, '/');
        }

        $state = Str::random(48);
        Cache::put('gbp_oauth_state_' . $state, [
            'return_origin' => $returnOrigin,
            'user_id' => $request->user()?->id,
        ], now()->addMinutes(15));

        $redirectUri = $this->resolveRedirectUri($request);

        $query = http_build_query([
            'client_id' => $clientId,
            'redirect_uri' => $redirectUri,
            'response_type' => 'code',
            'scope' => 'https://www.googleapis.com/auth/business.manage',
            'access_type' => 'offline',
            'include_granted_scopes' => 'true',
            'prompt' => 'consent',
            'state' => $state,
        ]);

        return response()->json([
            'auth_url' => 'https://accounts.google.com/o/oauth2/v2/auth?' . $query,
            'redirect_uri' => $redirectUri,
        ]);
    }

    /**
     * Step 2: Public OAuth 2.0 Redirect Callback from Google
     * GET /api/v1/admin/google-reviews/oauth/callback
     */
    public function oauthCallback(Request $request): RedirectResponse
    {
        $state = (string) $request->query('state', '');
        $statePayload = $state !== '' ? Cache::pull('gbp_oauth_state_' . $state) : null;

        $defaultReturn = str_contains(strtolower($request->getHost()), 'alfa.lk')
            ? 'https://admin.alfa.lk'
            : 'http://localhost:5173';

        if (! is_array($statePayload)) {
            return redirect()->away($defaultReturn . '/google-reviews?oauth_error=' . urlencode('OAuth state expired or invalid. Please click Connect Google Business again.'));
        }

        $returnOrigin = $statePayload['return_origin'] ?? $defaultReturn;

        if ($err = $request->query('error')) {
            return redirect()->away($returnOrigin . '/google-reviews?oauth_error=' . urlencode('Google authorization cancelled: ' . $err));
        }

        $code = (string) $request->query('code', '');
        if ($code === '') {
            return redirect()->away($returnOrigin . '/google-reviews?oauth_error=' . urlencode('Missing authorization code from Google.'));
        }

        $cfg = $this->getConfig();
        [$clientId, $clientSecret] = $this->resolveOAuthCredentials($cfg);
        $redirectUri = $this->resolveRedirectUri($request);

        try {
            $tokenResp = $this->googleHttp()->asForm()->timeout(20)->post('https://oauth2.googleapis.com/token', [
                'code' => $code,
                'client_id' => $clientId,
                'client_secret' => $clientSecret,
                'redirect_uri' => $redirectUri,
                'grant_type' => 'authorization_code',
            ]);
        } catch (\Throwable $e) {
            return redirect()->away($returnOrigin . '/google-reviews?oauth_error=' . urlencode('Google OAuth connection error: ' . $e->getMessage()));
        }

        if (! $tokenResp->successful() || empty($tokenResp->json('access_token'))) {
            $errMsg = $tokenResp->json('error_description') ?? $tokenResp->json('error') ?? 'Token exchange failed.';

            return redirect()->away($returnOrigin . '/google-reviews?oauth_error=' . urlencode('Google OAuth token exchange failed: ' . $errMsg));
        }

        $accessToken = (string) $tokenResp->json('access_token');
        $refreshToken = (string) ($tokenResp->json('refresh_token') ?? '');
        $expiresIn = (int) ($tokenResp->json('expires_in') ?? 3500);

        $updates = [
            'oauth_access_token_enc' => Crypt::encryptString($accessToken),
            'oauth_expires_at' => now()->addSeconds(max(60, $expiresIn - 60))->toIso8601String(),
            'oauth_connected_at' => now()->toIso8601String(),
            'auto_sync' => true,
        ];
        if ($refreshToken !== '') {
            $updates['oauth_refresh_token_enc'] = Crypt::encryptString($refreshToken);
        }
        $this->saveConfig($updates);

        // Immediately attempt full 103+ review sync!
        try {
            $syncRes = $this->performGbpOAuthSync();

            return redirect()->away($returnOrigin . '/google-reviews?oauth=synced&count=' . $syncRes['upserted'] . '&total=' . $syncRes['total_reviews']);
        } catch (\Throwable $e) {
            return redirect()->away($returnOrigin . '/google-reviews?oauth=connected&sync_note=' . urlencode($e->getMessage()));
        }
    }

    /**
     * Manual trigger for Google Business Profile OAuth sync (all 103+ reviews)
     * POST /api/v1/admin/google-reviews/sync-oauth
     */
    public function syncOAuth(Request $request): JsonResponse
    {
        try {
            $res = $this->performGbpOAuthSync();
            AuditLog::record('google_reviews.oauth_synced', 'google_review', null, null, $res, $request->user(), $request);

            return response()->json([
                'message' => "Synced {$res['upserted']} Google Business reviews (Overall: {$res['rating']} ★ across {$res['total_reviews']} total reviews).",
                'result' => $res,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Disconnect stored Google OAuth tokens
     * POST /api/v1/admin/google-reviews/oauth/disconnect
     */
    public function disconnectOAuth(Request $request): JsonResponse
    {
        $this->saveConfig([
            'oauth_access_token_enc' => '',
            'oauth_refresh_token_enc' => '',
            'oauth_expires_at' => null,
            'oauth_connected_at' => null,
        ]);
        AuditLog::record('google_reviews.oauth_disconnected', 'site_setting', null, null, null, $request->user(), $request);

        return $this->adminIndex();
    }

    private function getValidOAuthAccessToken(): string
    {
        $cfg = $this->getConfig();
        $access = $this->decryptSafe($cfg['oauth_access_token_enc'] ?? '');
        $refresh = $this->decryptSafe($cfg['oauth_refresh_token_enc'] ?? '');
        $expiresAt = ! empty($cfg['oauth_expires_at']) ? Carbon::parse($cfg['oauth_expires_at']) : null;

        if ($access !== '' && $expiresAt && $expiresAt->isFuture()) {
            return $access;
        }

        if ($refresh === '') {
            if ($access !== '') {
                return $access;
            }
            throw new \RuntimeException('Google Business account is not connected yet. Click "Connect Google Business Account" first.');
        }

        [$clientId, $clientSecret] = $this->resolveOAuthCredentials($cfg);
        $resp = $this->googleHttp()->asForm()->timeout(15)->post('https://oauth2.googleapis.com/token', [
            'client_id' => $clientId,
            'client_secret' => $clientSecret,
            'refresh_token' => $refresh,
            'grant_type' => 'refresh_token',
        ]);

        if (! $resp->successful() || empty($resp->json('access_token'))) {
            $err = $resp->json('error_description') ?? $resp->json('error') ?? 'Could not refresh token.';
            throw new \RuntimeException('Google OAuth refresh failed: ' . $err . '. Please click "Connect Google Business Account" to reconnect.');
        }

        $newAccess = (string) $resp->json('access_token');
        $expiresIn = (int) ($resp->json('expires_in') ?? 3500);
        $this->saveConfig([
            'oauth_access_token_enc' => Crypt::encryptString($newAccess),
            'oauth_expires_at' => now()->addSeconds(max(60, $expiresIn - 60))->toIso8601String(),
        ]);

        return $newAccess;
    }

    private function discoverGbpLocationPath(string $accessToken): string
    {
        $cfg = $this->getConfig();
        if (! empty($cfg['gbp_location_path']) && preg_match('#^(accounts/[^/]+/)?locations/[^/]+$#', $cfg['gbp_location_path'])) {
            return $cfg['gbp_location_path'];
        }

        // 1. List Business Profile accounts
        $accResp = $this->googleHttp()->withToken($accessToken)
            ->timeout(20)
            ->get('https://mybusinessaccountmanagement.googleapis.com/v1/accounts');

        if (! $accResp->successful()) {
            $err = $accResp->json('error.message') ?? ('HTTP ' . $accResp->status());
            throw new \RuntimeException(
                'Connected to Google OAuth, but listing Business Accounts returned: ' . $err .
                ' (Make sure "My Business Account Management API" and "My Business Business Information API" are enabled in Google Cloud Console → APIs & Services → Library).'
            );
        }

        $accounts = $accResp->json('accounts', []);
        if (empty($accounts)) {
            throw new \RuntimeException('No Google Business Profile accounts were found on the connected Google user. Please sign in with the Google email that owns the Alfa Energy listing.');
        }

        $chosenPath = null;
        $chosenTitle = null;
        $updates = [];

        foreach ($accounts as $acc) {
            $accName = $acc['name'] ?? null; // e.g. "accounts/1122334455"
            if (! $accName) {
                continue;
            }

            $locResp = $this->googleHttp()->withToken($accessToken)
                ->timeout(20)
                ->get("https://mybusinessbusinessinformation.googleapis.com/v1/{$accName}/locations", [
                    'readMask' => 'name,title,metadata',
                    'pageSize' => 50,
                ]);

            if (! $locResp->successful()) {
                continue;
            }

            foreach (($locResp->json('locations', []) ?? []) as $loc) {
                $locName = $loc['name'] ?? null; // e.g. "locations/99887766"
                $title = (string) ($loc['title'] ?? '');
                if (! $locName) {
                    continue;
                }
                $fullPath = "{$accName}/{$locName}";

                if (! $chosenPath || stripos($title, 'alfa') !== false) {
                    $chosenPath = $fullPath;
                    $chosenTitle = $title;
                    $meta = $loc['metadata'] ?? [];
                    if (! empty($meta['mapsUri'])) {
                        $updates['maps_url'] = $meta['mapsUri'];
                    }
                    if (! empty($meta['newReviewUri'])) {
                        $updates['write_review_url'] = $meta['newReviewUri'];
                    }
                    if (! empty($meta['placeId'])) {
                        $updates['place_id'] = $meta['placeId'];
                    }
                    if (stripos($title, 'alfa') !== false) {
                        break 2;
                    }
                }
            }
        }

        if (! $chosenPath) {
            throw new \RuntimeException(
                'Could not automatically discover a Business Location. Ensure "My Business Business Information API" is enabled in Google Cloud Console, or enter accounts/{accountId}/locations/{locationId} manually.'
            );
        }

        $updates['gbp_location_path'] = $chosenPath;
        if ($chosenTitle) {
            $updates['gbp_location_title'] = $chosenTitle;
        }
        $this->saveConfig($updates);

        return $chosenPath;
    }

    private function inferSolutionTopic(string $comment, ?string $ownerReply): ?string
    {
        $haystack = strtolower($comment . ' ' . ($ownerReply ?? ''));
        if (str_contains($haystack, 'isolation transformer') || str_contains($haystack, 'transformer')) {
            return 'Isolation Transformers';
        }
        if (str_contains($haystack, 'online ups')) {
            return 'Online UPS';
        }
        if (str_contains($haystack, 'line interactive') || str_contains($haystack, 'sline')) {
            return 'Line-Interactive UPS';
        }
        if (str_contains($haystack, 'solar')) {
            return 'Solar & Inverter';
        }
        if (str_contains($haystack, 'inverter')) {
            return 'Inverter Backup';
        }
        if (str_contains($haystack, 'air condition') || preg_match('/\bhvac\b|\ba\/c\b/', $haystack)) {
            return 'HVAC Solutions';
        }
        if (str_contains($haystack, 'ups') && str_contains($haystack, 'batter')) {
            return 'UPS & Batteries';
        }
        if (str_contains($haystack, 'batter')) {
            return 'Battery Backup';
        }
        if (str_contains($haystack, 'ups')) {
            return 'UPS Systems';
        }

        return null;
    }

    private function performGbpOAuthSync(): array
    {
        $accessToken = $this->getValidOAuthAccessToken();
        $locationPath = $this->discoverGbpLocationPath($accessToken);

        // Extract standalone "locations/{id}" for Business Profile Reviews API (v1alpha)
        $locationOnly = preg_match('#(locations/[^/]+)$#', $locationPath, $m) ? $m[1] : $locationPath;

        $ratingMap = ['ONE' => 1, 'TWO' => 2, 'THREE' => 3, 'FOUR' => 4, 'FIVE' => 5];
        $pageToken = null;
        $upserted = 0;
        $avgRating = null;
        $totalCount = null;
        $pageSafety = 0;

        // Fetch aggregate rating & review count from Business Profile Reviews v1alpha reviewSummary
        try {
            $sumResp = $this->googleHttp()
                ->withToken($accessToken)
                ->timeout(15)
                ->get("https://businessprofilereviews.googleapis.com/v1alpha/{$locationOnly}/reviewSummary");
            if ($sumResp->successful()) {
                if ($sumResp->json('averageRating') !== null) {
                    $avgRating = round((float) $sumResp->json('averageRating'), 1);
                }
                if ($sumResp->json('reviewCount') !== null) {
                    $totalCount = (int) $sumResp->json('reviewCount');
                }
            }
        } catch (\Throwable) {
            // Will fall back to response fields or saved config
        }

        // Business Profile Reviews API v1alpha first, falling back to legacy My Business v4
        $endpoints = [
            "https://businessprofilereviews.googleapis.com/v1alpha/{$locationOnly}/reviews",
            "https://mybusiness.googleapis.com/v4/{$locationPath}/reviews",
        ];
        $workingEndpoint = null;

        do {
            $pageSafety++;
            $query = ['pageSize' => 50];
            if ($pageToken) {
                $query['pageToken'] = $pageToken;
            }

            $resp = null;
            $errors = [];
            foreach (($workingEndpoint ? [$workingEndpoint] : $endpoints) as $ep) {
                $tryResp = $this->googleHttp()->withToken($accessToken)->timeout(25)->get($ep, $query);
                if ($tryResp->successful()) {
                    $workingEndpoint = $ep;
                    $resp = $tryResp;
                    break;
                }
                $errors[] = $tryResp->json('error.message') ?? ('HTTP ' . $tryResp->status());
            }

            if (! $resp) {
                throw new \RuntimeException('Google Business Reviews API returned: ' . implode(' | ', $errors));
            }

            if ($avgRating === null && $resp->json('averageRating') !== null) {
                $avgRating = round((float) $resp->json('averageRating'), 1);
            }
            if ($totalCount === null && ($resp->json('totalReviewCount') ?? $resp->json('reviewCount')) !== null) {
                $totalCount = (int) ($resp->json('totalReviewCount') ?? $resp->json('reviewCount'));
            }

            foreach (($resp->json('reviews', []) ?? []) as $rev) {
                $author = trim((string) ($rev['reviewer']['displayName'] ?? 'Google User'));
                $comment = trim((string) ($rev['comment'] ?? ''));

                if ($comment === '') {
                    continue;
                }

                // Strip Google auto-translation markers if appended
                $comment = trim((string) preg_replace('/\s*\(Translated by Google\)\s*/i', ' ', $comment));

                $starRaw = strtoupper((string) ($rev['starRating'] ?? 'FIVE'));
                $stars = $ratingMap[$starRaw] ?? (is_numeric($starRaw) ? max(1, min(5, (int) $starRaw)) : 5);

                $createTime = ! empty($rev['createTime']) ? Carbon::parse($rev['createTime']) : null;
                $relativeTime = $createTime ? $createTime->diffForHumans() : 'Google Review';
                $ownerReply = ! empty($rev['reviewReply']['comment'])
                    ? trim(strip_tags((string) $rev['reviewReply']['comment']))
                    : null;

                $extId = ! empty($rev['reviewId'])
                    ? 'gbp-' . $rev['reviewId']
                    : 'google-' . sha1(strtolower($author));

                // Match any earlier manually bulk-imported row by the same author so we upgrade it in-place with avatar & timestamp!
                $existing = GoogleReview::where('external_id', $extId)
                    ->orWhere('external_id', 'google-' . sha1(strtolower($author)))
                    ->first();

                $avatarUrl = $rev['reviewer']['profilePhotoUri']
                    ?? $rev['reviewer']['profilePhotoUrl']
                    ?? ($existing?->author_avatar);

                $topic = $existing?->topic ?: $this->inferSolutionTopic($comment, $ownerReply);

                $attrs = [
                    'external_id' => $extId,
                    'author_name' => substr(strip_tags($author), 0, 160),
                    'author_avatar' => $avatarUrl,
                    'rating' => $stars,
                    'relative_time' => substr($relativeTime, 0, 80),
                    'reviewed_at' => $createTime,
                    'comment' => strip_tags($comment),
                    'owner_reply' => $ownerReply,
                    'topic' => $topic,
                    'source' => 'google',
                    'is_visible' => $existing ? $existing->is_visible : true,
                ];

                if ($existing) {
                    $existing->update($attrs);
                } else {
                    GoogleReview::create($attrs);
                }
                $upserted++;
            }

            $pageToken = $resp->json('nextPageToken');
        } while (! empty($pageToken) && $pageSafety < 20);

        $cfg = $this->getConfig();
        $finalRating = $avgRating ?? (float) $cfg['rating'];
        $finalTotal = $totalCount ?? max((int) $cfg['total_reviews'], $upserted);

        $this->saveConfig([
            'rating' => $finalRating,
            'total_reviews' => $finalTotal,
            'last_synced_at' => now()->toIso8601String(),
        ]);

        return [
            'rating' => $finalRating,
            'total_reviews' => $finalTotal,
            'upserted' => $upserted,
            'location' => $locationPath,
        ];
    }

    /**
     * Toggle whether a synced Google review is displayed on the public website
     * PATCH /api/v1/admin/google-reviews/{id}/visibility
     */
    public function toggleVisibility(Request $request, int $id): JsonResponse
    {
        $review = GoogleReview::findOrFail($id);
        $review->update(['is_visible' => ! $review->is_visible]);
        AuditLog::record(
            'google_review.visibility_toggled',
            'google_review',
            $review->id,
            null,
            ['author' => $review->author_name, 'is_visible' => $review->is_visible],
            $request->user(),
            $request
        );

        return response()->json(['review' => $review]);
    }
}
