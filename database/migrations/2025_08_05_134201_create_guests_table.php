<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('guests', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('invitation_id');
            $table->unsignedBigInteger('parent_guest_id')->nullable();
            $table->string('name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->boolean('is_umbrella_guest')->default(false);
            $table->string('zone')->nullable();
            $table->string('row_number')->nullable();
            $table->string('seat_number')->nullable();
            $table->enum('status', ['pendiente', 'confirmada', 'rechazada'])->default('pendiente');
            $table->timestamps();
            
            // Foreign keys se agregarán después de crear invitations
            // $table->foreign('invitation_id')->references('id')->on('invitations')->onDelete('cascade');
            // $table->foreign('parent_guest_id')->references('id')->on('guests')->onDelete('cascade');
            
            // Índices
            $table->index(['invitation_id', 'is_umbrella_guest']);
            $table->index('parent_guest_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guests');
    }
};
