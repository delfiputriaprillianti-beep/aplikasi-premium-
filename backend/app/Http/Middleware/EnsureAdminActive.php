<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\Admin;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user instanceof Admin || ! $user->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak. Akun admin tidak aktif atau tidak terautentikasi.',
                'error_code' => 'FORBIDDEN_ADMIN',
            ], 403);
        }

        return $next($request);
    }
}
