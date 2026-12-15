<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string', 'min:6'],
        ], [
            'email.required' => 'Email admin wajib diisi.',
            'password.required' => 'Kata sandi wajib diisi.',
        ]);

        $email = strtolower(trim($validated['email']));
        $admin = Admin::query()->where('email', $email)->first();

        if (! $admin || ! $admin->is_active || ! Hash::check($validated['password'], $admin->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau kata sandi salah.',
                'error_code' => 'INVALID_CREDENTIALS',
            ], 401);
        }

        Auth::guard('admin')->login($admin);
        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        $admin->forceFill(['last_login_at' => now()])->save();

        // Also issue a Sanctum personal access token for clean API client interoperability
        $token = $admin->createToken('trustapp-admin-pos')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login admin berhasil.',
            'data' => [
                'admin' => [
                    'id' => $admin->id,
                    'name' => $admin->name,
                    'email' => $admin->email,
                    'role' => $admin->role,
                    'last_login_at' => $admin->last_login_at?->toIso8601String(),
                ],
                'token' => $token,
            ],
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        /** @var Admin $admin */
        $admin = $request->user();

        return response()->json([
            'success' => true,
            'message' => 'Sesi admin aktif.',
            'data' => [
                'id' => $admin->id,
                'name' => $admin->name,
                'email' => $admin->email,
                'role' => $admin->role,
                'last_login_at' => $admin->last_login_at?->toIso8601String(),
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        /** @var Admin|null $admin */
        $admin = $request->user();
        if ($admin && $admin->currentAccessToken()) {
            $admin->currentAccessToken()->delete();
        }

        Auth::guard('admin')->logout();
        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json([
            'success' => true,
            'message' => 'Logout berhasil.',
        ]);
    }
}
