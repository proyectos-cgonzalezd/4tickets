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
        Schema::table('legacy_tickets', function (Blueprint $table) {
            $table->unsignedBigInteger('zone_id')->nullable()->after('type');
            $table->unsignedBigInteger('seat_id')->nullable()->after('zone_id');
            
            $table->foreign('zone_id')->references('id')->on('zones')->onDelete('set null');
            $table->foreign('seat_id')->references('id')->on('seats')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('legacy_tickets', function (Blueprint $table) {
            $table->dropForeign(['zone_id']);
            $table->dropForeign(['seat_id']);
            $table->dropColumn(['zone_id', 'seat_id']);
        });
    }
};
