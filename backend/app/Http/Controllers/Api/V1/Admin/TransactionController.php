<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\Order;
use App\Models\OrderStatusLog;
use App\Models\PaymentMethod;
use App\Models\ProductVariant;
use App\Services\OrderCodeGenerator;
use App\Services\PhoneNormalizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransactionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $status = trim((string) $request->query('status', ''));
        $source = trim((string) $request->query('source', ''));
        $search = trim((string) $request->query('search', ''));
        $startDate = trim((string) $request->query('start_date', ''));
        $endDate = trim((string) $request->query('end_date', ''));

        $query = Order::query()
            ->with(['items', 'statusLogs'])
            ->latest('created_at');

        if ($status !== '' && $status !== 'all') {
            $query->where('status', $status);
        }

        if ($source !== '' && $source !== 'all') {
            $query->where('source', $source);
        }

        if ($startDate !== '') {
            $query->whereDate('created_at', '>=', $startDate);
        }

        if ($endDate !== '') {
            $query->whereDate('created_at', '<=', $endDate);
        }

        if ($search !== '') {
            $needle = mb_strtolower($search);
            $query->where(function ($q) use ($needle): void {
                $q->whereRaw('LOWER(order_code) LIKE ?', ["%{$needle}%"])
                    ->orWhereRaw('LOWER(customer_email) LIKE ?', ["%{$needle}%"])
                    ->orWhere('customer_phone', 'LIKE', "%{$needle}%");
            });
        }

        $orders = $query->limit(100)->get()->map(fn (Order $o): array => $this->transformOrder($o));

        return response()->json([
            'success' => true,
            'message' => 'Daftar transaksi berhasil dimuat.',
            'data' => $orders,
        ]);
    }

    public function show(Order $order): JsonResponse
    {
        $order->load(['items', 'statusLogs', 'paymentMethod']);

        return response()->json([
            'success' => true,
            'message' => 'Detail transaksi berhasil dimuat.',
            'data' => $this->transformOrder($order),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        /** @var Admin $admin */
        $admin = $request->user();

        $validated = $request->validate([
            'customer_email' => ['required', 'string', 'email:rfc', 'max:150'],
            'customer_phone' => ['required', 'string', 'min:9', 'max:25'],
            'customer_name' => ['nullable', 'string', 'max:100'],
            'payment_method_id' => ['required', 'integer', 'exists:payment_methods,id'],
            'status' => ['required', 'string', 'in:pending_payment,processing,completed'],
            'admin_note' => ['nullable', 'string', 'max:1000'],
            'items' => ['required', 'array', 'min:1', 'max:20'],
            'items.*.product_variant_id' => ['required', 'integer', 'exists:product_variants,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:50'],
        ]);

        if (! PhoneNormalizer::isValidIndonesianPhone($validated['customer_phone'])) {
            throw ValidationException::withMessages([
                'customer_phone' => ['Format nomor HP/WhatsApp tidak valid.'],
            ]);
        }

        $paymentMethod = PaymentMethod::query()->findOrFail($validated['payment_method_id']);
        $email = strtolower(trim($validated['customer_email']));
        $phone = PhoneNormalizer::normalize($validated['customer_phone']);
        $adminNote = isset($validated['admin_note']) ? trim(strip_tags($validated['admin_note'])) : null;

        $order = DB::transaction(function () use ($validated, $paymentMethod, $email, $phone, $adminNote, $admin): Order {
            $subtotal = 0;
            $itemsPayload = [];

            foreach ($validated['items'] as $entry) {
                $variant = ProductVariant::query()->with('product')->findOrFail($entry['product_variant_id']);
                $qty = (int) $entry['quantity'];
                $lineTotal = $variant->price * $qty;
                $subtotal += $lineTotal;

                $itemsPayload[] = [
                    'product_id' => $variant->product_id,
                    'product_variant_id' => $variant->id,
                    'product_name_snapshot' => $variant->product?->name ?? 'Produk',
                    'variant_name_snapshot' => $variant->name,
                    'duration_snapshot' => $variant->duration_label,
                    'account_type_snapshot' => $variant->account_type,
                    'unit_price' => $variant->price,
                    'unit_cost_price' => $variant->cost_price,
                    'quantity' => $qty,
                    'line_total' => $lineTotal,
                ];
            }

            $status = $validated['status'];
            $now = now();

            $order = Order::query()->create([
                'order_code' => OrderCodeGenerator::generate(),
                'source' => Order::SOURCE_POS_MANUAL,
                'customer_email' => $email,
                'customer_phone' => $phone,
                'customer_name' => isset($validated['customer_name']) ? trim(strip_tags($validated['customer_name'])) : null,
                'payment_method_id' => $paymentMethod->id,
                'payment_method_snapshot' => $paymentMethod->name,
                'subtotal' => $subtotal,
                'discount_amount' => 0,
                'grand_total' => $subtotal,
                'status' => $status,
                'admin_note' => $adminNote !== '' ? $adminNote : null,
                'created_by_admin_id' => $admin->id,
                'updated_by_admin_id' => $admin->id,
                'paid_at' => in_array($status, [Order::STATUS_PROCESSING, Order::STATUS_COMPLETED], true) ? $now : null,
                'completed_at' => $status === Order::STATUS_COMPLETED ? $now : null,
            ]);

            foreach ($itemsPayload as $payload) {
                $order->items()->create($payload);
            }

            OrderStatusLog::query()->create([
                'order_id' => $order->id,
                'from_status' => null,
                'to_status' => $status,
                'note' => $adminNote ?: 'Transaksi dicatat melalui Kasir POS Manual.',
                'changed_by_admin_id' => $admin->id,
                'created_at' => $now,
            ]);

            return $order->load(['items', 'statusLogs']);
        });

        return response()->json([
            'success' => true,
            'message' => 'Transaksi POS berhasil dicatat dengan Kode Order '.$order->order_code,
            'data' => $this->transformOrder($order),
        ], 201);
    }

    public function updateStatus(Request $request, Order $order): JsonResponse
    {
        /** @var Admin $admin */
        $admin = $request->user();

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:pending_payment,waiting_verification,processing,completed,cancelled,expired'],
            'admin_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $newStatus = $validated['status'];
        $oldStatus = $order->status;
        $note = isset($validated['admin_note']) ? trim(strip_tags($validated['admin_note'])) : $order->admin_note;

        DB::transaction(function () use ($order, $oldStatus, $newStatus, $note, $admin): void {
            $updates = [
                'status' => $newStatus,
                'admin_note' => $note !== '' ? $note : null,
                'updated_by_admin_id' => $admin->id,
            ];

            if (in_array($newStatus, [Order::STATUS_PROCESSING, Order::STATUS_COMPLETED], true) && ! $order->paid_at) {
                $updates['paid_at'] = now();
            }
            if ($newStatus === Order::STATUS_COMPLETED && ! $order->completed_at) {
                $updates['completed_at'] = now();
            }
            if ($newStatus === Order::STATUS_CANCELLED && ! $order->cancelled_at) {
                $updates['cancelled_at'] = now();
            }

            $order->update($updates);

            if ($oldStatus !== $newStatus || $note !== $order->getOriginal('admin_note')) {
                OrderStatusLog::query()->create([
                    'order_id' => $order->id,
                    'from_status' => $oldStatus,
                    'to_status' => $newStatus,
                    'note' => $note ?: 'Status diperbarui oleh admin menjadi '.Order::statusLabel($newStatus),
                    'changed_by_admin_id' => $admin->id,
                    'created_at' => now(),
                ]);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Status transaksi berhasil diperbarui.',
            'data' => $this->transformOrder($order->fresh()->load(['items', 'statusLogs'])),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function transformOrder(Order $order): array
    {
        return [
            'id' => $order->id,
            'order_code' => $order->order_code,
            'source' => $order->source,
            'customer_email' => $order->customer_email,
            'customer_phone' => $order->customer_phone,
            'customer_name' => $order->customer_name,
            'payment_method_id' => $order->payment_method_id,
            'payment_method_name' => $order->payment_method_snapshot,
            'subtotal' => $order->subtotal,
            'grand_total' => $order->grand_total,
            'status' => $order->status,
            'status_label' => Order::statusLabel($order->status),
            'customer_note' => $order->customer_note,
            'admin_note' => $order->admin_note,
            'paid_at' => $order->paid_at?->toIso8601String(),
            'completed_at' => $order->completed_at?->toIso8601String(),
            'created_at' => $order->created_at?->toIso8601String(),
            'items' => $order->items->map(fn ($item): array => [
                'id' => $item->id,
                'product_name' => $item->product_name_snapshot,
                'variant_name' => $item->variant_name_snapshot,
                'duration_label' => $item->duration_snapshot,
                'account_type' => $item->account_type_snapshot,
                'unit_price' => $item->unit_price,
                'unit_cost_price' => $item->unit_cost_price,
                'quantity' => $item->quantity,
                'line_total' => $item->line_total,
            ])->values(),
            'timeline' => $order->statusLogs->map(fn (OrderStatusLog $log): array => [
                'status' => $log->to_status,
                'label' => Order::statusLabel($log->to_status),
                'note' => $log->note,
                'timestamp' => $log->created_at?->toIso8601String(),
            ])->values(),
        ];
    }
}
