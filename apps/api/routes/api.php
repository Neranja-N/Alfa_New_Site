<?php

use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\Admin\AdminBlogController;
use App\Http\Controllers\Api\Admin\AdminInquiryController;
use App\Http\Controllers\Api\Admin\AdminOrderController;
use App\Http\Controllers\Api\Admin\AdminProductController;
use App\Http\Controllers\Api\Admin\AdminProjectController;
use App\Http\Controllers\Api\Admin\AdminQuotationController;
use App\Http\Controllers\Api\Admin\AdminSettingsController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BlogController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\CheckoutController;
use App\Http\Controllers\Api\ClientLogoController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\GoogleReviewController;
use App\Http\Controllers\Api\MetaCatalogFeedController;
use App\Http\Controllers\Api\PartnerReviewController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\QuotationController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public catalog & SEO endpoints
    Route::get('/home', [CatalogController::class, 'home']);
    Route::get('/categories', [CatalogController::class, 'categories']);
    Route::get('/products', [CatalogController::class, 'products']);
    Route::get('/products/search', [CatalogController::class, 'search'])->middleware('throttle:90,1');
    Route::get('/products/compare', [CatalogController::class, 'compare']);
    Route::get('/products/{slug}', [CatalogController::class, 'show']);
    Route::get('/products/{slug}/spec-sheet', [CatalogController::class, 'specSheet']);
    Route::post('/products/{slug}/reviews', [CatalogController::class, 'storeReview'])->middleware('throttle:10,1');
    Route::get('/sitemap-data', [CatalogController::class, 'sitemapData']);

    // Blog
    Route::get('/blog', [BlogController::class, 'index']);
    Route::get('/blog/{slug}', [BlogController::class, 'show']);

    // Projects Portfolio
    Route::get('/projects', [ProjectController::class, 'index']);
    Route::get('/projects/{slug}', [ProjectController::class, 'show']);

    // Verified Google Business Reviews & Public Google OAuth 2.0 Redirect Callback
    Route::get('/google-reviews', [GoogleReviewController::class, 'publicIndex']);
    Route::get('/admin/google-reviews/oauth/callback', [GoogleReviewController::class, 'oauthCallback'])->middleware('throttle:20,1');

    // Business Partner & Vendor Endorsements (Admin-managed)
    Route::get('/partner-reviews', [PartnerReviewController::class, 'publicIndex']);

    // Clients & Institutions Powered by Alfa Logos (Admin-managed)
    Route::get('/client-logos', [ClientLogoController::class, 'publicIndex']);

    // Contact Form (dispatches email to info@alfa.lk & logs inquiry)
    Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:10,1');

    // Public Meta / Facebook Commerce Manager Scheduled Feeds (XML & CSV — rate-limited)
    Route::get('/feeds/meta-catalog.xml', [MetaCatalogFeedController::class, 'xml'])->middleware('throttle:30,1')->name('api.feeds.meta.xml');
    Route::get('/feeds/meta-catalog.csv', [MetaCatalogFeedController::class, 'csv'])->middleware('throttle:30,1')->name('api.feeds.meta.csv');

    // Cart (guest via X-Cart-Session header or authenticated user)
    Route::get('/cart', [CartController::class, 'show']);
    Route::post('/cart/items', [CartController::class, 'addItem']);
    Route::patch('/cart/items/{productId}', [CartController::class, 'updateItem']);
    Route::delete('/cart/items/{productId}', [CartController::class, 'removeItem']);
    Route::post('/cart/save-for-later/{productId}', [CartController::class, 'saveForLater']);
    Route::post('/cart/move-to-cart/{productId}', [CartController::class, 'moveToCart']);
    Route::post('/cart/coupon', [CartController::class, 'applyCoupon']);
    Route::delete('/cart/coupon', [CartController::class, 'removeCoupon']);

    // Checkout & Quotations
    Route::get('/checkout/config', [CheckoutController::class, 'config']);
    Route::post('/checkout', [CheckoutController::class, 'placeOrder'])->middleware('throttle:20,1');
    Route::post('/orders/{orderNumber}/upload-slip', [CheckoutController::class, 'uploadSlip'])->middleware('throttle:10,1');

    Route::post('/quotations', [QuotationController::class, 'store'])->middleware('throttle:15,1');
    Route::get('/quotations/{quoteNumber}/pdf', [QuotationController::class, 'pdf'])->name('api.quotations.pdf');

    // Authentication (OWASP rate-limited)
    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:15,1');

        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::put('/profile', [AuthController::class, 'updateProfile']);
            Route::put('/password', [AuthController::class, 'updatePassword']);
            Route::post('/2fa/setup', [AuthController::class, 'setupTwoFactor']);
            Route::post('/2fa/confirm', [AuthController::class, 'confirmTwoFactor']);
            Route::post('/2fa/disable', [AuthController::class, 'disableTwoFactor']);
            Route::post('/logout', [AuthController::class, 'logout']);
            Route::post('/logout-all', [AuthController::class, 'logoutAll']);
        });
    });

    // Authenticated Customer Account
    Route::middleware('auth:sanctum')->prefix('account')->group(function () {
        Route::get('/orders', [AccountController::class, 'orders']);
        Route::get('/orders/{id}', [AccountController::class, 'showOrder']);
        Route::get('/orders/{id}/invoice', [AccountController::class, 'downloadInvoice']);
        Route::get('/quotations', [AccountController::class, 'quotations']);
        Route::get('/wishlist', [AccountController::class, 'wishlist']);
        Route::post('/wishlist/{productId}', [AccountController::class, 'toggleWishlist']);
    });

    // Admin Dashboard Pro API (admin.alfa.lk) — strict staff RBAC
    Route::middleware(['auth:sanctum', 'staff'])->prefix('admin')->group(function () {
        Route::get('/analytics', [DashboardController::class, 'analytics'])->middleware('staff:analytics.view');
        Route::get('/analytics/export-csv', [DashboardController::class, 'exportSalesCsv'])->middleware('staff:analytics.view');

        // Products Pro CRUD
        Route::get('/products', [AdminProductController::class, 'index']);
        Route::get('/products/{id}', [AdminProductController::class, 'show']);
        Route::post('/products', [AdminProductController::class, 'store'])->middleware('staff:products.manage');
        Route::put('/products/{id}', [AdminProductController::class, 'update'])->middleware('staff:products.manage');
        Route::delete('/products/{id}', [AdminProductController::class, 'destroy'])->middleware('staff:products.manage');
        Route::post('/products/upload-image', [AdminProductController::class, 'uploadImage'])->middleware('staff:products.manage');
        Route::post('/products/{id}/spec-sheet', [AdminProductController::class, 'uploadSpecSheet'])->middleware('staff:products.manage');
        Route::delete('/products/{id}/spec-sheet', [AdminProductController::class, 'deleteSpecSheet'])->middleware('staff:products.manage');

        // Orders, Manual Orders, Invoices & Slips
        Route::get('/orders', [AdminOrderController::class, 'index'])->middleware('staff:orders.view');
        Route::get('/orders/{id}', [AdminOrderController::class, 'show'])->middleware('staff:orders.view');
        Route::post('/orders/manual', [AdminOrderController::class, 'storeManual'])->middleware('staff:orders.manual_create');
        Route::patch('/orders/{id}', [AdminOrderController::class, 'updateStatus'])->middleware('staff:orders.manage');
        Route::get('/orders/{id}/invoice', [AdminOrderController::class, 'invoicePdf'])->middleware('staff:orders.invoice');
        Route::post('/orders/{id}/send-invoice', [AdminOrderController::class, 'sendInvoiceEmail'])->middleware('staff:orders.invoice');
        Route::get('/orders/{id}/slip', [AdminOrderController::class, 'viewSlip'])->middleware('staff:orders.view');

        // Quotations
        Route::get('/quotations', [AdminQuotationController::class, 'index'])->middleware('staff:quotations.view');
        Route::post('/quotations', [AdminQuotationController::class, 'store'])->middleware('staff:quotations.manage');
        Route::patch('/quotations/{id}', [AdminQuotationController::class, 'update'])->middleware('staff:quotations.manage');
        Route::get('/quotations/{id}/pdf', [AdminQuotationController::class, 'pdf'])->middleware('staff:quotations.view');
        Route::post('/quotations/{id}/email', [AdminQuotationController::class, 'email'])->middleware('staff:quotations.manage');
        Route::post('/quotations/{id}/convert', [AdminQuotationController::class, 'convertToOrder'])->middleware('staff:orders.manual_create');

        // Blog CMS
        Route::get('/blog', [AdminBlogController::class, 'index']);
        Route::post('/blog', [AdminBlogController::class, 'store'])->middleware('staff:blog.manage');
        Route::put('/blog/{id}', [AdminBlogController::class, 'update'])->middleware('staff:blog.manage');
        Route::delete('/blog/{id}', [AdminBlogController::class, 'destroy'])->middleware('staff:blog.manage');
        Route::post('/blog/upload-image', [AdminBlogController::class, 'uploadImage'])->middleware('staff:blog.manage');

        // Projects Portfolio CRUD
        Route::get('/projects', [AdminProjectController::class, 'index']);
        Route::get('/projects/{id}', [AdminProjectController::class, 'show']);
        Route::post('/projects', [AdminProjectController::class, 'store'])->middleware('staff:projects.manage');
        Route::put('/projects/{id}', [AdminProjectController::class, 'update'])->middleware('staff:projects.manage');
        Route::delete('/projects/{id}', [AdminProjectController::class, 'destroy'])->middleware('staff:projects.manage');
        Route::post('/projects/upload-image', [AdminProjectController::class, 'uploadImage'])->middleware('staff:projects.manage');

        // Contact Inquiries (info@alfa.lk inbox)
        Route::get('/inquiries', [AdminInquiryController::class, 'index']);
        Route::patch('/inquiries/{id}', [AdminInquiryController::class, 'update']);
        Route::delete('/inquiries/{id}', [AdminInquiryController::class, 'destroy']);

        // Google Business Reviews (Automated Sync)
        Route::get('/google-reviews', [GoogleReviewController::class, 'adminIndex']);
        Route::put('/google-reviews/settings', [GoogleReviewController::class, 'updateSettings'])->middleware('staff:settings.manage');
        Route::get('/google-reviews/oauth/url', [GoogleReviewController::class, 'oauthUrl'])->middleware('staff:settings.manage');
        Route::post('/google-reviews/sync-oauth', [GoogleReviewController::class, 'syncOAuth'])->middleware('staff:settings.manage');
        Route::post('/google-reviews/oauth/disconnect', [GoogleReviewController::class, 'disconnectOAuth'])->middleware('staff:settings.manage');
        Route::patch('/google-reviews/{id}/visibility', [GoogleReviewController::class, 'toggleVisibility'])->middleware('staff:settings.manage');

        // Business Partner & Vendor Reviews (Admin-managed)
        Route::get('/partner-reviews', [PartnerReviewController::class, 'adminIndex']);
        Route::post('/partner-reviews', [PartnerReviewController::class, 'store'])->middleware('staff:settings.manage');
        Route::put('/partner-reviews/{id}', [PartnerReviewController::class, 'update'])->middleware('staff:settings.manage');
        Route::patch('/partner-reviews/{id}/visibility', [PartnerReviewController::class, 'toggleVisibility'])->middleware('staff:settings.manage');
        Route::delete('/partner-reviews/{id}', [PartnerReviewController::class, 'destroy'])->middleware('staff:settings.manage');
        Route::post('/partner-reviews/upload-logo', [PartnerReviewController::class, 'uploadLogo'])->middleware('staff:settings.manage');

        // Clients & Institutions Powered by Alfa Logos (Admin-managed)
        Route::get('/client-logos', [ClientLogoController::class, 'adminIndex']);
        Route::post('/client-logos', [ClientLogoController::class, 'store'])->middleware('staff:settings.manage');
        Route::put('/client-logos/{id}', [ClientLogoController::class, 'update'])->middleware('staff:settings.manage');
        Route::patch('/client-logos/{id}/visibility', [ClientLogoController::class, 'toggleVisibility'])->middleware('staff:settings.manage');
        Route::delete('/client-logos/{id}', [ClientLogoController::class, 'destroy'])->middleware('staff:settings.manage');
        Route::post('/client-logos/upload', [ClientLogoController::class, 'upload'])->middleware('staff:settings.manage');

        // Settings, Hero Slides, Coupons, Categories, Staff, Audit Logs
        Route::get('/meta-feed', [MetaCatalogFeedController::class, 'adminOverview'])->middleware('staff:products.manage');
        Route::put('/meta-feed/settings', [MetaCatalogFeedController::class, 'updateSettings'])->middleware('staff:settings.manage');
        Route::post('/meta-feed/toggle-product/{productId}', [MetaCatalogFeedController::class, 'toggleProduct'])->middleware('staff:products.manage');
        Route::post('/meta-feed/bulk-toggle', [MetaCatalogFeedController::class, 'bulkToggle'])->middleware('staff:products.manage');
        Route::post('/meta-feed/regenerate-token', [MetaCatalogFeedController::class, 'regenerateToken'])->middleware('staff:settings.manage');

        Route::get('/meta', [AdminSettingsController::class, 'meta']);
        Route::put('/settings', [AdminSettingsController::class, 'updateSetting'])->middleware('staff:settings.manage');
        Route::post('/slides', [AdminSettingsController::class, 'saveSlide'])->middleware('staff:settings.manage');
        Route::put('/slides/{id}', [AdminSettingsController::class, 'saveSlide'])->middleware('staff:settings.manage');
        Route::delete('/slides/{id}', [AdminSettingsController::class, 'deleteSlide'])->middleware('staff:settings.manage');
        Route::post('/coupons', [AdminSettingsController::class, 'saveCoupon'])->middleware('staff:settings.manage');
        Route::put('/coupons/{id}', [AdminSettingsController::class, 'saveCoupon'])->middleware('staff:settings.manage');
        Route::delete('/coupons/{id}', [AdminSettingsController::class, 'deleteCoupon'])->middleware('staff:settings.manage');
        Route::post('/categories', [AdminSettingsController::class, 'saveCategory'])->middleware('staff:products.manage');
        Route::get('/users', [AdminSettingsController::class, 'users'])->middleware('staff:users.manage');
        Route::post('/users/staff', [AdminSettingsController::class, 'createStaff'])->middleware('staff:users.manage');
        Route::get('/audit-logs', [AdminSettingsController::class, 'auditLogs'])->middleware('staff:audit.view');
        Route::get('/system/status', [AdminSettingsController::class, 'systemStatus'])->middleware('staff:settings.manage');
        Route::post('/system/sync', [AdminSettingsController::class, 'runSystemSync'])->middleware('staff:settings.manage');
    });
});
