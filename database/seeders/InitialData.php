<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Event;
use App\Models\Guest;
use App\Models\Invitation;
use App\Models\Ticket;
use App\Models\TicketTemplate;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class InitialData extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Crear Super Administrador
        $admin = User::firstOrCreate(
            ['email' => 'admin@ticketsforce.com'],
            [
                'name' => 'Super Administrador',
                'password' => Hash::make('admin123'),
                'role' => User::ROLE_SUPER_ADMIN,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        // Crear Productores de Eventos (Clientes)
        $client1 = User::firstOrCreate(
            ['email' => 'productor1@eventos.com'],
            [
                'name' => 'María García',
                'company_name' => 'Eventos García S.L.',
                'password' => Hash::make('cliente123'),
                'role' => User::ROLE_CLIENT,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        $client2 = User::firstOrCreate(
            ['email' => 'productor2@conciertos.com'],
            [
                'name' => 'Carlos Rodríguez',
                'company_name' => 'Conciertos Premium',
                'password' => Hash::make('cliente123'),
                'role' => User::ROLE_CLIENT,
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        // Crear plantilla de ticket
        $template = TicketTemplate::firstOrCreate(
            ['name' => 'Plantilla Estándar'],
            [
                'content' => '<div style="border: 2px solid #000; padding: 20px; text-align: center; max-width: 400px; margin: 0 auto;">
                    <h1>{{event_name}}</h1>
                    <p>Fecha: {{event_date}}</p>
                    <p>Lugar: {{event_location}}</p>
                    <hr>
                    <h2>Invitado: {{guest_name}}</h2>
                    <p>Tipo de entrada: {{ticket_type}}</p>
                    <p>Zona: {{zone}}</p>
                    <p>Asiento: {{seat}}</p>
                    <div style="margin: 20px 0;">
                        {!! $barcode !!}
                    </div>
                    <p>Código: {{ticket_code}}</p>
                </div>',
                'available_variables' => [
                    'event_name' => 'Nombre del evento',
                    'event_date' => 'Fecha del evento',
                    'event_location' => 'Ubicación del evento',
                    'guest_name' => 'Nombre del invitado',
                    'ticket_type' => 'Tipo de entrada',
                    'zone' => 'Zona',
                    'seat' => 'Asiento',
                    'ticket_code' => 'Código del ticket',
                    'barcode' => 'Código de barras (generado automáticamente)'
                ]
            ]
        );

        // Crear eventos para cada cliente (multi-tenant)
        $event1 = Event::firstOrCreate(
            ['name' => 'Concierto de Música Clásica', 'client_id' => $client1->id],
            [
                'client_id' => $client1->id,
                'status' => Event::STATUS_PUBLISHED,
                'description' => 'Una velada única con la mejor música clásica'
            ]
        );

        $event2 = Event::firstOrCreate(
            ['name' => 'Festival de Rock', 'client_id' => $client2->id],
            [
                'client_id' => $client2->id,
                'status' => Event::STATUS_PUBLISHED,
                'description' => 'El mejor festival de rock del año'
            ]
        );

        // Crear invitaciones para el evento 1
        $invitation1 = Invitation::firstOrCreate(
            ['event_id' => $event1->id, 'qr_code' => 'QR-CLASICA001'],
            [
                'qr_code' => 'QR-CLASICA001',
                'confirmation_date' => now(),
            ]
        );

        $guest1 = Guest::firstOrCreate(
            ['email' => 'juan.perez@email.com'],
            [
                'invitation_id' => $invitation1->id,
                'name' => 'Juan Pérez',
                'email' => 'juan.perez@email.com',
                'phone' => '+34 600 123 456',
                'is_umbrella_guest' => true,
            ]
        );

        // Crear invitaciones para el evento 2
        $invitation2 = Invitation::firstOrCreate(
            ['event_id' => $event2->id, 'qr_code' => 'QR-ROCK001'],
            [
                'qr_code' => 'QR-ROCK001',
                'confirmation_date' => now(),
            ]
        );

        $guest2 = Guest::firstOrCreate(
            ['email' => 'ana.lopez@email.com'],
            [
                'invitation_id' => $invitation2->id,
                'name' => 'Ana López',
                'email' => 'ana.lopez@email.com',
                'phone' => '+34 600 654 321',
                'is_umbrella_guest' => true,
            ]
        );

        // Crear tickets para las invitaciones confirmadas
        $ticket1 = Ticket::firstOrCreate(
            ['invitation_id' => $invitation1->id],
            [
                'ticket_code' => 'TKT-CLASICA001',
                'qr_code' => 'QR-CLASICA001',
                'status' => Ticket::STATUS_ACTIVE,
                'zone' => 'VIP',
                'rate_type' => 'VIP',
                'seat_number' => 'A12',
                'row_number' => '5',
            ]
        );

        $ticket2 = Ticket::firstOrCreate(
            ['invitation_id' => $invitation2->id],
            [
                'ticket_code' => 'TKT-ROCK001',
                'qr_code' => 'QR-ROCK001',
                'status' => Ticket::STATUS_ACTIVE,
                'zone' => 'Pista',
                'rate_type' => 'General',
                'seat_number' => 'B25',
                'row_number' => '10',
            ]
        );

        $this->command->info('=== DATOS INICIALES CREADOS EXITOSAMENTE ===');
        $this->command->info('');
        $this->command->info('SUPER ADMINISTRADOR:');
        $this->command->info('Email: admin@ticketsforce.com');
        $this->command->info('Contraseña: admin123');
        $this->command->info('');
        $this->command->info('PRODUCTORES DE EVENTOS (CLIENTES):');
        $this->command->info('1. María García (Eventos García S.L.)');
        $this->command->info('   Email: productor1@eventos.com');
        $this->command->info('   Contraseña: cliente123');
        $this->command->info('   Evento: Concierto de Música Clásica');
        $this->command->info('');
        $this->command->info('2. Carlos Rodríguez (Conciertos Premium)');
        $this->command->info('   Email: productor2@conciertos.com');
        $this->command->info('   Contraseña: cliente123');
        $this->command->info('   Evento: Festival de Rock');
        $this->command->info('');
        $this->command->info('INVITACIONES DE PRUEBA:');
        $this->command->info('- QR-CLASICA001 (Juan Pérez)');
        $this->command->info('- QR-ROCK001 (Ana López)');
        $this->command->info('');
        $this->command->info('Sistema multi-tenant configurado correctamente.');
    }
}
