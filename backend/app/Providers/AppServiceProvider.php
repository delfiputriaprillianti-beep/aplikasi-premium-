<?php

declare(strict_types=1);

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        if (app()->environment('production')) {
            URL::forceScheme('https');
        }

        RateLimiter::for('public-api', function (Request $request): Limit {
            return Limit::perMinute(60)->by($request->ip() ?: 'public');
        });

        RateLimiter::for('guest-order', function (Request $request): Limit {
            return Limit::perMinutes(10, 5)->by($request->ip() ?: 'order');
        });

        RateLimiter::for('order-track', function (Request $request): Limit {
            return Limit::perMinutes(5, 15)->by($request->ip() ?: 'track');
        });

        RateLimiter::for('public-contact', function (Request $request): Limit {
            return Limit::perMinutes(10, 5)->by($request->ip() ?: 'contact');
        });

        RateLimiter::for('admin-login', function (Request $request): Limit {
            $email = strtolower(trim((string) $request->input('email', '')));

            return Limit::perMinute(5)->by($email.'|'.($request->ip() ?: 'login'));
        });
    }
}
