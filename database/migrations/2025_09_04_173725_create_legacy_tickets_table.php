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
        Schema::create('legacy_tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('gallery_id')->constrained('galleries')->onDelete('cascade');
            $table->string('name');
            $table->string('email');
            $table->string('copy_email')->nullable();
            $table->tinyInteger('booking_status')->default(0); // 0=pendiente, 1=confirmado, 2=rechazado
            $table->integer('download_count')->default(0);
            $table->string('seat')->nullable();
            $table->string('row')->nullable();
            $table->string('chair')->nullable();
            $table->tinyInteger('type')->default(0);
            $table->string('cargo')->nullable();
            $table->string('empresa')->nullable();
            $table->string('sector')->nullable();
            $table->string('gestion')->nullable();
            $table->string('responsable')->nullable();
            $table->timestamps();
            
            $table->index('gallery_id');
            $table->index('booking_status');
            $table->index('email');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('legacy_tickets');
    }
};
