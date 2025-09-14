<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\EventStatusController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\LegacyInvitationsController;
use App\Http\Controllers\ProfileController;
use App\Models\Event;
use App\Models\Invitation;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
    ]);
});

/*
Route::get('/dashboard', function () {
    $user = Auth::user();
    return Inertia::render('Dashboard', [
        'auth' => [
            'user' => [
                'id' => $user?->id,
                'name' => $user?->name,
                'email' => $user?->email,
                'role' => $user?->role,
                'company_name' => $user?->company_name,
                'is_active' => $user?->is_active,
            ]
        ],
        'url' => [
            'path' => 'dashboard'
        ],
        'stats' => [
            // Contar tickets del usuario (a través de guests)
            'tickets' => \App\Models\Ticket::join('invitations', 'tickets.invitation_id', '=', 'invitations.id')
                ->join('guests', 'guests.invitation_id', '=', 'invitations.id')
                // ->where('guests.email', $user->email)
                ->count(),
                
            // Contar eventos únicos a los que el usuario tiene invitaciones
            'events' => \App\Models\Event::join('invitations', 'events.id', '=', 'invitations.event_id')
                ->join('guests', 'guests.invitation_id', '=', 'invitations.id')
                // ->where('guests.email', $user->email)
                ->distinct('events.id')
                ->count('events.id'),
                
            // Contar invitaciones del usuario
            'invitations' => \App\Models\Invitation::join('guests', 'guests.invitation_id', '=', 'invitations.id')
                // ->where('guests.email', $user->email)
                ->count(),
        ],
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');
*/


Route::get('/dashboard', [DashboardController::class, 'index'])->middleware(['auth', 'verified'])->name('dashboard');


Route::get('/events/{event}', [App\Http\Controllers\EventDetailController::class, 'show'])->middleware(['auth', 'role:client,super_admin'])->name('events.show');
Route::get('/dashboard/export', [App\Http\Controllers\DashboardController::class, 'exportInvitations'])->middleware(['auth', 'verified'])->name('dashboard.export');

// Ruta para exportar invitaciones por evento
Route::get('/events/{event}/invitations/export', [App\Http\Controllers\InvitationExportController::class, 'export'])->middleware(['auth', 'role:client,super_admin'])->name('invitations.export');
                

Route::get('/events', function () {
    $user = Auth::user();
    
    // Get events based on user role
    $events = collect();
    $clients = collect();
    
    if ($user->role === 'super_admin') {
        $events = \App\Models\Event::with('client')->get();
        $clients = \App\Models\User::where('role', 'client')->get();
    } elseif ($user->role === 'client') {
        $events = \App\Models\Event::where('client_id', $user->id)->get();
    }
    
    return Inertia::render('Events', [
        'auth' => [
            'user' => [
                'id' => $user?->id,
                'name' => $user?->name,
                'email' => $user?->email,
                'role' => $user?->role,
                'company_name' => $user?->company_name,
                'is_active' => $user?->is_active,
            ]
        ],
        'url' => [
            'path' => 'events'
        ],
        'events' => $events,
        'clients' => $clients,
    ]);
})->middleware(['auth', 'verified'])->name('events');

Route::get('/invitations', [InvitationController::class, 'indexAll'])->middleware(['auth', 'verified'])->name('invitations');

