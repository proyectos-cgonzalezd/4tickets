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
        Schema::create('legacy_ticket_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('legacy_ticket_id')->constrained('legacy_tickets')->onDelete('cascade');
            $table->foreignId('event_session_id')->constrained('event_sessions')->onDelete('cascade');
            $table->timestamps();
            
            // Evitar duplicados
            $table->unique(['legacy_ticket_id', 'event_session_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('legacy_ticket_sessions');
    }
};
