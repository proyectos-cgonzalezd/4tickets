<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Event;
use App\Models\Invitation;
use App\Models\Guest;

class TestDataSeeder extends Seeder
{
    public function run()
    {
        // Crear usuario admin
        $user = User::create([
            'name' => 'Admin Test',
            'email' => 'admin@test.com',
            'password' => bcrypt('password'),
            'role' => 'super_admin',
            'is_active' => true
        ]);

        // Crear evento
        $event = Event::create([
            'name' => 'Taller de Kubernetes',
            'event_date' => '2025-08-23',
            'event_time' => '13:14:00',
            'venue' => 'Auditoría centra - UNASAM',
            'description' => 'Prueba',
            'capacity' => 100,
            'status' => 'published',
            'client_id' => $user->id
        ]);

        // Crear invitación con el QR específico
        $invitation = Invitation::create([
            'event_id' => $event->id,
            'qr_code' => 'QR-KXUWRK1LVF',
            'status' => 'pendiente',
            'is_editable' => true
        ]);

        // Crear invitado principal
        $guest = Guest::create([
            'invitation_id' => $invitation->id,
            'name' => 'Liset Alva Flores',
            'email' => 'sewizuquaprei-4995@yopmail.com',
            'is_umbrella_guest' => true,
            'status' => 'pendiente'
        ]);

        // Crear invitados adicionales
        $additionalGuests = [
            ['name' => 'Pamela Garcia', 'email' => 'pamela@test.com'],
            ['name' => 'Loyola', 'email' => 'loyola@test.com']
        ];

        foreach ($additionalGuests as $guestData) {
            Guest::create([
                'invitation_id' => $invitation->id,
                'parent_guest_id' => $guest->id,
                'name' => $guestData['name'],
                'email' => $guestData['email'],
                'umbrella_code' => $guest->umbrella_code, // Asociar al mismo código paraguas
                'is_umbrella_guest' => false,
                'status' => 'pendiente'
            ]);
        }

        $this->command->info('Datos de prueba creados exitosamente');
        $this->command->info('QR Code: ' . $invitation->qr_code);
        $this->command->info('URL de prueba: http://localhost:8000/invitations/' . $invitation->qr_code . '/accept');
    }
}
