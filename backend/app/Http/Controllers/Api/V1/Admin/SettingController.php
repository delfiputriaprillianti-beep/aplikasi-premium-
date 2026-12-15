<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\ContactMessage;
use App\Models\PaymentMethod;
use App\Models\StoreSetting;
use App\Services\PhoneNormalizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SettingController extends Controller
{
    public function index(): JsonResponse
    {
        $methods = PaymentMethod::query()->orderBy('sort_order')->get()->map(function (PaymentMethod $pm): array {
            $arr = $pm->toArray();
            $arr['qris_image_url'] = $pm->qris_image_path ? asset('storage/'.$pm->qris_image_path) : null;
            return $arr;
        });

        return response()->json([
            'success' => true,
            'message' => 'Pengaturan toko berhasil dimuat.',
            'data' => [
                'settings' => StoreSetting::allKeyed(),
                'payment_methods' => $methods,
            ],
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'store_name' => ['required', 'string', 'min:2', 'max:80'],
            'whatsapp_admin_number' => ['required', 'string', 'min:9', 'max:25'],
            'store_email' => ['required', 'string', 'email', 'max:150'],
            'operating_hours' => ['required', 'string', 'max:120'],
        ]);

        $pairs = [
            'store_name' => trim(strip_tags($validated['store_name'])),
            'whatsapp_admin_number' => PhoneNormalizer::normalize($validated['whatsapp_admin_number']),
            'store_email' => strtolower(trim($validated['store_email'])),
            'operating_hours' => trim(strip_tags($validated['operating_hours'])),
        ];

        foreach ($pairs as $key => $value) {
            StoreSetting::query()->updateOrCreate(['key' => $key], ['value' => $value, 'group' => 'contact']);
        }

        StoreSetting::flushCache();

        return response()->json([
            'success' => true,
            'message' => 'Pengaturan toko berhasil disimpan.',
            'data' => StoreSetting::allKeyed(),
        ]);
    }

    public function storePaymentMethod(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'type' => ['required', 'string', 'in:qris,bank_transfer,ewallet,cash'],
            'account_number' => ['nullable', 'string', 'max:80'],
            'account_holder' => ['nullable', 'string', 'max:120'],
            'instructions' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $pm = PaymentMethod::query()->create([
            'name' => trim(strip_tags($validated['name'])),
            'type' => $validated['type'],
            'account_number' => isset($validated['account_number']) ? trim(strip_tags($validated['account_number'])) : null,
            'account_holder' => isset($validated['account_holder']) ? trim(strip_tags($validated['account_holder'])) : null,
            'instructions' => isset($validated['instructions']) ? trim(strip_tags($validated['instructions'])) : null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Metode pembayaran berhasil ditambahkan.',
            'data' => $pm,
        ], 201);
    }

    public function updatePaymentMethod(Request $request, PaymentMethod $paymentMethod): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'type' => ['sometimes', 'required', 'string', 'in:qris,bank_transfer,ewallet,cash'],
            'account_number' => ['nullable', 'string', 'max:80'],
            'account_holder' => ['nullable', 'string', 'max:120'],
            'instructions' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $paymentMethod->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Metode pembayaran berhasil diperbarui.',
            'data' => $paymentMethod->fresh(),
        ]);
    }

    public function uploadQrisImage(Request $request, PaymentMethod $paymentMethod): JsonResponse
    {
        $request->validate([
            'qris_image' => ['required', 'image', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
        ], [
            'qris_image.required' => 'Pilih file gambar QRIS terlebih dahulu.',
            'qris_image.image' => 'File harus berupa gambar (PNG, JPG, atau WEBP).',
            'qris_image.max' => 'Ukuran gambar QRIS maksimal 2 MB.',
        ]);

        if ($paymentMethod->qris_image_path && Storage::disk('public')->exists($paymentMethod->qris_image_path)) {
            Storage::disk('public')->delete($paymentMethod->qris_image_path);
        }

        $path = $request->file('qris_image')->store('qris', 'public');
        $paymentMethod->update(['qris_image_path' => $path]);

        $data = $paymentMethod->fresh()->toArray();
        $data['qris_image_url'] = asset('storage/'.$path);

        return response()->json([
            'success' => true,
            'message' => 'Gambar QRIS berhasil diunggah dan langsung aktif di halaman pembayaran.',
            'data' => $data,
        ]);
    }

    public function contactMessages(): JsonResponse
    {
        $messages = ContactMessage::query()->latest('created_at')->limit(100)->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar pesan kontak berhasil dimuat.',
            'data' => $messages,
        ]);
    }

    public function updateContactMessage(Request $request, ContactMessage $contactMessage): JsonResponse
    {
        /** @var Admin $admin */
        $admin = $request->user();

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:unread,read,replied'],
            'admin_reply_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $contactMessage->update([
            'status' => $validated['status'],
            'admin_reply_note' => isset($validated['admin_reply_note']) ? trim(strip_tags($validated['admin_reply_note'])) : $contactMessage->admin_reply_note,
            'handled_by_admin_id' => $admin->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Status pesan kontak berhasil diperbarui.',
            'data' => $contactMessage->fresh(),
        ]);
    }
}
