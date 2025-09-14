<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Invitation;
use App\Models\Guest;
use App\Models\QrCode;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;

class EventDetailController extends Controller
{
    public function show(Event $event)
    {
        $user = Auth::user();
        
        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            abort(403, 'No tienes permisos para ver este evento.');
        }
        
        // Estadísticas de invitaciones
        $invitationStats = [
            'total' => $event->invitations()->count(),
            'confirmed' => $event->invitations()->where('status', 'confirmada')->count(),
            'pending' => $event->invitations()->where('status', 'pendiente')->count(),
            'rejected' => $event->invitations()->where('status', 'rechazada')->count(),
            'cancelled' => $event->invitations()->where('status', 'cancelada')->count(),
        ];
        
        // Estadísticas de invitados
        $guestStats = [
            'total' => Guest::whereHas('invitation', function($q) use ($event) {
                $q->where('event_id', $event->id);
            })->count(),
            'confirmed' => Guest::whereHas('invitation', function($q) use ($event) {
                $q->where('event_id', $event->id);
            })->where('status', 'confirmed')->count(),
            'pending' => Guest::whereHas('invitation', function($q) use ($event) {
                $q->where('event_id', $event->id);
            })->where('status', 'pending')->count(),
            'rejected' => Guest::whereHas('invitation', function($q) use ($event) {
                $q->where('event_id', $event->id);
            })->where('status', 'rejected')->count(),
        ];
        
        // Estadísticas de códigos QR
        $qrStats = [
            'total' => $event->qrCodes()->count(),
            'available' => $event->qrCodes()->where('status', 'available')->count(),
            'assigned' => $event->qrCodes()->where('status', 'assigned')->count(),
            'used' => $event->qrCodes()->where('status', 'used')->count(),
        ];
        
        // Calcular utilización de capacidad
        $capacityUtilization = $event->capacity > 0 ? 
            round(($guestStats['confirmed'] / $event->capacity) * 100, 1) : 0;
        
        // Calcular tasa de confirmación
        $confirmationRate = $invitationStats['total'] > 0 ? 
            round(($invitationStats['confirmed'] / $invitationStats['total']) * 100, 1) : 0;
        
        // Actividad reciente (últimas 10 actividades)
        $recentActivity = collect();
        
        // Invitaciones recientes
        $recentInvitations = $event->invitations()
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function($invitation) {
                return [
                    'id' => 'inv_' . $invitation->id,
                    'type' => 'invitation',
                    'description' => "Nueva invitación creada para {$invitation->email}",
                    'created_at' => $invitation->created_at,
                ];
            });
        
        // Confirmaciones recientes
        $recentConfirmations = $event->invitations()
            ->where('status', 'confirmada')
            ->whereNotNull('confirmed_at')
            ->orderBy('confirmed_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function($invitation) {
                return [
                    'id' => 'conf_' . $invitation->id,
                    'type' => 'confirmation',
                    'description' => "Invitación confirmada por {$invitation->email}",
                    'created_at' => $invitation->confirmed_at,
                ];
            });
        
        // QR codes usados recientemente
        $recentQrUsage = $event->qrCodes()
            ->where('status', 'used')
            ->whereNotNull('used_at')
            ->orderBy('used_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function($qr) {
                return [
                    'id' => 'qr_' . $qr->id,
                    'type' => 'qr_usage',
                    'description' => "Código QR {$qr->code} utilizado",
                    'created_at' => $qr->used_at,
                ];
            });
        
        // Combinar y ordenar actividades
        $recentActivity = $recentInvitations
            ->concat($recentConfirmations)
            ->concat($recentQrUsage)
            ->sortByDesc('created_at')
            ->take(10)
            ->values();
        
        return Inertia::render('EventDetail', [
            'event' => $event->load('client'),
            'invitation_stats' => $invitationStats,
            'guest_stats' => $guestStats,
            'qr_stats' => $qrStats,
            'recent_activity' => $recentActivity,
            'capacity_utilization' => $capacityUtilization,
            'confirmation_rate' => $confirmationRate,
        ]);
    }
}
