<?php

declare(strict_types=1);

use App\Http\Controllers\Api\V1\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Api\V1\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\V1\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Api\V1\Admin\ReportController as AdminReportController;
use App\Http\Controllers\Api\V1\Admin\SettingController as AdminSettingController;
use App\Http\Controllers\Api\V1\Admin\TransactionController as AdminTransactionController;
use App\Http\Controllers\Api\V1\Admin\WhatsAppController as AdminWhatsAppController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\PublicApi\ContactController as PublicContactController;
use App\Http\Controllers\Api\V1\PublicApi\OrderController as PublicOrderController;
use App\Http\Controllers\Api\V1\PublicApi\StorefrontController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    // Healthcheck
    Route::get('/health', HealthController::class);

    // Public Storefront API (No Login Required)
    Route::prefix('public')->group(function (): void {
        Route::middleware('throttle:public-api')->group(function (): void {
            Route::get('/home', [StorefrontController::class, 'home']);
            Route::get('/categories', [StorefrontController::class, 'categories']);
            Route::get('/products', [StorefrontController::class, 'products']);
            Route::get('/products/{slug}', [StorefrontController::class, 'showProduct']);
            Route::get('/payment-methods', [StorefrontController::class, 'paymentMethods']);
        });

        Route::post('/orders', [PublicOrderController::class, 'store'])
            ->middleware('throttle:guest-order');

        Route::post('/orders/track', [PublicOrderController::class, 'track'])
            ->middleware('throttle:order-track');

        Route::post('/contact', [PublicContactController::class, 'store'])
            ->middleware('throttle:public-contact');
    });

    // Internal local WhatsApp gateway webhook (authenticated via X-Gateway-Secret)
    Route::post('/internal/whatsapp/incoming', [AdminWhatsAppController::class, 'incomingWebhook']);

    // Admin POS API (Isolated Auth Gate)
    Route::prefix('admin')->group(function (): void {
        Route::post('/auth/login', [AdminAuthController::class, 'login'])
            ->middleware('throttle:admin-login');

        Route::middleware(['auth:sanctum', 'admin.active'])->group(function (): void {
            Route::get('/auth/me', [AdminAuthController::class, 'me']);
            Route::post('/auth/logout', [AdminAuthController::class, 'logout']);

            Route::get('/dashboard', [AdminDashboardController::class, 'index']);

            // Categories
            Route::get('/categories', [AdminCategoryController::class, 'index']);
            Route::post('/categories', [AdminCategoryController::class, 'store']);
            Route::put('/categories/{category}', [AdminCategoryController::class, 'update']);
            Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy']);

            // Products & Variants
            Route::get('/products', [AdminProductController::class, 'index']);
            Route::post('/products', [AdminProductController::class, 'store']);
            Route::put('/products/{product}', [AdminProductController::class, 'update']);
            Route::delete('/products/{product}', [AdminProductController::class, 'destroy']);
            Route::post('/products/{product}/variants', [AdminProductController::class, 'storeVariant']);
            Route::put('/variants/{variant}', [AdminProductController::class, 'updateVariant']);
            Route::delete('/variants/{variant}', [AdminProductController::class, 'destroyVariant']);

            // Transactions & Manual POS
            Route::get('/transactions', [AdminTransactionController::class, 'index']);
            Route::post('/transactions', [AdminTransactionController::class, 'store']);
            Route::get('/transactions/{order}', [AdminTransactionController::class, 'show']);
            Route::patch('/transactions/{order}/status', [AdminTransactionController::class, 'updateStatus']);

            // Reports & CSV Export
            Route::get('/reports/sales', [AdminReportController::class, 'sales']);
            Route::get('/reports/sales/export', [AdminReportController::class, 'exportCsv']);

            // Store Settings, Payment Methods & Contact Inbox
            Route::get('/settings', [AdminSettingController::class, 'index']);
            Route::put('/settings', [AdminSettingController::class, 'updateSettings']);
            Route::post('/payment-methods', [AdminSettingController::class, 'storePaymentMethod']);
            Route::put('/payment-methods/{paymentMethod}', [AdminSettingController::class, 'updatePaymentMethod']);
            Route::post('/payment-methods/{paymentMethod}/qris', [AdminSettingController::class, 'uploadQrisImage']);
            Route::get('/contact-messages', [AdminSettingController::class, 'contactMessages']);
            Route::patch('/contact-messages/{contactMessage}', [AdminSettingController::class, 'updateContactMessage']);

            // WhatsApp QR Gateway & Live Chat Inbox
            Route::get('/whatsapp/status', [AdminWhatsAppController::class, 'status']);
            Route::post('/whatsapp/connect', [AdminWhatsAppController::class, 'connect']);
            Route::post('/whatsapp/logout', [AdminWhatsAppController::class, 'logout']);
            Route::post('/whatsapp/test', [AdminWhatsAppController::class, 'sendTest']);
            Route::get('/whatsapp/groups', [AdminWhatsAppController::class, 'groups']);
            Route::post('/whatsapp/join-group', [AdminWhatsAppController::class, 'joinGroup']);
            Route::put('/whatsapp/notify-target', [AdminWhatsAppController::class, 'updateNotifyTarget']);
            Route::get('/whatsapp/chats', [AdminWhatsAppController::class, 'chats']);
            Route::get('/whatsapp/chats/{phone}', [AdminWhatsAppController::class, 'chatMessages']);
            Route::post('/whatsapp/chats/{phone}/reply', [AdminWhatsAppController::class, 'replyChat']);
        });
    });
});
