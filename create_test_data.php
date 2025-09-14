<?php

require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use App\Models\Event;
use App\Models\Invitation;
use App\Models\Guest;

// Crear usuario si no existe
$user = User::first();
if (!$user) {
    $user = User::create([
        'name' => 'Admin Test',
        'email' => 'admin@test.com',
        'password' => bcrypt('password'),
        'role' => 'super_admin'
    ]);
    echo "Usuario creado: {$user->email}\n";
}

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
echo "Evento creado: {$event->name}\n";

// Crear invitación
$invitation = Invitation::create([
    'event_id' => $event->id,
    'qr_code' => 'QR-KXUWRK1LVF',
    'status' => 'pendiente',
    'is_editable' => true
]);
echo "Invitación creada: {$invitation->qr_code}\n";

// Crear invitado principal
$guest = Guest::create([
    'invitation_id' => $invitation->id,
    'name' => 'Liset Alva Flores',
    'email' => 'sewizuquaprei-4995@yopmail.com',
    'is_umbrella_guest' => true,
    'status' => 'pendiente'
]);
echo "Invitado creado: {$guest->name}\n";

// Crear invitados adicionales
$additionalGuests = [
    ['name' => 'Pamela Garcia', 'email' => 'pamela@test.com'],
    ['name' => 'Loyola', 'email' => 'loyola@test.com']
];

foreach ($additionalGuests as $guestData) {
    $additionalGuest = Guest::create([
        'invitation_id' => $invitation->id,
        'parent_guest_id' => $guest->id,
        'name' => $guestData['name'],
        'email' => $guestData['email'],
        'is_umbrella_guest' => false,
        'status' => 'pendiente'
    ]);
    echo "Invitado adicional creado: {$additionalGuest->name}\n";
}

echo "\n=== DATOS DE PRUEBA CREADOS EXITOSAMENTE ===\n";
echo "URL de prueba: http://localhost:8000/invitations/QR-KXUWRK1LVF/accept\n";
