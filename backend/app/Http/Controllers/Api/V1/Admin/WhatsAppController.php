<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\StoreSetting;
use App\Models\WhatsappMessage;
use App\Services\PhoneNormalizer;
use App\Services\WhatsAppGatewayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;

class WhatsAppController extends Controller
{
    public function __construct(
        private readonly WhatsAppGatewayService $gateway
    ) {
    }

    public function status(): JsonResponse
    {
        $result = $this->gateway->status();
        $data = $result['data'] ?? [];

        if (($data['status'] ?? null) === 'connected' && ! empty($data['phone'])) {
            $normalized = PhoneNormalizer::normalize((string) $data['phone']);
            if ($normalized !== '' && StoreSetting::getValue('whatsapp_admin_number') !== $normalized) {
                StoreSetting::query()->updateOrCreate(
                    ['key' => 'whatsapp_admin_number'],
                    ['value' => $normalized, 'group' => 'contact']
                );
                Cache::forget('storefront_public_settings');
            }
        }

        return response()->json([
            'success' => true,
            'message' => $result['message'] ?? 'Status WhatsApp gateway berhasil dimuat.',
            'data' => $data,
        ]);
    }

    public function connect(): JsonResponse
    {
        $result = $this->gateway->connect();

        if (! $result['ok']) {
            return response()->json([
                'success' => false,
                'message' => $result['message'] ?? 'Gagal memulai koneksi WhatsApp.',
                'data' => $result['data'] ?? ['status' => 'gateway_offline'],
            ], $result['status_code'] >= 400 ? $result['status_code'] : 503);
        }

        return response()->json([
            'success' => true,
            'message' => 'Menunggu scan QR WhatsApp.',
            'data' => $result['data'],
        ]);
    }

    public function logout(): JsonResponse
    {
        $result = $this->gateway->logout();

        if (! $result['ok']) {
            return response()->json([
                'success' => false,
                'message' => $result['message'] ?? 'Gagal memutuskan sesi WhatsApp.',
            ], $result['status_code'] >= 400 ? $result['status_code'] : 503);
        }

        return response()->json([
            'success' => true,
            'message' => 'Sesi WhatsApp berhasil diputuskan.',
            'data' => $result['data'],
        ]);
    }

