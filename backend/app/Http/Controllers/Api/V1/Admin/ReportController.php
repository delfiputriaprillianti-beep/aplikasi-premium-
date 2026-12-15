<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Services\CsvSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function sales(Request $request): JsonResponse
    {
        $orders = $this->filteredCompletedOrders($request);

        $totalRevenue = (int) $orders->sum('grand_total');
        $totalOrders = $orders->count();
        $averageOrder = $totalOrders > 0 ? (int) round($totalRevenue / $totalOrders) : 0;

        $totalCost = 0;
        $productStats = [];

        foreach ($orders as $order) {
            foreach ($order->items as $item) {
                $itemCost = $item->unit_cost_price * $item->quantity;
                $totalCost += $itemCost;
                $key = $item->product_name_snapshot.' · '.$item->variant_name_snapshot;

                if (! isset($productStats[$key])) {
                    $productStats[$key] = [
                        'label' => $key,
                        'product_name' => $item->product_name_snapshot,
                        'variant_name' => $item->variant_name_snapshot,
                        'qty' => 0,
                        'revenue' => 0,
                        'profit' => 0,
                    ];
                }

                $productStats[$key]['qty'] += $item->quantity;
                $productStats[$key]['revenue'] += $item->line_total;
                $productStats[$key]['profit'] += max(0, $item->line_total - $itemCost);
            }
        }

        $estimatedProfit = max(0, $totalRevenue - $totalCost);
        $marginPct = $totalRevenue > 0 ? round(($estimatedProfit / $totalRevenue) * 100, 1) : 0.0;

        $paymentBreakdown = $orders->groupBy('payment_method_snapshot')->map(function ($group, string $name) use ($totalRevenue): array {
            $rev = (int) $group->sum('grand_total');

            return [
                'name' => $name,
                'count' => $group->count(),
                'revenue' => $rev,
                'percentage' => $totalRevenue > 0 ? round(($rev / $totalRevenue) * 100, 1) : 0,
            ];
        })->sortByDesc('revenue')->values();

        $dailyBreakdown = $orders
            ->groupBy(fn (Order $o): string => $o->created_at?->timezone('Asia/Jakarta')->format('Y-m-d') ?? 'unknown')
            ->sortKeys()
            ->map(function ($group, string $date): array {
                return [
                    'date' => $date,
                    'label' => Carbon::parse($date)->translatedFormat('d M'),
                    'web_revenue' => (int) $group->where('source', Order::SOURCE_WEB)->sum('grand_total'),
                    'pos_revenue' => (int) $group->where('source', Order::SOURCE_POS_MANUAL)->sum('grand_total'),
                    'total_revenue' => (int) $group->sum('grand_total'),
                    'orders' => $group->count(),
                ];
            })->values();

        $topProducts = collect($productStats)->sortByDesc('revenue')->values();

        return response()->json([
            'success' => true,
            'message' => 'Laporan penjualan berhasil dimuat.',
            'data' => [
                'summary' => [
                    'total_revenue' => $totalRevenue,
                    'estimated_profit' => $estimatedProfit,
                    'margin_percentage' => $marginPct,
                    'total_orders' => $totalOrders,
                    'web_orders' => $orders->where('source', Order::SOURCE_WEB)->count(),
                    'pos_orders' => $orders->where('source', Order::SOURCE_POS_MANUAL)->count(),
                    'average_order_value' => $averageOrder,
                ],
                'daily_breakdown' => $dailyBreakdown,
                'payment_breakdown' => $paymentBreakdown,
                'top_products' => $topProducts,
            ],
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $orders = $this->filteredCompletedOrders($request);
        $filename = 'trustapp-laporan-penjualan-'.now('Asia/Jakarta')->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($orders): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            // UTF-8 BOM for clean Excel opening
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Kode Order',
                'Tanggal',
                'Sumber',
                'Email Pelanggan',
                'No HP',
                'Item & Varian',
                'Metode Pembayaran',
                'Status',
                'Total (IDR)',
                'Catatan Admin',
            ]);

            foreach ($orders as $order) {
                $itemsText = $order->items
                    ->map(fn (OrderItem $i): string => "{$i->product_name_snapshot} - {$i->variant_name_snapshot} (x{$i->quantity})")
                    ->implode('; ');

                fputcsv($handle, [
                    CsvSanitizer::escapeCell($order->order_code),
                    CsvSanitizer::escapeCell($order->created_at?->timezone('Asia/Jakarta')->format('Y-m-d H:i')),
                    CsvSanitizer::escapeCell($order->source === Order::SOURCE_POS_MANUAL ? 'POS Manual' : 'Web Storefront'),
                    CsvSanitizer::escapeCell($order->customer_email),
                    CsvSanitizer::escapeCell($order->customer_phone),
                    CsvSanitizer::escapeCell($itemsText),
                    CsvSanitizer::escapeCell($order->payment_method_snapshot),
                    CsvSanitizer::escapeCell(Order::statusLabel($order->status)),
                    $order->grand_total,
                    CsvSanitizer::escapeCell($order->admin_note),
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * @return \Illuminate\Database\Eloquent\Collection<int, Order>
     */
    private function filteredCompletedOrders(Request $request)
    {
        $startDate = trim((string) $request->query('start_date', ''));
        $endDate = trim((string) $request->query('end_date', ''));
        $source = trim((string) $request->query('source', ''));

        $query = Order::query()
            ->with('items')
            ->where('status', Order::STATUS_COMPLETED)
            ->orderByDesc('created_at');

        if ($startDate !== '') {
            $query->whereDate('created_at', '>=', $startDate);
        }

        if ($endDate !== '') {
            $query->whereDate('created_at', '<=', $endDate);
        }

        if ($source !== '' && $source !== 'all') {
            $query->where('source', $source);
        }

        return $query->get();
    }
}
