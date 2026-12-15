<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Carbon;

class OrderCodeGenerator
{
    private const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

    public static function generate(): string
    {
        $datePart = Carbon::now('Asia/Jakarta')->format('Ymd');
        $maxIndex = strlen(self::ALPHABET) - 1;

        for ($attempt = 0; $attempt < 15; $attempt++) {
            $suffix = '';
            for ($i = 0; $i < 4; $i++) {
                $suffix .= self::ALPHABET[random_int(0, $maxIndex)];
            }

            $code = "TA-{$datePart}-{$suffix}";
            if (! Order::query()->where('order_code', $code)->exists()) {
                return $code;
            }
        }

        return "TA-{$datePart}-".strtoupper(bin2hex(random_bytes(3)));
    }
}
