<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            $table->foreignId('ticket_type_id')->nullable()->constrained('ticket_types')->onDelete('set null');
            $table->foreignId('seat_id')->nullable()->constrained('seats')->onDelete('set null');
            $table->enum('check_in_status', ['pending', 'checked_in', 'no_show'])->default('pending');
            
            // Índices
            $table->index('ticket_type_id');
            $table->index('seat_id');
            $table->index('check_in_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            $table->dropForeign(['ticket_type_id']);
            $table->dropForeign(['seat_id']);
            $table->dropColumn(['ticket_type_id', 'seat_id', 'check_in_status']);
        });
    }
};
