<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Services\PhoneNormalizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ContactController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['required', 'string', 'email:rfc', 'max:150'],
            'phone' => ['required', 'string', 'min:9', 'max:25'],
            'subject' => ['required', 'string', 'min:3', 'max:150'],
            'message' => ['required', 'string', 'min:10', 'max:2000'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Email aktif wajib diisi.',
            'phone.required' => 'Nomor HP/WhatsApp wajib diisi.',
            'subject.required' => 'Subjek pesan wajib diisi.',
            'message.required' => 'Isi pesan wajib diisi.',
        ]);

        if (! PhoneNormalizer::isValidIndonesianPhone($validated['phone'])) {
            throw ValidationException::withMessages([
                'phone' => ['Format nomor HP/WhatsApp tidak valid.'],
            ]);
        }

        ContactMessage::query()->create([
            'name' => trim(strip_tags($validated['name'])),
            'email' => strtolower(trim($validated['email'])),
            'phone' => PhoneNormalizer::normalize($validated['phone']),
            'subject' => trim(strip_tags($validated['subject'])),
            'message' => trim(strip_tags($validated['message'])),
            'status' => 'unread',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pesan Anda berhasil dikirim. Tim TrustApp akan segera menghubungi Anda.',
        ], 201);
    }
}
