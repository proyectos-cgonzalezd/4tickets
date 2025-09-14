<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\EventController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\TicketController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public routes
Route::post('/login', function(Request $request) {
    // TODO: Implementar autenticación
    return response()->json(['message' => 'Login endpoint - TODO']);
});

// Public invitation confirmation
Route::post('/invitations/{qrCode}/confirm', [InvitationController::class, 'confirm'])->name('invitations.confirm');

// Public ticket download
Route::get('/tickets/{ticketCode}/download', [TicketController::class, 'download'])->name('tickets.download');

// Public ticket validation
Route::post('/tickets/validate', [TicketController::class, 'validateTicket'])->name('tickets.validate');
Route::post('/tickets/bulk-validate', [TicketController::class, 'bulkValidate'])->name('tickets.bulk-validate');

// Protected routes with auth:sanctum middleware
Route::middleware('auth:sanctum')->group(function () {
    
    // Super Admin only routes
    Route::middleware('role:super_admin')->group(function () {
        Route::apiResource('users', UserController::class)->names([
            'index' => 'api.users.index',
            'store' => 'api.users.store',
            'show' => 'api.users.show',
            'update' => 'api.users.update',
            'destroy' => 'api.users.destroy'
        ]);
        Route::post('/users/{user}/reset-password', [UserController::class, 'resetPassword'])->name('api.users.reset-password');
        Route::patch('/users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('api.users.toggle-status');
        Route::get('/users/{user}/statistics', [UserController::class, 'statistics'])->name('api.users.statistics');
    });

    // Client and Super Admin routes
    Route::middleware('role:client,super_admin')->group(function () {
        // Events
        Route::apiResource('events', EventController::class)->names([
            'index' => 'api.events.index',
            'store' => 'api.events.store',
            'show' => 'api.events.show',
            'update' => 'api.events.update',
            'destroy' => 'api.events.destroy'
        ]);
        Route::post('/events/{event}/publish', [EventController::class, 'publish'])->name('api.events.publish');
        Route::get('/events/{event}/statistics', [EventController::class, 'statistics'])->name('api.events.statistics');
        
        // Invitations
        Route::post('/events/{event}/invitations', [InvitationController::class, 'store']);
        Route::put('/events/{event}/invitations/{invitation}', [\App\Http\Controllers\InvitationEditController::class, 'update']);
        Route::get('/events/{event}/invitations/{invitation}/confirm', [InvitationController::class, 'confirm']);
        Route::post('/events/{event}/invitations/{invitation}/cancel', [InvitationController::class, 'cancel']);
        Route::post('/events/{event}/invitations/{invitation}/resend', [InvitationController::class, 'resendEmail'])->name('invitations.resend');
        Route::post('/invitations/{invitation}/send-email', [App\Http\Controllers\InvitationController::class, 'sendInvitationEmail'])->name('invitations.send-email');
        
        // Ruta para enviar email a invitado individual
        Route::post('/guests/{guest}/send-email', [App\Http\Controllers\GuestController::class, 'sendGuestEmail'])->name('guests.send-email');
        
        // Tickets
        Route::get('/tickets', [TicketController::class, 'index'])->name('tickets.index');
        Route::get('/tickets/{ticket}', [TicketController::class, 'show'])->name('tickets.show');
        Route::get('/tickets/statistics', [TicketController::class, 'statistics'])->name('tickets.statistics');
    });

    // Current user profile
    Route::get('/profile', function(Request $request) {
        return response()->json($request->user());
    })->name('profile.show');
    
    Route::put('/profile', function(Request $request) {
        // TODO: Implementar actualización de perfil
        return response()->json(['message' => 'Profile update - TODO']);
    })->name('api.profile.update');
});