    public function sendTest(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'min:9', 'max:25'],
            'message' => ['required', 'string', 'min:1', 'max:1000'],
        ]);

        $result = $this->gateway->sendMessage($validated['phone'], $validated['message']);

        if (! $result['ok']) {
            return response()->json([
                'success' => false,
                'message' => $result['message'] ?? 'Gagal mengirim pesan tes WhatsApp.',
            ], $result['status_code'] >= 400 ? $result['status_code'] : 500);
        }

        return response()->json([
            'success' => true,
            'message' => $result['message'] ?? 'Pesan tes WhatsApp berhasil dikirim.',
        ]);
    }

    public function groups(): JsonResponse
    {
        $result = $this->gateway->groups();

        return response()->json([
            'success' => true,
            'message' => 'Daftar grup WhatsApp berhasil dimuat.',
            'data' => [
                'groups' => $result['ok'] ? ($result['data'] ?? []) : [],
                'notify_group_id' => (string) StoreSetting::getValue('whatsapp_notify_group_id', ''),
            ],
        ]);
    }

    public function updateNotifyTarget(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'notify_group_id' => ['nullable', 'string', 'max:120'],
        ]);

        $groupId = trim((string) ($validated['notify_group_id'] ?? ''));

        StoreSetting::query()->updateOrCreate(
            ['key' => 'whatsapp_notify_group_id'],
            ['value' => $groupId, 'group' => 'contact']
        );
        Cache::forget('storefront_public_settings');

        return response()->json([
            'success' => true,
            'message' => $groupId !== ''
                ? 'Notifikasi pesanan baru diarahkan ke grup WhatsApp.'
                : 'Notifikasi pesanan baru diarahkan ke nomor WhatsApp admin.',
            'data' => [
                'notify_group_id' => $groupId,
            ],
        ]);
    }

    public function joinGroup(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'invite_link' => ['required', 'string', 'max:255'],
        ]);

        $result = $this->gateway->joinGroup($validated['invite_link']);
        if (! $result['ok']) {
            return response()->json([
                'success' => false,
                'message' => $result['message'] ?? 'Gagal menghubungkan grup dari link undangan.',
            ], $result['status_code'] >= 400 ? $result['status_code'] : 500);
        }

        $groupId = (string) ($result['data']['id'] ?? '');
        $groupName = (string) ($result['data']['name'] ?? $groupId);

        if ($groupId !== '') {
            StoreSetting::query()->updateOrCreate(
                ['key' => 'whatsapp_notify_group_id'],
                ['value' => $groupId, 'group' => 'contact']
            );
            Cache::forget('storefront_public_settings');
        }

        return response()->json([
            'success' => true,
            'message' => "Notifikasi pesanan diarahkan ke grup \"{$groupName}\".",
            'data' => [
                'id' => $groupId,
                'name' => $groupName,
            ],
        ]);
    }

    public function incomingWebhook(Request $request): JsonResponse
    {
        $secret = (string) $request->header('X-Gateway-Secret');
        if ($secret === '' || ! hash_equals((string) config('services.whatsapp_gateway.secret'), $secret)) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 401);
        }

        $validated = $request->validate([
            'wa_message_id' => ['nullable', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30'],
            'name' => ['nullable', 'string', 'max:120'],
            'direction' => ['nullable', 'string', 'in:incoming,outgoing'],
            'message' => ['required', 'string', 'max:4000'],
            'sent_at' => ['nullable', 'string'],
        ]);

        $phone = PhoneNormalizer::normalize($validated['phone']);
        $direction = $validated['direction'] ?? 'incoming';

        if (! empty($validated['wa_message_id'])) {
            $exists = WhatsappMessage::query()
                ->where('wa_message_id', $validated['wa_message_id'])
                ->exists();
            if ($exists) {
                return response()->json(['success' => true, 'message' => 'Duplicate ignored.']);
            }
        }

        $msg = WhatsappMessage::query()->create([
            'wa_message_id' => $validated['wa_message_id'] ?? null,
            'customer_phone' => $phone,
            'customer_name' => $validated['name'] ?? null,
            'direction' => $direction,
            'message' => trim($validated['message']),
            'is_read' => $direction === 'outgoing',
            'sent_at' => ! empty($validated['sent_at']) ? Carbon::parse($validated['sent_at']) : now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Pesan WhatsApp tersimpan.',
            'data' => ['id' => $msg->id],
        ], 201);
    }

    public function chats(): JsonResponse
    {
        $all = WhatsappMessage::query()
            ->orderByDesc('sent_at')
            ->orderByDesc('id')
            ->limit(500)
            ->get();

        $threads = $all->groupBy('customer_phone')->map(function ($group, string $phone): array {
            /** @var WhatsappMessage $latest */
            $latest = $group->first();
            $named = $group->first(fn (WhatsappMessage $m): bool => ! empty($m->customer_name));
            $unreadCount = $group->where('direction', 'incoming')->where('is_read', false)->count();

            return [
                'phone' => $phone,
                'customer_name' => $named?->customer_name ?: '+'.$phone,
                'last_message' => $latest->message,
                'last_direction' => $latest->direction,
                'last_sent_at' => $latest->sent_at?->toIso8601String(),
                'unread_count' => $unreadCount,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'message' => 'Daftar chat WhatsApp berhasil dimuat.',
            'data' => [
                'total_unread' => $threads->sum('unread_count'),
                'threads' => $threads,
            ],
        ]);
    }

    public function chatMessages(string $phone): JsonResponse
    {
        $normalized = PhoneNormalizer::normalize($phone);

        WhatsappMessage::query()
            ->where('customer_phone', $normalized)
            ->where('direction', 'incoming')
            ->where('is_read', false)
            ->update(['is_read' => true]);

        $messages = WhatsappMessage::query()
            ->where('customer_phone', $normalized)
            ->orderBy('sent_at')
            ->orderBy('id')
            ->limit(200)
            ->get()
            ->map(fn (WhatsappMessage $m): array => [
                'id' => $m->id,
                'direction' => $m->direction,
                'message' => $m->message,
                'is_read' => $m->is_read,
                'sent_at' => $m->sent_at?->toIso8601String(),
                'customer_name' => $m->customer_name,
            ]);

        return response()->json([
            'success' => true,
            'message' => 'Riwayat chat berhasil dimuat.',
            'data' => $messages,
        ]);
    }

    public function replyChat(Request $request, string $phone): JsonResponse
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'min:1', 'max:2000'],
        ]);

        $normalized = PhoneNormalizer::normalize($phone);
        $text = trim($validated['message']);

        $result = $this->gateway->sendMessage($normalized, $text);
        if (! $result['ok']) {
            return response()->json([
                'success' => false,
                'message' => $result['message'] ?? 'Gagal mengirim balasan WhatsApp.',
            ], $result['status_code'] >= 400 ? $result['status_code'] : 500);
        }

        $saved = WhatsappMessage::query()->create([
            'customer_phone' => $normalized,
            'direction' => 'outgoing',
            'message' => $text,
            'is_read' => true,
            'sent_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Balasan WhatsApp terkirim.',
            'data' => [
                'id' => $saved->id,
                'direction' => $saved->direction,
                'message' => $saved->message,
                'is_read' => $saved->is_read,
                'sent_at' => $saved->sent_at?->toIso8601String(),
            ],
        ], 201);
    }
}
