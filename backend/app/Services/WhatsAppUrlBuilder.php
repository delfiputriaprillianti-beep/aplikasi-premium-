<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Order;
use App\Models\StoreSetting;

class WhatsAppUrlBuilder
{
    public static function formatRupiah(int $amount): string
    {
        return 'Rp '.number_format($amount, 0, ',', '.');
    }

    /**
     * @return array{message: string, url: string}
     */
    public static function buildOrderConfirmation(Order $order): array
    {
        $order->loadMissing('items');
        $adminWa = PhoneNormalizer::normalize((string) StoreSetting::getValue('whatsapp_admin_number', '6281266354183'));

        $itemLines = $order->items->map(function ($item): string {
            return "- {$item->product_name_snapshot} ({$item->variant_name_snapshot}) x{$item->quantity} = ".self::formatRupiah($item->line_total);
        })->implode("\n");

        $lines = [
            'Halo Admin TrustApp, saya ingin konfirmasi pesanan:',
            "Kode Order : {$order->order_code}",
            'Pesanan    :',
            $itemLines,
            'Total      : '.self::formatRupiah($order->grand_total)." ({$order->payment_method_snapshot})",
            "Email      : {$order->customer_email}",
            "No HP/WA   : {$order->customer_phone}",
        ];

        if ($order->customer_note) {
            $lines[] = "Catatan    : {$order->customer_note}";
        }

        $message = implode("\n", $lines);
        $url = 'https://wa.me/'.$adminWa.'?text='.rawurlencode($message);

        return [
            'message' => $message,
            'url' => $url,
        ];
    }

    public static function buildOrderHelpUrl(string $orderCode): string
    {
        $adminWa = PhoneNormalizer::normalize((string) StoreSetting::getValue('whatsapp_admin_number', '6281266354183'));
        $message = "Halo Admin TrustApp, saya ingin menanyakan status pesanan dengan Kode Order: {$orderCode}";

        return 'https://wa.me/'.$adminWa.'?text='.rawurlencode($message);
    }
}
