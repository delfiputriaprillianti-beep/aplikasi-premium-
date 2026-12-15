<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderStatusLog;
use App\Models\PaymentMethod;
use App\Models\ProductVariant;
use App\Services\ContactMasker;
use App\Services\OrderCodeGenerator;
use App\Services\PhoneNormalizer;
use App\Services\WhatsAppGatewayService;
use App\Services\WhatsAppUrlBuilder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_email' => ['required', 'string', 'email:rfc', 'max:150'],
            'customer_phone' => ['required', 'string', 'min:9', 'max:25'],
            'payment_method_id' => ['required', 'integer', 'exists:payment_methods,id'],
            'customer_note' => ['nullable', 'string', 'max:500'],
            'items' => ['required', 'array', 'min:1', 'max:10'],
            'items.*.product_variant_id' => ['required', 'integer', 'exists:product_variants,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:20'],
        ], [
            'customer_email.required' => 'Email aktif wajib diisi.',
            'customer_email.email' => 'Format email aktif tidak valid.',
            'customer_phone.required' => 'Nomor HP/WhatsApp aktif wajib diisi.',
            'items.required' => 'Pilih minimal satu varian produk.',
        ]);

        if (! PhoneNormalizer::isValidIndonesianPhone($validated['customer_phone'])) {
            throw ValidationException::withMessages([
                'customer_phone' => ['Masukkan nomor HP/WhatsApp Indonesia yang valid (contoh: 081234567890).'],
            ]);
        }

        $paymentMethod = PaymentMethod::query()
            ->where('id', $validated['payment_method_id'])
            ->where('is_active', true)
            ->where('type', '!=', 'cash')
            ->first();

        if (! $paymentMethod) {
            throw ValidationException::withMessages([
                'payment_method_id' => ['Metode pembayaran yang dipilih tidak tersedia.'],
            ]);
        }

        $email = strtolower(trim($validated['customer_email']));
        $phone = PhoneNormalizer::normalize($validated['customer_phone']);
        $note = isset($validated['customer_note']) ? trim(strip_tags($validated['customer_note'])) : null;

        $order = DB::transaction(function () use ($validated, $paymentMethod, $email, $phone, $note): Order {
            $subtotal = 0;
            $orderItemsPayload = [];

            foreach ($validated['items'] as $entry) {
                $variant = ProductVariant::query()
                    ->with('product')
                    ->where('id', $entry['product_variant_id'])
                    ->where('is_active', true)
                    ->where('is_available', true)
                    ->first();

                if (! $variant || ! $variant->product || ! $variant->product->is_active) {
                    throw ValidationException::withMessages([
                        'items' => ['Salah satu varian produk sedang tidak tersedia atau stok habis.'],
                    ]);
                }

                $qty = (int) $entry['quantity'];
                $lineTotal = $variant->price * $qty;
                $subtotal += $lineTotal;

                $orderItemsPayload[] = [
                    'product_id' => $variant->product_id,
                    'product_variant_id' => $variant->id,
                    'product_name_snapshot' => $variant->product->name,
                    'variant_name_snapshot' => $variant->name,
                    'duration_snapshot' => $variant->duration_label,
                    'account_type_snapshot' => $variant->account_type,
                    'unit_price' => $variant->price,
                    'unit_cost_price' => $variant->cost_price,
                    'quantity' => $qty,
                    'line_total' => $lineTotal,
                ];
            }

            $order = Order::query()->create([
                'order_code' => OrderCodeGenerator::generate(),
                'source' => Order::SOURCE_WEB,
                'customer_email' => $email,
                'customer_phone' => $phone,
                'payment_method_id' => $paymentMethod->id,
                'payment_method_snapshot' => $paymentMethod->name,
                'subtotal' => $subtotal,
                'discount_amount' => 0,
                'grand_total' => $subtotal,
                'status' => Order::STATUS_PENDING,
                'customer_note' => $note !== '' ? $note : null,
            ]);

            foreach ($orderItemsPayload as $itemPayload) {
                $order->items()->create($itemPayload);
            }

            OrderStatusLog::query()->create([
                'order_id' => $order->id,
                'from_status' => null,
                'to_status' => Order::STATUS_PENDING,
                'note' => 'Pesanan dibuat melalui Storefront.',
                'created_at' => now(),
            ]);

            return $order->load(['items', 'paymentMethod']);
        });

        $wa = WhatsAppUrlBuilder::buildOrderConfirmation($order);
        app(WhatsAppGatewayService::class)->notifyNewOrder($order);

        return response()->json([
            'success' => true,
            'message' => 'Pesanan berhasil dibuat. Simpan Kode Order Anda untuk cek status pembelian.',
            'data' => [
                'order_code' => $order->order_code,
                'status' => $order->status,
                'status_label' => Order::statusLabel($order->status),
                'customer_email' => $order->customer_email,
                'customer_phone' => $order->customer_phone,
                'subtotal' => $order->subtotal,
                'grand_total' => $order->grand_total,
                'items' => $order->items->map(fn ($item): array => [
                    'product_name' => $item->product_name_snapshot,
                    'variant_name' => $item->variant_name_snapshot,
                    'duration_label' => $item->duration_snapshot,
                    'account_type' => $item->account_type_snapshot,
                    'unit_price' => $item->unit_price,
                    'quantity' => $item->quantity,
                    'line_total' => $item->line_total,
                ])->values(),
                'payment_method' => $order->paymentMethod ? [
                    'id' => $order->paymentMethod->id,
                    'name' => $order->paymentMethod->name,
                    'type' => $order->paymentMethod->type,
                    'account_number' => $order->paymentMethod->account_number,
                    'account_holder' => $order->paymentMethod->account_holder,
                    'qris_image_url' => $order->paymentMethod->qris_image_path ? asset('storage/'.$order->paymentMethod->qris_image_path) : null,
                    'instructions' => $order->paymentMethod->instructions,
                ] : null,
                'whatsapp_message' => $wa['message'],
                'whatsapp_url' => $wa['url'],
                'created_at' => $order->created_at?->toIso8601String(),
            ],
        ], 201);
    }

    public function track(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_code' => ['required', 'string', 'min:6', 'max:32'],
            'contact' => ['required', 'string', 'min:5', 'max:150'],
        ], [
            'order_code.required' => 'Kode Order wajib diisi.',
            'contact.required' => 'Email atau Nomor HP aktif wajib diisi.',
        ]);

        $orderCode = strtoupper(trim($validated['order_code']));
        $contactRaw = trim($validated['contact']);
        $contactEmail = strtolower($contactRaw);
        $contactPhone = PhoneNormalizer::normalize($contactRaw);

        $order = Order::query()
            ->with(['items', 'statusLogs', 'paymentMethod'])
            ->where('order_code', $orderCode)
            ->where(function ($q) use ($contactEmail, $contactPhone): void {
                $q->whereRaw('LOWER(customer_email) = ?', [$contactEmail]);
                if ($contactPhone !== '') {
                    $q->orWhere('customer_phone', $contactPhone);
                }
            })
            ->first();

        if (! $order) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan tidak ditemukan atau email/nomor HP tidak cocok.',
                'error_code' => 'ORDER_NOT_FOUND',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Data pembelian ditemukan.',
            'data' => [
                'order_code' => $order->order_code,
                'source' => $order->source,
                'status' => $order->status,
                'status_label' => Order::statusLabel($order->status),
                'customer_email_masked' => ContactMasker::maskEmail($order->customer_email),
                'customer_phone_masked' => ContactMasker::maskPhone($order->customer_phone),
                'payment_method_name' => $order->payment_method_snapshot,
                'payment_method' => $order->paymentMethod ? [
                    'name' => $order->paymentMethod->name,
                    'type' => $order->paymentMethod->type,
                    'account_number' => $order->paymentMethod->account_number,
                    'account_holder' => $order->paymentMethod->account_holder,
                    'instructions' => $order->paymentMethod->instructions,
                ] : null,
                'grand_total' => $order->grand_total,
                'admin_note' => $order->admin_note,
                'items' => $order->items->map(fn ($item): array => [
                    'product_name' => $item->product_name_snapshot,
                    'variant_name' => $item->variant_name_snapshot,
                    'duration_label' => $item->duration_snapshot,
                    'account_type' => $item->account_type_snapshot,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'line_total' => $item->line_total,
                ])->values(),
                'timeline' => $order->statusLogs->map(fn (OrderStatusLog $log): array => [
                    'status' => $log->to_status,
                    'label' => Order::statusLabel($log->to_status),
                    'note' => $log->note,
                    'timestamp' => $log->created_at?->toIso8601String(),
                ])->values(),
                'whatsapp_help_url' => WhatsAppUrlBuilder::buildOrderHelpUrl($order->order_code),
                'created_at' => $order->created_at?->toIso8601String(),
            ],
        ]);
    }
}
