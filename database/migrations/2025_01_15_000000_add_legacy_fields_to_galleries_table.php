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
        Schema::table('galleries', function (Blueprint $table) {
            $table->string('cargo')->nullable();
            $table->string('empresa')->nullable();
            $table->string('sector')->nullable();
            $table->string('gestion')->nullable();
            $table->string('responsable')->nullable();
            $table->string('copy_email')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('galleries', function (Blueprint $table) {
            $table->dropColumn([
                'cargo',
                'empresa', 
                'sector',
                'gestion',
                'responsable',
                'copy_email'
            ]);
        });
    }
};
