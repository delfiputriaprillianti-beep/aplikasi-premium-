<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Throwable;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        try {
            DB::select('SELECT 1');
            $dbOk = true;
        } catch (Throwable) {
            $dbOk = false;
        }

        return response()->json([
            'success' => $dbOk,
            'status' => $dbOk ? 'ok' : 'degraded',
            'service' => 'TrustApp API',
        ], $dbOk ? 200 : 503);
    }
}
