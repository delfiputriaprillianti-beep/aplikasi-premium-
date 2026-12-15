<?php

declare(strict_types=1);

namespace App\Services;

class PhoneNormalizer
{
    public static function normalize(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', trim($phone)) ?? '';

        if ($digits === '') {
            return '';
        }

        if (str_starts_with($digits, '0')) {
            return '62'.substr($digits, 1);
        }

        if (str_starts_with($digits, '8')) {
            return '62'.$digits;
        }

        return $digits;
    }

    public static function isValidIndonesianPhone(string $phone): bool
    {
        $normalized = self::normalize($phone);

        return (bool) preg_match('/^628[0-9]{7,12}$/', $normalized);
    }
}
