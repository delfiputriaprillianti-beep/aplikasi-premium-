<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Admin;
use App\Models\Order;
use App\Models\PaymentMethod;
use App\Models\Product;
use App\Models\ProductVariant;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TrustAppApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_health_and_public_home_return_catalog_without_cost_price(): void
    {
        $this->getJson('/api/v1/health')->assertOk()->assertJsonPath('status', 'ok');

        $home = $this->getJson('/api/v1/public/home')->assertOk();
        $home->assertJsonPath('success', true);
        $this->assertNotEmpty($home->json('data.featured_products'));

        $detail = $this->getJson('/api/v1/public/products/capcut-pro')->assertOk();
        $variants = $detail->json('data.variants');
        $this->assertNotEmpty($variants);
        $this->assertArrayNotHasKey('cost_price', $variants[0]);
    }

    public function test_guest_can_order_without_login_and_server_enforces_real_price(): void
    {
        $variant = ProductVariant::query()->whereHas('product', fn ($q) => $q->where('slug', 'capcut-pro'))->firstOrFail();
        $pm = PaymentMethod::query()->where('type', '!=', 'cash')->firstOrFail();

        $res = $this->postJson('/api/v1/public/orders', [
            'customer_email' => 'Tester@Gmail.com',
            'customer_phone' => '0812-9876-5432',
            'payment_method_id' => $pm->id,
            'unit_price' => 1, // Attempted price tampering
            'grand_total' => 1, // Attempted total tampering
            'items' => [
                ['product_variant_id' => $variant->id, 'quantity' => 2],
            ],
        ]);

        $res->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.customer_email', 'tester@gmail.com')
            ->assertJsonPath('data.customer_phone', '6281298765432')
            ->assertJsonPath('data.grand_total', $variant->price * 2);

        $orderCode = (string) $res->json('data.order_code');
        $this->assertStringStartsWith('TA-', $orderCode);
        $this->assertStringContainsString('https://wa.me/', (string) $res->json('data.whatsapp_url'));

        // Track using Order Code + Email (case-insensitive)
        $this->postJson('/api/v1/public/orders/track', [
            'order_code' => $orderCode,
            'contact' => 'TESTER@gmail.com',
        ])->assertOk()
            ->assertJsonPath('data.order_code', $orderCode)
            ->assertJsonPath('data.customer_email_masked', 'te***@gmail.com');

        // Track using Order Code + Phone (08 format normalized to 628)
        $this->postJson('/api/v1/public/orders/track', [
            'order_code' => $orderCode,
            'contact' => '081298765432',
        ])->assertOk()
            ->assertJsonPath('data.order_code', $orderCode);

        // Wrong contact with valid order code returns generic 404 (anti-enumeration)
        $this->postJson('/api/v1/public/orders/track', [
            'order_code' => $orderCode,
            'contact' => 'oranglain@gmail.com',
        ])->assertNotFound()
            ->assertJsonPath('error_code', 'ORDER_NOT_FOUND');
    }

    public function test_public_contact_message_is_saved_and_sanitized(): void
    {
        $this->postJson('/api/v1/public/contact', [
            'name' => '<b>Andi</b>',
            'email' => 'andi@gmail.com',
            'phone' => '085712345678',
            'subject' => 'Tanya Canva Pro',
            'message' => '<script>alert(1)</script>Halo admin, apakah Canva Pro ready hari ini?',
        ])->assertCreated()->assertJsonPath('success', true);

        $this->assertDatabaseHas('contact_messages', [
            'name' => 'Andi',
            'email' => 'andi@gmail.com',
            'phone' => '6285712345678',
        ]);
    }

    public function test_admin_routes_require_auth_and_support_full_pos_workflow(): void
    {
        $this->getJson('/api/v1/admin/dashboard')->assertUnauthorized();
        $this->getJson('/api/v1/admin/transactions')->assertUnauthorized();

        $login = $this->postJson('/api/v1/admin/auth/login', [
            'email' => 'admin@trustapp.id',
            'password' => 'TrustAppAdmin2026!',
        ])->assertOk();

        $token = (string) $login->json('data.token');
        $headers = ['Authorization' => 'Bearer '.$token];

        // Dashboard
        $this->withHeaders($headers)->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonStructure(['data' => ['kpis', 'sales_trend', 'top_variants', 'recent_orders']]);

        // Manual POS Transaction
        $variant = ProductVariant::query()->firstOrFail();
        $pm = PaymentMethod::query()->where('type', 'cash')->firstOrFail();

        $posOrder = $this->withHeaders($headers)->postJson('/api/v1/admin/transactions', [
            'customer_email' => 'walkin@gmail.com',
            'customer_phone' => '081355667788',
            'payment_method_id' => $pm->id,
            'status' => Order::STATUS_COMPLETED,
            'admin_note' => '=SUM(A1:A2)', // Test CSV injection payload
            'items' => [
                ['product_variant_id' => $variant->id, 'quantity' => 1],
            ],
        ])->assertCreated();

        $orderId = $posOrder->json('data.id');
        $this->assertSame('pos_manual', $posOrder->json('data.source'));

        // Update status & verify status log
        $this->withHeaders($headers)->patchJson("/api/v1/admin/transactions/{$orderId}/status", [
            'status' => Order::STATUS_COMPLETED,
            'admin_note' => '=CMD|calc',
        ])->assertOk();

        // Reports & CSV Export Formula Injection Check
        $this->withHeaders($headers)->getJson('/api/v1/admin/reports/sales')
            ->assertOk()
            ->assertJsonStructure(['data' => ['summary', 'daily_breakdown', 'payment_breakdown', 'top_products']]);

        $csv = $this->withHeaders($headers)->get('/api/v1/admin/reports/sales/export')->assertOk();
        $content = $csv->streamedContent();
        $this->assertStringContainsString("'=CMD|calc", $content);
        $this->assertStringNotContainsString(',=CMD|calc', $content);

        // Catalog Admin CRUD
        $cat = $this->withHeaders($headers)->postJson('/api/v1/admin/categories', [
            'name' => 'AI Tools',
            'description' => 'Aplikasi AI modern',
        ])->assertCreated();

        $this->withHeaders($headers)->deleteJson('/api/v1/admin/categories/'.$cat->json('data.id'))
            ->assertOk();

        $this->assertInstanceOf(Admin::class, Admin::query()->first());
        $this->assertGreaterThan(0, Product::query()->count());
    }
}
