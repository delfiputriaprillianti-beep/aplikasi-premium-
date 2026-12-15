<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('whatsapp_messages', function (Blueprint $table): void {
            $table->id();
            $table->string('wa_message_id', 120)->nullable()->index();
            $table->string('customer_phone', 30)->index();
            $table->string('customer_name', 120)->nullable();
            $table->enum('direction', ['incoming', 'outgoing'])->default('incoming');
            $table->text('message');
            $table->boolean('is_read')->default(false)->index();
            $table->timestamp('sent_at')->useCurrent()->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('whatsapp_messages');
    }
};
