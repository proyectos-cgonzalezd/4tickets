<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up() {
        $tables = [
            'events',
            'tickets',
            'venues',
            'invitations',
            'galleries',
            'seats',
            'zones',
            'ticket_templates',
            'ticket_types',
            'legacy_tickets',
            'qr_codes',
            'individual_guest_qrs',
            'guests',
            'event_sessions',
        ];
        foreach ($tables as $table) {
            Schema::table($table, function (Blueprint $table) {
                $table->char('tenant_id', 36)->nullable()->change();
            });
        }
    }

    public function down() {
        $tables = [
            'events',
            'tickets',
            'venues',
            'invitations',
            'galleries',
            'seats',
            'zones',
            'ticket_templates',
            'ticket_types',
            'legacy_tickets',
            'qr_codes',
            'individual_guest_qrs',
            'guests',
            'event_sessions',
        ];
        foreach ($tables as $table) {
            Schema::table($table, function (Blueprint $table) {
                $table->unsignedBigInteger('tenant_id')->nullable()->change();
            });
        }
    }
};