Route::middleware('auth')->group(function () {
    Route::get('/legacy-invitations', [LegacyInvitationsController::class, 'index'])->name('legacy-invitations.index');
    Route::post('/legacy-invitations', [LegacyInvitationsController::class, 'store'])->name('legacy-invitations.store');
    Route::get('/legacy-invitations/search', [LegacyInvitationsController::class, 'search'])->name('legacy-invitations.search');
    Route::put('/legacy-invitations/ticket/{ticket}', [LegacyInvitationsController::class, 'updateTicket'])->name('legacy-invitations.update-ticket');
    Route::put('/legacy-invitations/update-gallery-ticket/{gallery}/{ticket}', [LegacyInvitationsController::class, 'updateGalleryAndTicket'])->name('legacy-invitations.update-gallery-ticket');
    Route::post('/legacy-invitations/add-ticket/{gallery}', [LegacyInvitationsController::class, 'addTicket'])->name('legacy-invitations.add-ticket');
    Route::post('/legacy-invitations/send-email/{gallery}', [LegacyInvitationsController::class, 'sendEmail'])->name('legacy-invitations.send-email');
    Route::get('/legacy-invitations/export-csv', [\App\Http\Controllers\LegacyInvitationExportController::class, 'exportCsv'])->name('legacy-invitations.export-csv');
    
    // Rutas para zonas dinámicas
    Route::get('/legacy-invitations/{gallery}/venue-zones', [LegacyInvitationsController::class, 'getVenueZones'])->name('legacy-invitations.venue-zones');
    Route::get('/legacy-invitations/{gallery}/zone-rows/{zoneId}', [LegacyInvitationsController::class, 'getZoneRows'])->name('legacy-invitations.zone-rows');
    Route::get('/legacy-invitations/{gallery}/available-seats/{zoneId}/{row?}', [LegacyInvitationsController::class, 'getAvailableSeats'])->name('legacy-invitations.available-seats');
    Route::get('/legacy-invitations/ticket-types', [LegacyInvitationsController::class, 'getTicketTypes'])->name('legacy-invitations.ticket-types');
});

