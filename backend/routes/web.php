<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;

// Serve built TrustApp React SPA from backend/public/spa.html if available,
// otherwise redirect to Vite dev server so http://localhost:8000 never breaks.
Route::get('/{any?}', function () {
    $spaPath = public_path('spa.html');
    if (file_exists($spaPath)) {
        return response()->file($spaPath);
    }

    return redirect((string) env('FRONTEND_URL', 'http://localhost:5173'));
})->where('any', '^(?!api|sanctum|up|storage).*$');
