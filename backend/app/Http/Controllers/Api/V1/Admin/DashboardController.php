<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $now = Carbon::now('Asia/Jakarta');
        $todayStart = $now->copy()->startOfDay();
        $monthStart = $now->copy()->startOfMonth();

        $todayOrders = Order::query()
            ->where('status', Order::STATUS_COMPLETED)
            ->where('created_at', '>=', $todayStart)
            ->get();

        $monthOrders = Order::query()
            ->where('status', Order::STATUS_COMPLETED)
            ->where('created_at', '>=', $monthStart)
            ->get();

        $pendingCount = Order::query()
            ->whereIn('status', [Order::STATUS_PENDING, Order::STATUS_WAITING, Order::STATUS_PROCESSING])
            ->count();

        $completedAll = Order::query()->where('status', Order::STATUS_COMPLETED)->get();
        $completedWeb = $completedAll->where('source', Order::SOURCE_WEB)->count();
        $completedPos = $completedAll->where('source', Order::SOURCE_POS_MANUAL)->count();

        // 7-day trend (database-agnostic PHP aggregation over 7-day slice so PostgreSQL & SQLite match 100%)
        $sevenDaysAgo = $now->copy()->subDays(6)->startOfDay();
        $recentCompleted = Order::query()
            ->where('status', Order::STATUS_COMPLETED)
            ->where('created_at', '>=', $sevenDaysAgo)
            ->get(['grand_total', 'source', 'created_at']);

        $trend = [];
        for ($i = 6; $i >= 0; $i--) {
            $day = $now->copy()->subDays($i);
            $dayKey = $day->format('Y-m-d');
            $dayRows = $recentCompleted->filter(
                fn (Order $o): bool => $o->created_at?->timezone('Asia/Jakarta')->format('Y-m-d') === $dayKey
            );

            $trend[] = [
                'date' => $dayKey,
                'label' => $day->translatedFormat('d M'),
                'revenue' => (int) $dayRows->sum('grand_total'),
                'orders' => $dayRows->count(),
            ];
        }

        // Top selling variants (completed orders only)
        $completedOrderIds = $completedAll->pluck('id');
        $topVariants = OrderItem::query()
            ->whereIn('order_id', $completedOrderIds)
            ->get()
            ->groupBy(fn (OrderItem $i): string => $i->product_name_snapshot.' · '.$i->variant_name_snapshot)
            ->map(function ($group, string $label): array {
                return [
                    'label' => $label,
                    'qty' => (int) $group->sum('quantity'),
                    'revenue' => (int) $group->sum('line_total'),
                ];
            })
            ->sortByDesc('revenue')
            ->take(5)
            ->values();

        $recentOrders = Order::query()
            ->with('items')
            ->latest('created_at')
            ->limit(6)
            ->get()
            ->map(fn (Order $o): array => [
                'id' => $o->id,
                'order_code' => $o->order_code,
                'customer_email' => $o->customer_email,
                'customer_phone' => $o->customer_phone,
                'source' => $o->source,
                'grand_total' => $o->grand_total,
                'status' => $o->status,
                'status_label' => Order::statusLabel($o->status),
                'items_summary' => $o->items->map(fn ($i) => "{$i->product_name_snapshot} · {$i->variant_name_snapshot}".($i->quantity > 1 ? " (x{$i->quantity})" : ''))->implode(', '),
                'created_at' => $o->created_at?->toIso8601String(),
            ]);

        return response()->json([
            'success' => true,
            'message' => 'Ringkasan dashboard berhasil dimuat.',
            'data' => [
                'kpis' => [
                    'today_revenue' => (int) $todayOrders->sum('grand_total'),
                    'today_orders' => $todayOrders->count(),
                    'month_revenue' => (int) $monthOrders->sum('grand_total'),
                    'completed_total' => $completedAll->count(),
                    'completed_web' => $completedWeb,
                    'completed_pos' => $completedPos,
                    'pending_count' => $pendingCount,
                ],
                'sales_trend' => $trend,
                'top_variants' => $topVariants,
                'recent_orders' => $recentOrders,
            ],
        ]);
    }
}