Route::get('/users', [\App\Http\Controllers\UserController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('users');


Route::middleware(['auth', 'role:super_admin'])->group(function () {
    Route::get('/tenants', [App\Http\Controllers\TenantController::class, 'index'])->name('tenants.index');
    Route::delete('/tenants/{tenant}', [TenantController::class, 'destroy'])->name('tenants.destroy');
});



Route::get('/settings', function () {
    $user = Auth::user();
    return Inertia::render('Settings', [
        'auth' => [
            'user' => [
                'id' => $user?->id,
                'name' => $user?->name,
                'email' => $user?->email,
                'role' => $user?->role,
                'company_name' => $user?->company_name,
                'is_active' => $user?->is_active,
            ]
        ],
        'url' => [
            'path' => 'settings'
        ],
    ]);
})->middleware(['auth', 'verified'])->name('settings');

Route::middleware('auth')->group(function () {
    // Profile routes moved to auth.php to avoid conflicts
    
    // User management routes (Solo Super Admin)
    Route::middleware('role:super_admin')->group(function () {
        Route::post('/users', [\App\Http\Controllers\UserController::class, 'store'])->name('users.store');
        Route::get('/users/{user}', [\App\Http\Controllers\UserController::class, 'show'])->name('users.show');
        Route::put('/users/{user}', [\App\Http\Controllers\UserController::class, 'update'])->name('users.update');
        Route::delete('/users/{user}', [\App\Http\Controllers\UserController::class, 'destroy'])->name('users.destroy');
    });
    
    // Event management routes (Client and Super Admin)
    Route::middleware('role:client,super_admin')->group(function () {
        Route::get('/events', [EventController::class, 'index'])->name('events');
        Route::get('/events/create', function () {
            $user = Auth::user();
            return Inertia::render('Events', [
                'auth' => [
                    'user' => $user
                ],
                'url' => [
                    'path' => 'events/create'
                ],
                'events' => collect([]),
                'clients' => $user->isSuperAdmin() ? \App\Models\User::where('role', 'client')->get() : [],
                'showCreateForm' => true
            ]);
        })->name('events.create');
        Route::post('/events', [EventController::class, 'store'])->name('events.store');
        Route::get('/events/{event}', [EventController::class, 'show'])->name('events.show');
        Route::put('/events/{event}', [EventController::class, 'update'])->name('events.update');
        Route::delete('/events/{event}', [EventController::class, 'destroy'])->name('events.destroy');
        
        // Ruta para cambio de estado de eventos
        Route::patch('/events/{event}/status', [EventController::class, 'updateStatus'])->name('events.update-status');
        
        // Ruta para invitaciones de eventos
        Route::get('/events/{event}/invitations', [InvitationController::class, 'index'])->name('events.invitations');
        
        // Ruta para detalle de invitación específica
        Route::get('/events/{event}/invitations/{invitation}', function (Event $event, Invitation $invitation) {
            $invitation->load(['guests', 'event', 'ticket', 'individualQrs']);
            return Inertia::render('InvitationDetail', [
                'invitation' => $invitation,
                'event' => $event,
            ]);
        })->name('invitations.show');
        
        // Rutas para gestión de códigos QR
        Route::middleware('role:client,super_admin')->prefix('qr-codes')->name('qr-codes.')->group(function () {
            Route::get('/', [\App\Http\Controllers\QrCodeController::class, 'index'])->name('index');
            Route::post('/generate', [\App\Http\Controllers\QrCodeController::class, 'generate'])->name('generate');
            Route::post('/import', [\App\Http\Controllers\QrCodeController::class, 'importCsv'])->name('import');
            Route::post('/{qrCode}/assign', [\App\Http\Controllers\QrCodeController::class, 'assign'])->name('assign');
            Route::post('/{qrCode}/release', [\App\Http\Controllers\QrCodeController::class, 'release'])->name('release');
            Route::post('/{qrCode}/mark-used', [\App\Http\Controllers\QrCodeController::class, 'markAsUsed'])->name('mark-used');
            Route::get('/{qrCode}/download', [\App\Http\Controllers\QrCodeController::class, 'download'])->name('download');
            Route::get('/statistics/{event}', [\App\Http\Controllers\QrCodeController::class, 'statistics'])->name('statistics');
            Route::delete('/{qrCode}', [\App\Http\Controllers\QrCodeController::class, 'destroy'])->name('destroy');
        });

        Route::get('/events/{event}/invitations/{invitation}/edit', function (Event $event, Invitation $invitation) {
            // Verificar si la invitación es editable
            if (!$invitation->is_editable || $invitation->status === 'confirmada') {
                return redirect()->route('invitations.show', [$event, $invitation])
                    ->with('error', 'Esta invitación ya no puede ser editada');
            }
            
            $invitation->load(['guests', 'event', 'individualQrs']);
            return Inertia::render('InvitationEdit', [
                'invitation' => $invitation,
                'event' => $event,
            ]);
        })->name('invitations.edit');

        Route::put('/events/{event}/invitations/{invitation}', [App\Http\Controllers\InvitationEditController::class, 'update'])->name('invitations.update');
        
        
        // Rutas para aprobar/declinar invitaciones
        Route::patch('/events/{event}/invitations/{invitation}/approve', [App\Http\Controllers\InvitationController::class, 'approve'])->name('invitations.approve');
        Route::patch('/events/{event}/invitations/{invitation}/decline', [App\Http\Controllers\InvitationController::class, 'decline'])->name('invitations.decline');
        
        // Rutas para aprobar/declinar QRs individuales
        Route::patch('/events/{event}/invitations/{invitation}/qrs/{qr}/approve', [App\Http\Controllers\IndividualGuestQrController::class, 'approve'])->name('individual-qrs.approve');
        Route::patch('/events/{event}/invitations/{invitation}/qrs/{qr}/decline', [App\Http\Controllers\IndividualGuestQrController::class, 'decline'])->name('individual-qrs.decline');
        
        // Rutas para gestión de recintos (venues)
        Route::get('/venues', [App\Http\Controllers\VenueController::class, 'index'])->name('venues.index');
        Route::post('/venues', [App\Http\Controllers\VenueController::class, 'store'])->name('venues.store');
        Route::get('/venues/{venue}', [App\Http\Controllers\VenueController::class, 'show'])->name('venues.show');
        Route::put('/venues/{venue}', [App\Http\Controllers\VenueController::class, 'update'])->name('venues.update');
        Route::delete('/venues/{venue}', [App\Http\Controllers\VenueController::class, 'destroy'])->name('venues.destroy');
        Route::get('/venues/{venue}/export', [App\Http\Controllers\VenueController::class, 'export'])->name('venues.export');
        
        // Rutas para gestión de zonas
        Route::get('/venues/{venue}/zones', [App\Http\Controllers\ZoneController::class, 'index'])->name('zones.index');
        Route::post('/venues/{venue}/zones', [App\Http\Controllers\ZoneController::class, 'store'])->name('zones.store');
        Route::get('/zones/{zone}', [App\Http\Controllers\ZoneController::class, 'show'])->name('zones.show');
        Route::put('/zones/{zone}', [App\Http\Controllers\ZoneController::class, 'update'])->name('zones.update');
        Route::delete('/zones/{zone}', [App\Http\Controllers\ZoneController::class, 'destroy'])->name('zones.destroy');
        Route::post('/zones/{zone}/generate-seats', [App\Http\Controllers\ZoneController::class, 'generateSeats'])->name('zones.generate-seats');
        
        // Rutas para gestión de butacas
        Route::get('/zones/{zone}/seats', [App\Http\Controllers\SeatController::class, 'index'])->name('seats.index');
        Route::post('/zones/{zone}/seats', [App\Http\Controllers\SeatController::class, 'store'])->name('seats.store');
        Route::get('/seats/{seat}', [App\Http\Controllers\SeatController::class, 'show'])->name('seats.show');
        Route::put('/seats/{seat}', [App\Http\Controllers\SeatController::class, 'update'])->name('seats.update');
        Route::delete('/seats/{seat}', [App\Http\Controllers\SeatController::class, 'destroy'])->name('seats.destroy');
        Route::patch('/seats/{seat}/toggle-reservation', [App\Http\Controllers\SeatController::class, 'toggleReservation'])->name('seats.toggle-reservation');
        Route::get('/zones/{zone}/seat-map', [App\Http\Controllers\SeatController::class, 'seatMap'])->name('zones.seat-map');
        
        // Rutas para tipos de entrada
        Route::get('/ticket-types', [App\Http\Controllers\TicketTypeController::class, 'index'])->name('ticket-types.index');
        Route::get('/ticket-types/create', [App\Http\Controllers\TicketTypeController::class, 'create'])->name('ticket-types.create');
        Route::post('/ticket-types', [App\Http\Controllers\TicketTypeController::class, 'store'])->name('ticket-types.store');
        Route::get('/ticket-types/{ticketType}', [App\Http\Controllers\TicketTypeController::class, 'show'])->name('ticket-types.show');
        Route::get('/ticket-types/{ticketType}/edit', [App\Http\Controllers\TicketTypeController::class, 'edit'])->name('ticket-types.edit');
        Route::put('/ticket-types/{ticketType}', [App\Http\Controllers\TicketTypeController::class, 'update'])->name('ticket-types.update');
        Route::delete('/ticket-types/{ticketType}', [App\Http\Controllers\TicketTypeController::class, 'destroy'])->name('ticket-types.destroy');
        Route::patch('/ticket-types/{ticketType}/toggle-status', [App\Http\Controllers\TicketTypeController::class, 'toggleStatus'])->name('ticket-types.toggle-status');
        
        // API para obtener tipos de entrada disponibles
        Route::get('/api/events/{event}/ticket-types', [App\Http\Controllers\TicketTypeController::class, 'getAvailableTicketTypes']);
        
        // Rutas para asignación de butacas
        Route::get('/api/ticket-types/{ticketType}/available-seats', [App\Http\Controllers\SeatAssignmentController::class, 'getAvailableSeats']);
        Route::post('/api/invitations/{invitation}/assign-seat', [App\Http\Controllers\SeatAssignmentController::class, 'assignSeat']);
        Route::delete('/api/invitations/{invitation}/release-seat', [App\Http\Controllers\SeatAssignmentController::class, 'releaseSeat']);
        Route::post('/api/invitations/{invitation}/auto-assign-seats', [App\Http\Controllers\SeatAssignmentController::class, 'autoAssignSeats']);
        Route::get('/api/ticket-types/{ticketType}/consecutive-seats', [App\Http\Controllers\SeatAssignmentController::class, 'findConsecutiveSeats']);
    });
});

// Rutas públicas para aceptar/rechazar invitaciones
Route::get('/invitations/{qrCode}/accept', [App\Http\Controllers\InvitationResponseController::class, 'accept'])->name('invitations.accept');
Route::get('/invitations/{qrCode}/reject', [App\Http\Controllers\InvitationResponseController::class, 'reject'])->name('invitations.reject');

// Rutas públicas para aceptar/rechazar invitaciones individuales
Route::get('/guests/{qrCode}/accept', [App\Http\Controllers\GuestController::class, 'accept'])->name('guests.accept');
Route::get('/guests/{qrCode}/reject', [App\Http\Controllers\GuestController::class, 'reject'])->name('guests.reject');

require __DIR__ . '/auth.php';
