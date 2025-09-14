<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class EventController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $user = Auth::user();

        // Si es cliente, solo mostrar sus eventos
        if ($user->isClient()) {
            $query = Event::where('client_id', $user->id)
                ->with(['client', 'invitations', 'venue', 'sessions']);
        } else {
            $query = Event::with(['client', 'invitations', 'venue', 'sessions']);
        }

        // Filtros opcionales - solo aplicar si tienen valor
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        // Obtener cantidad de registros por página desde request
        $perPage = (int) $request->get('per_page', 15);
        
        // Validar que sea un valor permitido
        if (!in_array($perPage, [10, 15, 25])) {
            $perPage = 15; // valor por defecto si no es válido
        }
        
        \Log::info('EventController@index - User role and filtering:', [
            'user_id' => $user->id,
            'user_role' => $user->role,
            'is_client' => $user->isClient(),
            'per_page' => $perPage
        ]);
        
        $events = $query->with(['sessions', 'venue', 'client'])
                       ->orderBy('created_at', 'desc')
                       ->paginate($perPage);

        // Obtener venues disponibles para el usuario
        $venues = [];
        if ($user->isClient()) {
            $venues = \App\Models\Venue::where('user_id', $user->id)->active()->get();
        } elseif ($user->isSuperAdmin()) {
            $venues = \App\Models\Venue::active()->with('user')->get();
        }

        \Log::info('EventController@index - Venues data:', [
            'user_role' => $user->role,
            'user_id' => $user->id,
            'venues_count' => $venues->count(),
            'venues' => $venues->toArray()
        ]);

        return inertia('Events', [
            'events' => $events,
            'clients' => $user->isSuperAdmin() ? \App\Models\User::where('role', 'client')->get() : [],
            'venues' => $venues
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        \Log::info('EventController@store - Request data:', $request->all());
        
        $user = Auth::user();
        
        $request->validate([
            'name' => 'required|string|max:255',
            'venue_id' => 'required|exists:venues,id',
            'description' => 'nullable|string',
            'sessions' => 'required|array|min:1',
            'sessions.*.session_date' => 'required|date',
            'sessions.*.start_time' => 'required|date_format:H:i',
            'sessions.*.end_time' => 'required|date_format:H:i|after:sessions.*.start_time',
            'client_id' => [
                'nullable',
                'exists:users,id',
                Rule::requiredIf($user->isSuperAdmin())
            ]
        ]);

        $data = $request->all();
        
        // Si es cliente, asignar automáticamente su ID
        if ($user->isClient()) {
            $data['client_id'] = $user->id;
        }
        
        // Si es super admin y no se proporcionó client_id, es requerido
        if ($user->isSuperAdmin() && empty($data['client_id'])) {
            return redirect()->back()->withInput()->withErrors(['client_id' => 'El campo cliente es requerido.']);
        }

        // Estado por defecto
        $data['status'] = $data['status'] ?? Event::STATUS_DRAFT;

        \Log::info('EventController@store - Data to create:', $data);

        try {
            $event = Event::create($data);
            
            // Crear las sesiones del evento
            foreach ($request->sessions as $sessionData) {
                $event->sessions()->create([
                    'session_date' => $sessionData['session_date'],
                    'start_time' => $sessionData['start_time'],
                    'end_time' => $sessionData['end_time'],
                ]);
            }
            
            $event->load(['client', 'invitations', 'sessions']);
            
            \Log::info('EventController@store - Event created successfully:', ['event_id' => $event->id]);
            
            return redirect()->route('events')->with('success', 'Evento creado exitosamente');
        } catch (\Exception $e) {
            \Log::error('EventController@store - Error creating event:', ['error' => $e->getMessage()]);
            return redirect()->back()->withInput()->with('error', 'Error al crear el evento: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Event $event)
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->route('events')->with('error', 'No autorizado');
        }

        $event->load(['client', 'invitations.guests', 'tickets', 'sessions', 'venue.zones']);

        return inertia('EventDetails', [
            'event' => $event
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Event $event): RedirectResponse
    {
        \Log::info('EventController@update - Request data:', $request->all());
        \Log::info('EventController@update - Event before update:', $event->toArray());
        
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->route('events')->with('error', 'No autorizado');
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'venue_id' => 'sometimes|required|exists:venues,id',
            'description' => 'nullable|string',
            'sessions' => 'sometimes|required|array|min:1',
            'sessions.*.session_date' => 'required|date',
            'sessions.*.start_time' => 'required|date_format:H:i',
            'sessions.*.end_time' => 'required|date_format:H:i|after:sessions.*.start_time',
            'status' => ['sometimes', 'required', 'string', Rule::in(Event::VALID_STATUSES)],
        ]);

        try {
            $updateData = $request->only([
                'name', 'venue_id', 'description'
            ]);
            
            \Log::info('EventController@update - Data to update:', $updateData);
            
            $event->update($updateData);
            
            // Actualizar sesiones si se proporcionan
            if ($request->has('sessions')) {
                // Eliminar sesiones existentes
                $event->sessions()->delete();
                
                // Crear nuevas sesiones
                foreach ($request->sessions as $sessionData) {
                    $event->sessions()->create([
                        'session_date' => $sessionData['session_date'],
                        'start_time' => $sessionData['start_time'],
                        'end_time' => $sessionData['end_time'],
                    ]);
                }
            }
            
            $event->refresh();
            
            \Log::info('EventController@update - Event after update:', $event->toArray());
            
            $event->load(['client', 'invitations', 'sessions']);

            return redirect()->route('events')->with('success', 'Evento actualizado exitosamente');
        } catch (\Exception $e) {
            \Log::error('EventController@update - Error updating event:', [
                'error' => $e->getMessage(),
                'event_id' => $event->id,
                'request_data' => $request->all()
            ]);
            return redirect()->back()->withInput()->with('error', 'Error al actualizar el evento: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Event $event): RedirectResponse
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->route('events')->with('error', 'No autorizado');
        }

        // Solo permitir eliminar eventos en borrador
        if ($event->status !== Event::STATUS_DRAFT) {
            return redirect()->route('events')->with('error', 'Solo se pueden eliminar eventos en borrador');
        }

        $event->delete();

        return redirect()->route('events')->with('success', 'Evento eliminado exitosamente');
    }

    /**
     * Actualizar estado del evento
     */
    public function updateStatus(Request $request, Event $event): RedirectResponse
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->route('events')->with('error', 'No autorizado');
        }

        $request->validate([
            'status' => ['required', 'string', Rule::in(Event::VALID_STATUSES)]
        ]);

        $newStatus = $request->status;
        $currentStatus = $event->status;

        // Validar transiciones de estado
        $validTransitions = [
            Event::STATUS_DRAFT => [Event::STATUS_PUBLISHED, Event::STATUS_CANCELLED],
            Event::STATUS_PUBLISHED => [Event::STATUS_FINISHED, Event::STATUS_CANCELLED],
            Event::STATUS_FINISHED => [],
            Event::STATUS_CANCELLED => []
        ];

        if (!in_array($newStatus, $validTransitions[$currentStatus] ?? [])) {
            return redirect()->route('events')->with('error', 'Transición de estado no válida');
        }

        $event->update(['status' => $newStatus]);

        $messages = [
            Event::STATUS_PUBLISHED => 'Evento publicado exitosamente',
            Event::STATUS_FINISHED => 'Evento finalizado exitosamente',
            Event::STATUS_CANCELLED => 'Evento cancelado exitosamente'
        ];

        return redirect()->route('events')->with('success', $messages[$newStatus] ?? 'Estado actualizado');
    }

    /**
     * Obtener estadísticas avanzadas del evento
     */
    public function statistics(Event $event): JsonResponse
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        // Estadísticas básicas de invitaciones
        $invitationStats = [
            'total_invitations' => $event->invitations()->count(),
            'confirmed_invitations' => $event->invitations()->where('status', 'confirmada')->count(),
            'pending_invitations' => $event->invitations()->where('status', 'pendiente')->count(),
            'rejected_invitations' => $event->invitations()->where('status', 'rechazada')->count(),
            'cancelled_invitations' => $event->invitations()->where('status', 'cancelada')->count(),
        ];

        // Estadísticas de invitados
        $guestStats = [
            'total_guests' => \App\Models\Guest::whereHas('invitation', function($q) use ($event) {
                $q->where('event_id', $event->id);
            })->count(),
            'confirmed_guests' => \App\Models\Guest::whereHas('invitation', function($q) use ($event) {
                $q->where('event_id', $event->id);
            })->where('status', 'confirmed')->count(),
            'pending_guests' => \App\Models\Guest::whereHas('invitation', function($q) use ($event) {
                $q->where('event_id', $event->id);
            })->where('status', 'pending')->count(),
            'rejected_guests' => \App\Models\Guest::whereHas('invitation', function($q) use ($event) {
                $q->where('event_id', $event->id);
            })->where('status', 'rejected')->count(),
        ];

        // Estadísticas de tickets/QR codes
        $qrStats = [
            'total_qr_codes' => $event->qrCodes()->count(),
            'available_qr_codes' => $event->qrCodes()->where('status', 'available')->count(),
            'assigned_qr_codes' => $event->qrCodes()->where('status', 'assigned')->count(),
            'used_qr_codes' => $event->qrCodes()->where('status', 'used')->count(),
            'total_downloads' => $event->qrCodes()->sum('download_count'),
            'qr_by_type' => [
                'generic' => $event->qrCodes()->where('type', 0)->count(),
                'all_access' => $event->qrCodes()->where('type', 1)->count(),
                'gala_foyer' => $event->qrCodes()->where('type', 2)->count(),
                'gala' => $event->qrCodes()->where('type', 3)->count(),
            ],
            'qr_usage_by_type' => [
                'generic_used' => $event->qrCodes()->where('type', 0)->where('status', 'used')->count(),
                'all_access_used' => $event->qrCodes()->where('type', 1)->where('status', 'used')->count(),
                'gala_foyer_used' => $event->qrCodes()->where('type', 2)->where('status', 'used')->count(),
                'gala_used' => $event->qrCodes()->where('type', 3)->where('status', 'used')->count(),
            ]
        ];

        // Estadísticas de asistencia por zonas (si aplica)
        $zoneStats = [];
        $zones = $event->qrCodes()->whereNotNull('zone')->distinct('zone')->pluck('zone');
        foreach ($zones as $zone) {
            $zoneStats[$zone] = [
                'total' => $event->qrCodes()->where('zone', $zone)->count(),
                'assigned' => $event->qrCodes()->where('zone', $zone)->where('status', 'assigned')->count(),
                'used' => $event->qrCodes()->where('zone', $zone)->where('status', 'used')->count(),
            ];
        }

        // Estadísticas temporales (últimos 7 días)
        $temporalStats = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i)->format('Y-m-d');
            $temporalStats[$date] = [
                'invitations_created' => $event->invitations()->whereDate('created_at', $date)->count(),
                'guests_confirmed' => \App\Models\Guest::whereHas('invitation', function($q) use ($event) {
                    $q->where('event_id', $event->id);
                })->whereDate('updated_at', $date)->where('status', 'confirmed')->count(),
                'qr_codes_used' => $event->qrCodes()->whereDate('used_at', $date)->count(),
                'downloads' => $event->qrCodes()->whereDate('last_download_at', $date)->sum('download_count'),
            ];
        }

        // Estadísticas de capacidad
        $capacityStats = [
            'event_capacity' => $event->capacity,
            'capacity_used_percentage' => $event->capacity ? 
                round(($guestStats['confirmed_guests'] / $event->capacity) * 100, 2) : 0,
            'remaining_capacity' => $event->capacity ? 
                max(0, $event->capacity - $guestStats['confirmed_guests']) : null,
        ];

        $stats = [
            'invitations' => $invitationStats,
            'guests' => $guestStats,
            'qr_codes' => $qrStats,
            'zones' => $zoneStats,
            'temporal' => $temporalStats,
            'capacity' => $capacityStats,
            'summary' => [
                'total_tickets' => $event->tickets()->count(), // Tickets tradicionales
                'conversion_rate' => $invitationStats['total_invitations'] > 0 ? 
                    round(($invitationStats['confirmed_invitations'] / $invitationStats['total_invitations']) * 100, 2) : 0,
                'attendance_rate' => $qrStats['assigned_qr_codes'] > 0 ? 
                    round(($qrStats['used_qr_codes'] / $qrStats['assigned_qr_codes']) * 100, 2) : 0,
            ]
        ];

        return response()->json($stats);
    }
}
