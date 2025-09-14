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
        Schema::create('qr_codes', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique(); // Código QR único
            $table->string('group_name')->nullable(); // Grupo de QRs (ej: "Gala2024")
            $table->integer('type')->default(0); // Tipo de acceso (0=Genérica, 1=All access, 2=Gala+Foyer, 3=Gala)
            $table->string('zone')->nullable(); // Zona asignada
            $table->string('row')->nullable(); // Fila
            $table->string('seat')->nullable(); // Butaca
            $table->foreignId('event_id')->nullable()->constrained()->onDelete('cascade'); // Evento asociado
            $table->foreignId('invitation_id')->nullable()->constrained()->onDelete('set null'); // Invitación asignada
            $table->foreignId('guest_id')->nullable()->constrained()->onDelete('set null'); // Invitado asignado
            $table->enum('status', ['available', 'assigned', 'used'])->default('available'); // Estado del QR
            $table->timestamp('assigned_at')->nullable(); // Fecha de asignación
            $table->timestamp('used_at')->nullable(); // Fecha de uso
            $table->integer('download_count')->default(0); // Contador de descargas
            $table->timestamp('last_download_at')->nullable(); // Última descarga
            $table->string('image_path')->nullable(); // Ruta de la imagen PNG
            $table->timestamps();
            
            // Índices para optimizar consultas
            $table->index(['event_id', 'status']);
            $table->index(['type', 'status']);
            $table->index('group_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('qr_codes');
    }
};
