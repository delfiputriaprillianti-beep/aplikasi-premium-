<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Order;
use App\Models\StoreSetting;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use Throwable;

class WhatsAppGatewayService
{
    public function status(): array
    {
        return $this->request('get', '/status');
    }

    public function connect(): array
    {
        return $this->request('post', '/connect');
    }

    public function logout(): array
    {
        return $this->request('post', '/logout');
    }

    public function groups(): array
    {
        return $this->request('get', '/groups');
    }

    public function joinGroup(string $inviteLink): array
    {
        return $this->request('post', '/join-group', [
            'invite_link' => $inviteLink,
        ]);
    }

    public function sendMessage(string $target, string $message): array
    {
        $normalizedTarget = str_contains($target, '@')
            ? trim($target)
            : PhoneNormalizer::normalize($target);

        return $this->request('post', '/send', [
            'phone' => $normalizedTarget,
            'message' => $message,
        ]);
    }

    public function notifyNewOrder(Order $order): void
    {
        try {
            $order->loadMissing('items');
            $groupId = trim((string) StoreSetting::getValue('whatsapp_notify_group_id', ''));
            $adminWa = PhoneNormalizer::normalize(
                (string) StoreSetting::getValue('whatsapp_admin_number', '6281266354183')
            );

            $target = $groupId !== '' ? $groupId : $adminWa;
            if ($target === '') {
                return;
            }

            $itemLines = $order->items->map(function ($item): string {
                return "- {$item->product_name_snapshot} ({$item->variant_name_snapshot}) x{$item->quantity} = "
                    .WhatsAppUrlBuilder::formatRupiah($item->line_total);
            })->implode("\n");

            $lines = [
                '*PESANAN BARU MASUK - TrustApp*',
                "Kode Order : *{$order->order_code}*",
                "Pelanggan  : {$order->customer_email}",
                "No HP/WA   : +{$order->customer_phone}",
                "Metode     : {$order->payment_method_snapshot}",
                'Pesanan    :',
                $itemLines,
                'Total      : *'.WhatsAppUrlBuilder::formatRupiah($order->grand_total).'*',
            ];

            if ($order->customer_note) {
                $lines[] = "Catatan    : {$order->customer_note}";
            }

            $this->sendMessage($target, implode("\n", $lines));
        } catch (Throwable) {
            // Do not fail customer checkout if WhatsApp gateway is offline/disconnected
        }
    }

    private function client(): PendingRequest
    {
        return Http::baseUrl((string) config('services.whatsapp_gateway.url'))
            ->withHeaders([
                'X-Gateway-Secret' => (string) config('services.whatsapp_gateway.secret'),
                'Accept' => 'application/json',
            ])
            ->timeout(8);
    }

    private function request(string $method, string $path, array $payload = []): array
    {
        try {
            $response = $method === 'get'
                ? $this->client()->get($path)
                : $this->client()->post($path, $payload);

            $json = $response->json();

            if (! is_array($json)) {
                return [
                    'ok' => false,
                    'status_code' => $response->status(),
                    'message' => 'Respons gateway WhatsApp tidak valid.',
                    'data' => ['status' => 'gateway_offline'],
                ];
            }

            return [
                'ok' => $response->successful() && ($json['success'] ?? false),
                'status_code' => $response->status(),
                'message' => $json['message'] ?? null,
                'data' => $json['data'] ?? [],
            ];
        } catch (Throwable) {
            return [
                'ok' => false,
                'status_code' => 503,
                'message' => 'Service WhatsApp Gateway (port 3001) belum berjalan.',
                'data' => [
                    'status' => 'gateway_offline',
                    'qr' => null,
                    'phone' => null,
                    'name' => null,
                ],
            ];
        }
    }
}
