<?php

declare(strict_types=1);

namespace App\Services;

class ContactMasker
{
    public static function maskEmail(string $email): string
    {
        $parts = explode('@', $email);
        if (count($parts) !== 2) {
            return '***';
        }

        [$local, $domain] = $parts;
        $visible = mb_substr($local, 0, min(2, mb_strlen($local)));

        return "{$visible}***@{$domain}";
    }

    public static function maskPhone(string $phone): string
    {
        $len = strlen($phone);
        if ($len <= 6) {
            return str_repeat('*', $len);
        }

        return substr($phone, 0, 5).'****'.substr($phone, -4);
    }
}
