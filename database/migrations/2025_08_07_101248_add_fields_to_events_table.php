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
        Schema::table('events', function (Blueprint $table) {
            $table->string('venue')->nullable()->after('location');
            $table->integer('capacity')->nullable()->after('venue');
            $table->json('zones')->nullable()->after('capacity');
            $table->json('seasons')->nullable()->after('zones');
            $table->json('rates')->nullable()->after('seasons');
            $table->text('description')->nullable()->after('rates');
            $table->foreignId('client_id')->nullable()->constrained('users')->onDelete('cascade')->after('description');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropForeign(['client_id']);
            $table->dropColumn(['venue', 'capacity', 'zones', 'seasons', 'rates', 'description', 'client_id']);
        });
    }
};
