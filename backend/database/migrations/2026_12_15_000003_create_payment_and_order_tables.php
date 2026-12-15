<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_methods', function (Blueprint $table): void {
            $table->id();
            $table->string('name', 100);
            $table->string('type', 30); // qris, bank_transfer, ewallet, cash
            $table->string('account_number', 80)->nullable();
            $table->string('account_holder', 120)->nullable();
            $table->string('qris_image_path', 255)->nullable();
            $table->text('instructions')->nullable();
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->string('order_code', 32)->unique();
            $table->string('source', 20)->default('web'); // web, pos_manual
            $table->string('customer_email', 150);
            $table->string('customer_phone', 25);
            $table->string('customer_name', 100)->nullable();
            $table->foreignId('payment_method_id')->nullable()->constrained('payment_methods')->nullOnDelete();
            $table->string('payment_method_snapshot', 100);
            $table->unsignedBigInteger('subtotal');
            $table->unsignedBigInteger('discount_amount')->default(0);
            $table->unsignedBigInteger('grand_total');
            $table->string('status', 30)->default('pending_payment');
            $table->text('customer_note')->nullable();
            $table->text('admin_note')->nullable();
            $table->foreignId('created_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->foreignId('updated_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();

            $table->index(['order_code', 'customer_email'], 'idx_orders_track_email');
            $table->index(['order_code', 'customer_phone'], 'idx_orders_track_phone');
            $table->index(['status', 'created_at'], 'idx_orders_report_created');
            $table->index(['source', 'created_at'], 'idx_orders_source_created');
        });

        Schema::create('order_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->foreignId('product_variant_id')->nullable()->constrained('product_variants')->nullOnDelete();
            $table->string('product_name_snapshot', 150);
            $table->string('variant_name_snapshot', 150);
            $table->string('duration_snapshot', 60);
            $table->string('account_type_snapshot', 30);
            $table->unsignedBigInteger('unit_price');
            $table->unsignedBigInteger('unit_cost_price')->default(0);
            $table->unsignedInteger('quantity');
            $table->unsignedBigInteger('line_total');
            $table->timestamps();

            $table->index(['order_id'], 'idx_order_items_order');
            $table->index(['product_id', 'created_at'], 'idx_order_items_product');
        });

        Schema::create('order_status_logs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->string('from_status', 30)->nullable();
            $table->string('to_status', 30);
            $table->text('note')->nullable();
            $table->foreignId('changed_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['order_id', 'created_at'], 'idx_status_logs_order');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_status_logs');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('payment_methods');
    }
};
