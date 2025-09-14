<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Invitation;
use App\Models\TicketType;
use App\Models\Seat;
use App\Services\SeatAssignmentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SeatAssignmentController extends Controller
{
    protected $seatAssignmentService;

    public function __construct(SeatAssignmentService $seatAssignmentService)
    {
        $this->seatAssignmentService = $seatAssignmentService;
    }

    /**
     * Obtener butacas disponibles para un tipo de entrada
     */
    public function getAvailableSeats(TicketType $ticketType)
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->role === 'client' && $ticketType->event->client_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'No autorizado'], 403);
        }

        $availableSeats = $this->seatAssignmentService->getAvailableSeatsForTicketType($ticketType);
        
        // Agrupar por zonas
        $zones = $availableSeats->groupBy('zone.id')->map(function ($seats, $zoneId) {
            $zone = $seats->first()->zone;
            return [
                'id' => $zone->id,
                'name' => $zone->name,
                'color' => $zone->color,
                'seats' => $seats->values()
            ];
        })->values();

        return response()->json([
            'success' => true,
            'zones' => $zones
        ]);
    }

    /**
     * Asignar butaca específica a una invitación
     */
    public function assignSeat(Request $request, Invitation $invitation)
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->role === 'client' && $invitation->event->client_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'No autorizado'], 403);
        }

        $request->validate([
            'seat_id' => 'required|exists:seats,id'
        ]);

        $seat = Seat::findOrFail($request->seat_id);
        
        $success = $this->seatAssignmentService->assignSpecificSeat($invitation, $seat);

        if ($success) {
            return response()->json([
                'success' => true,
                'message' => 'Butaca asignada exitosamente',
                'seat' => $seat->load('zone')
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'No se pudo asignar la butaca. Puede estar ocupada o no permitida para este tipo de entrada.'
        ], 400);
    }

    /**
     * Liberar butaca de una invitación
     */
    public function releaseSeat(Invitation $invitation)
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->role === 'client' && $invitation->event->client_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'No autorizado'], 403);
        }

        $success = $this->seatAssignmentService->releaseSeatsFromInvitation($invitation);

        if ($success) {
            return response()->json([
                'success' => true,
                'message' => 'Butacas liberadas exitosamente'
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Error al liberar las butacas'
        ], 400);
    }

    /**
     * Asignar butacas automáticamente
     */
    public function autoAssignSeats(Invitation $invitation)
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->role === 'client' && $invitation->event->client_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'No autorizado'], 403);
        }

        $success = $this->seatAssignmentService->assignSeatsToInvitation($invitation);

        if ($success) {
            return response()->json([
                'success' => true,
                'message' => 'Butacas asignadas automáticamente'
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'No se pudieron asignar butacas automáticamente. Verifique la disponibilidad.'
        ], 400);
    }

    /**
     * Buscar butacas consecutivas
     */
    public function findConsecutiveSeats(Request $request, TicketType $ticketType)
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->role === 'client' && $ticketType->event->client_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'No autorizado'], 403);
        }

        $request->validate([
            'count' => 'required|integer|min:1|max:10'
        ]);

        $event = $ticketType->event;
        $allowedZones = collect();
        
        if ($event->venue) {
            $zones = $event->venue->zones()->active();
            
            if ($ticketType->zone_restrictions && count($ticketType->zone_restrictions) > 0) {
                $zones = $zones->whereIn('name', $ticketType->zone_restrictions);
            }
            
            $allowedZones = $zones->get();
        }

        $consecutiveSeats = $this->seatAssignmentService->findConsecutiveSeats($allowedZones, $request->count);

        return response()->json([
            'success' => true,
            'seats' => $consecutiveSeats,
            'found' => $consecutiveSeats->count() >= $request->count
        ]);
    }
}
