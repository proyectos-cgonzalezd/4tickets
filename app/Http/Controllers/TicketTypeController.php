<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\TicketType;
use App\Models\Zone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class TicketTypeController extends Controller
{
    /**
     * Display a listing of ticket types for an event.
     */
    public function index(Event $event)
    {
        $this->authorize('view', $event);

        $ticketTypes = $event->ticketTypes()
            ->with(['invitations'])
            ->get()
            ->map(function ($type) {
                $type->available_quantity = $type->getAvailableQuantity();
                $type->occupancy_percentage = $type->getOccupancyPercentage();
                $type->is_sold_out = $type->isSoldOut();
                return $type;
            });

        // Obtener zonas del recinto del evento
        $zones = [];
        if ($event->venue) {
            $zones = $event->venue->zones()->active()->get();
        }

        return Inertia::render('TicketTypes', [
            'auth' => [
                'user' => [
                    'id' => Auth::user()->id,
                    'name' => Auth::user()->name,
                    'email' => Auth::user()->email,
                    'role' => Auth::user()->role,
                    'company_name' => Auth::user()->company_name,
                    'is_active' => Auth::user()->is_active,
                ]
            ],
            'event' => $event->load('venue'),
            'ticketTypes' => $ticketTypes,
            'zones' => $zones
        ]);
    }

    /**
     * Store a newly created ticket type.
     */
    public function store(Request $request, Event $event)
    {
        $this->authorize('update', $event);

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'max_quantity' => 'nullable|integer|min:1',
            'zone_restrictions' => 'nullable|array',
            'zone_restrictions.*' => 'integer|exists:zones,id',
            'is_active' => 'boolean'
        ]);

        $validated['event_id'] = $event->id;
        $validated['current_quantity'] = 0;

        $ticketType = TicketType::create($validated);

        return redirect()->route('ticket-types.index', $event->id)
            ->with('success', 'Tipo de entrada creado exitosamente.');
    }

    /**
     * Display the specified ticket type.
     */
    public function show(TicketType $ticketType)
    {
        $event = $ticketType->event;
        $this->authorize('view', $event);

        $ticketType->load(['event.venue', 'invitations.seat.zone']);
        
        // Estadísticas detalladas
        $stats = [
            'total_invitations' => $ticketType->invitations->count(),
            'confirmed_invitations' => $ticketType->invitations->where('status', 'confirmed')->count(),
            'pending_invitations' => $ticketType->invitations->where('status', 'pending')->count(),
            'checked_in' => $ticketType->invitations->where('check_in_status', 'checked_in')->count(),
            'available_quantity' => $ticketType->getAvailableQuantity(),
            'occupancy_percentage' => $ticketType->getOccupancyPercentage(),
        ];

        return Inertia::render('TicketTypeDetail', [
            'auth' => [
                'user' => [
                    'id' => Auth::user()->id,
                    'name' => Auth::user()->name,
                    'email' => Auth::user()->email,
                    'role' => Auth::user()->role,
                    'company_name' => Auth::user()->company_name,
                    'is_active' => Auth::user()->is_active,
                ]
            ],
            'ticketType' => $ticketType,
            'event' => $event,
            'stats' => $stats
        ]);
    }

    /**
     * Update the specified ticket type.
     */
    public function update(Request $request, TicketType $ticketType)
    {
        $event = $ticketType->event;
        $this->authorize('update', $event);

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'max_quantity' => 'nullable|integer|min:' . $ticketType->current_quantity,
            'zone_restrictions' => 'nullable|array',
            'zone_restrictions.*' => 'integer|exists:zones,id',
            'is_active' => 'boolean'
        ]);

        $ticketType->update($validated);

        return redirect()->route('ticket-types.index', $event->id)
            ->with('success', 'Tipo de entrada actualizado exitosamente.');
    }

    /**
     * Remove the specified ticket type.
     */
    public function destroy(TicketType $ticketType)
    {
        $event = $ticketType->event;
        $this->authorize('delete', $event);

        // Verificar si tiene invitaciones asociadas
        if ($ticketType->invitations()->count() > 0) {
            return redirect()->route('ticket-types.index', $event->id)
                ->with('error', 'No se puede eliminar el tipo de entrada porque tiene invitaciones asociadas.');
        }

        $ticketType->delete();

        return redirect()->route('ticket-types.index', $event->id)
            ->with('success', 'Tipo de entrada eliminado exitosamente.');
    }

    /**
     * Toggle active status of ticket type.
     */
    public function toggleStatus(TicketType $ticketType)
    {
        $event = $ticketType->event;
        $this->authorize('update', $event);

        $ticketType->update([
            'is_active' => !$ticketType->is_active
        ]);

        $status = $ticketType->is_active ? 'activado' : 'desactivado';

        return redirect()->route('ticket-types.index', $event->id)
            ->with('success', "Tipo de entrada {$status} exitosamente.");
    }

    /**
     * Get available ticket types for an event (API endpoint).
     */
    public function available(Event $event)
    {
        $this->authorize('view', $event);

        $ticketTypes = $event->ticketTypes()
            ->active()
            ->get()
            ->filter(function ($type) {
                return $type->hasAvailability();
            })
            ->map(function ($type) {
                return [
                    'id' => $type->id,
                    'name' => $type->name,
                    'description' => $type->description,
                    'price' => $type->price,
                    'available_quantity' => $type->getAvailableQuantity(),
                    'zone_restrictions' => $type->zone_restrictions,
                ];
            });

        return response()->json([
            'ticket_types' => $ticketTypes
        ]);
    }
}
