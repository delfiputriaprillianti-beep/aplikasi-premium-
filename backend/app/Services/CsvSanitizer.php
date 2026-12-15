<?php

declare(strict_types=1);

namespace App\Services;

class CsvSanitizer
{
    public static function escapeCell(string|int|float|null $value): string
    {
        $str = (string) ($value ?? '');
        $str = str_replace(["\r\n", "\r", "\n"], ' ', $str);

        if ($str !== '' && preg_match('/^[=+\-@\t]/', $str) === 1) {
            return "'".$str;
        }

        return $str;
    }
}
