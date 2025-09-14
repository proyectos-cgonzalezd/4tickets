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
                if (!Schema::hasColumn($table->getTable(), 'tenant_id')) {
                    $table->unsignedBigInteger('tenant_id')->nullable()->index();
                }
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
                if (Schema::hasColumn($table->getTable(), 'tenant_id')) {
                    $table->dropColumn('tenant_id');
                }
            });
        }
    }
};
