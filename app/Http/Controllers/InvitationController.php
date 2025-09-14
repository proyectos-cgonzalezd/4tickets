<?php

namespace App\Http\Controllers;

use App\Models\Guest;
use App\Models\Event;
use App\Models\Invitation;
use App\Models\TicketType;
use App\Mail\InvitationEmail;
use App\Mail\IndividualGuestEmail;
use App\Services\SeatAssignmentService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Illuminate\Support\Str;

class InvitationController extends Controller
{
    /**
     * Display a listing of all invitations (without event filter).
     */
    public function indexAll(Request $request)
    {
        $user = Auth::user();
        $search = $request->query('search');
        $status = $request->query('status');
        $perPage = $request->query('per_page', 5);

        if ($user->isClient()) {
            $invitationsQuery = Invitation::with(['event', 'guests'])
                ->whereHas('event', function($query) use ($user) {
                    $query->where('client_id', $user->id);
                });
        } else {
            $invitationsQuery = Invitation::with(['event', 'guests']);
        }

        // Aplicar filtros de búsqueda (por nombres de invitados)
        if ($search) {
            $invitationsQuery->whereHas('guests', function($guestQuery) use ($search) {
                $guestQuery->where('name', 'like', "%{$search}%");
            });
        }

        // Aplicar filtro por estado si existe
        if ($status) {
            $invitationsQuery->where('status', $status);
        }

        $invitations = $invitationsQuery->orderBy('created_at', 'desc')->paginate($perPage);

        $events = $user->isClient() 
            ? Event::with(['venue.zones', 'sessions'])->where('client_id', $user->id)->get()
            : Event::with(['venue.zones', 'sessions'])->get();

        return Inertia::render('Invitations', [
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
                'path' => 'invitations'
            ],
            'invitations' => $invitations->toArray(),
            'events' => $events,
            'event' => null,
        ]);
    }

    /**
     * Display a listing of invitations for an event.
     */
    public function index(Request $request, Event $event)
    {
        $user = Auth::user();
        $eventId = $event->id;
        $search = $request->query('search');
        $status = $request->query('status');
        $perPage = $request->query('per_page', 5);

        if ($user->isClient()) {
            $invitationsQuery = Invitation::with(['event', 'guests'])
                ->whereHas('event', function($query) use ($user) {
                    $query->where('client_id', $user->id);
                });
        } else {
            $invitationsQuery = Invitation::with(['event', 'guests']);
        }
        
        // PRIMERO aplicar el filtro de evento
        $invitationsQuery->where('event_id', $eventId);

        // DESPUÉS aplicar filtros de búsqueda (solo por nombres de invitados)
        if ($search) {
            // Crear una subconsulta que respete el event_id ya aplicado
            $invitationsQuery->where(function($query) use ($search) {
                $query->whereHas('guests', function($guestQuery) use ($search) {
                    $guestQuery->where('name', 'like', "%{$search}%");
                });
            });
        }

        // Aplicar filtro por estado si existe
        if ($status) {
            $invitationsQuery->where('status', $status);
        }

        // Siempre usar paginación para mostrar controles
        $invitations = $invitationsQuery->orderBy('created_at', 'desc')->paginate($perPage);

        $events = $user->isClient() 
            ? Event::with(['venue.zones', 'sessions'])->where('client_id', $user->id)->get()
            : Event::with(['venue.zones', 'sessions'])->get();

        // Cargar el evento con toda la información del recinto
        $event->load(['venue.zones', 'sessions']);

        // Calcular estadísticas del evento
        $invitation_stats = [
            'total' => Invitation::where('event_id', $eventId)->count(),
            'confirmed' => \DB::table('guests')
                ->join('invitations', 'guests.invitation_id', '=', 'invitations.id')
                ->where('invitations.event_id', $eventId)
                ->where('guests.status', 'confirmada')
                ->distinct('invitations.id')
                ->count(),
            'pending' => \DB::table('guests')
                ->join('invitations', 'guests.invitation_id', '=', 'invitations.id')
                ->where('invitations.event_id', $eventId)
                ->where('guests.status', 'pendiente')
                ->distinct('invitations.id')
                ->count(),
            'cancelled' => \DB::table('guests')
                ->join('invitations', 'guests.invitation_id', '=', 'invitations.id')
                ->where('invitations.event_id', $eventId)
                ->where('guests.status', 'rechazada')
                ->distinct('invitations.id')
                ->count(),
        ];

        $guest_stats = [
            'total' => \DB::table('guests')
                ->join('invitations', 'guests.invitation_id', '=', 'invitations.id')
                ->where('invitations.event_id', $eventId)
                ->count(),
            'confirmed' => \DB::table('guests')
                ->join('invitations', 'guests.invitation_id', '=', 'invitations.id')
                ->where('invitations.event_id', $eventId)
                ->where('guests.status', 'confirmada')
                ->where('guests.is_umbrella_guest', true)
                ->count(),
            'pending' => \DB::table('guests')
                ->join('invitations', 'guests.invitation_id', '=', 'invitations.id')
                ->where('invitations.event_id', $eventId)
                ->where('guests.status', 'pendiente')
                ->where('guests.is_umbrella_guest', true)
                ->count(),
            'rejected' => \DB::table('guests')
                ->join('invitations', 'guests.invitation_id', '=', 'invitations.id')
                ->where('invitations.event_id', $eventId)
                ->where('guests.status', 'rechazada')
                ->where('guests.is_umbrella_guest', true)
                ->count(),
            'umbrella_guests' => \DB::table('guests')
                ->join('invitations', 'guests.invitation_id', '=', 'invitations.id')
                ->where('invitations.event_id', $eventId)
                ->where('guests.is_umbrella_guest', true)
                ->count(),
            'additional_guests' => \DB::table('guests')
                ->join('invitations', 'guests.invitation_id', '=', 'invitations.id')
                ->where('invitations.event_id', $eventId)
                ->where('guests.is_umbrella_guest', false)
                ->count(),
        ];

        $confirmation_rate = $invitation_stats['total'] > 0 
            ? ($invitation_stats['confirmed'] / $invitation_stats['total']) * 100 
            : 0;

        $capacity_utilization = $event->capacity > 0 
            ? ($guest_stats['confirmed'] / $event->capacity) * 100 
            : 0;

        return Inertia::render('Invitations', [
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
                'path' => 'invitations'
            ],
            'invitations' => $invitations->toArray(),
            'events' => $events,
            'event' => $event,
            'invitation_stats' => $invitation_stats,
            'guest_stats' => $guest_stats,
            'confirmation_rate' => $confirmation_rate,
            'capacity_utilization' => $capacity_utilization,
            'csv_import_errors' => session('csv_import_errors', []),
        ]);
    }

    /**
     * Store a newly created invitation.
     */
    public function store(Event $event, Request $request)
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        // Verificar que el evento esté publicado
        if ($event->status !== Event::STATUS_PUBLISHED) {
            return response()->json(['error' => 'Solo se pueden crear invitaciones para eventos publicados'], 422);
        }

        $request->validate([
            'guest_name' => 'required|string|max:255',
            'guest_email' => 'required|email|max:255',
            'guest_phone' => 'nullable|string|max:20',
            'guest_zone' => 'nullable|string|max:255',
            'guest_row' => 'nullable|string|max:10',
            'guest_seat' => 'nullable|string|max:10',
            'additional_guests' => 'nullable|array',
            'additional_guests.*.name' => 'required|string|max:255',
            'additional_guests.*.email' => 'required|email|max:255',
            'additional_guests.*.phone' => 'nullable|string|max:20',
            'additional_guests.*.zone' => 'nullable|string|max:255',
            'additional_guests.*.row_number' => 'nullable|string|max:10',
            'additional_guests.*.seat_number' => 'nullable|string|max:10',
        ]);

        try {
            // Crear la invitación
            $invitation = Invitation::create([
                'event_id' => $event->id,
                'qr_code' => $this->generateUniqueQRCode(),
                'status' => 'pendiente',
            ]);

            // Crear el invitado paraguas
            $umbrellaGuest = Guest::create([
                'invitation_id' => $invitation->id,
                'name' => $request->guest_name,
                'email' => $request->guest_email,
                'phone' => $request->guest_phone,
                'zone' => $request->guest_zone,
                'row_number' => $request->guest_row,
                'seat_number' => $request->guest_seat,
                'qr_code' => 'QR-GUEST-' . strtoupper(uniqid()),
                'is_umbrella_guest' => true,
                'status' => 'pendiente',
            ]);

            // Crear invitados adicionales como hijos del paraguas
            $hasAdditionalGuests = !empty($request->additional_guests);
            if ($hasAdditionalGuests) {
                foreach ($request->additional_guests as $guestData) {
                    Guest::create([
                        'invitation_id' => $invitation->id,
                        'parent_guest_id' => $umbrellaGuest->id,
                        'name' => $guestData['name'],
                        'email' => $guestData['email'],
                        'phone' => $guestData['phone'] ?? null,
                        'zone' => $guestData['zone'] ?? null,
                        'seat_number' => $guestData['seat_number'] ?? null,
                        'row_number' => $guestData['row_number'] ?? null,
                        'qr_code' => 'QR-GUEST-' . strtoupper(uniqid()),
                        'is_umbrella_guest' => false,
                        'status' => 'pendiente',
                    ]);
                }
            }

            $invitation->load(['guests', 'event']);

            return response()->json([
                'success' => true,
                'message' => 'Invitación creada exitosamente',
                'invitation' => $invitation
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Error al crear la invitación: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mostrar una invitación específica
     */
    public function show(Event $event, Invitation $invitation)
    {
        $user = Auth::user();

        // Verificar que la invitación pertenece al evento
        if ($invitation->event_id !== $event->id) {
            return redirect()->back()->with('error', 'Invitación no encontrada');
        }

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->back()->with('error', 'No autorizado');
        }

        $invitation->load(['guests', 'event', 'ticket', 'individualQrs']);

        return Inertia::render('InvitationDetail', [
            'auth' => [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'company_name' => $user->company_name,
                    'is_active' => $user->is_active,
                ]
            ],
            'invitation' => $invitation,
            'event' => $event
        ]);
    }

    /**
     * Aprobar una invitación
     */
    public function approve(Event $event, Invitation $invitation)
    {
        $user = Auth::user();
        
        // Verificar permisos
        if ($user->role !== 'super_admin' && $user->role !== 'client') {
            return redirect()->back()->with('error', 'No tienes permisos para aprobar invitaciones');
        }
        
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->back()->with('error', 'No tienes permisos para aprobar esta invitación');
        }
        
        // Verificar que la invitación pertenece al evento
        if ($invitation->event_id !== $event->id) {
            return redirect()->back()->with('error', 'Invitación no encontrada');
        }
        
        // Aprobar la invitación y todos sus invitados
        $invitation->update(['status' => 'confirmada']);
        
        // Aprobar todos los invitados de esta invitación
        $invitation->guests()->update(['status' => 'confirmada']);
        
        return redirect()->route('events.invitations', ['event' => $event->id])
            ->with('success', 'Invitación aprobada exitosamente');
    }
    
    /**
     * Declinar una invitación
     */
    public function decline(Event $event, Invitation $invitation)
    {
        $user = Auth::user();
        
        // Verificar permisos
        if ($user->role !== 'super_admin' && $user->role !== 'client') {
            return redirect()->back()->with('error', 'No tienes permisos para declinar invitaciones');
        }
        
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->back()->with('error', 'No tienes permisos para declinar esta invitación');
        }
        
        // Verificar que la invitación pertenece al evento
        if ($invitation->event_id !== $event->id) {
            return redirect()->back()->with('error', 'Invitación no encontrada');
        }
        
        // Declinar la invitación y todos sus invitados
        $invitation->update(['status' => 'rechazada']);
        
        // Declinar todos los invitados de esta invitación
        $invitation->guests()->update(['status' => 'rechazada']);
        
        return redirect()->route('events.invitations', ['event' => $event->id])
            ->with('success', 'Invitación declinada exitosamente');
    }

    /**
     * Confirmar una invitación
     */
    public function confirm(Request $request, string $qrCode): JsonResponse
    {
        $invitation = Invitation::where('qr_code', $qrCode)
                                ->with(['guests', 'event'])
                                ->first();

        if (!$invitation) {
            return response()->json(['message' => 'Invitación no encontrada'], 404);
        }

        $umbrellaGuest = $invitation->guests->where('is_umbrella_guest', true)->first();
        
        if (!$umbrellaGuest) {
            return response()->json(['message' => 'Invitado principal no encontrado'], 404);
        }

        if ($umbrellaGuest->status === Guest::STATUS_CONFIRMED) {
            return response()->json(['message' => 'La invitación ya está confirmada'], 422);
        }

        // Confirmar todos los invitados
        $invitation->guests()->update(['status' => Guest::STATUS_CONFIRMED]);
        
        // Actualizar fecha de confirmación
        $invitation->update([
            'confirmation_date' => now(),
            'is_editable' => false, // Deshabilitar edición después de confirmar
        ]);

        // Crear el ticket
        $ticket = Ticket::create([
            'invitation_id' => $invitation->id,
            'ticket_code' => $this->generateUniqueTicketCode(),
            'qr_code' => $invitation->qr_code,
            'status' => 'active',
        ]);

        $invitation->load(['guests', 'event', 'ticket']);

        return response()->json([
            'message' => 'Invitación confirmada exitosamente',
            'invitation' => $invitation,
            'download_url' => route('tickets.download', $ticket->ticket_code)
        ]);
    }

    /**
     * Cancelar una invitación
     */
    public function cancel(Event $event, Invitation $invitation)
    {
        $user = Auth::user();

        // Verificar que la invitación pertenece al evento
        if ($invitation->event_id !== $event->id) {
            return redirect()->back()->with('error', 'Invitación no encontrada');
        }

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->back()->with('error', 'No autorizado');
        }

        $umbrellaGuest = $invitation->guests->where('is_umbrella_guest', true)->first();
        
        if ($umbrellaGuest && $umbrellaGuest->status === Guest::STATUS_REJECTED) {
            return redirect()->back()->with('error', 'La invitación ya está cancelada');
        }

        // Cancelar todos los invitados
        $invitation->guests()->update(['status' => Guest::STATUS_REJECTED]);

        // Si tenía ticket, desactivarlo
        if ($invitation->ticket) {
            $invitation->ticket->update(['status' => 'cancelled']);
        }

        // Liberar cantidad del tipo de entrada
        if ($invitation->ticketType) {
            $guestCount = $invitation->guests()->count();
            $invitation->ticketType->decrement('current_quantity', $guestCount);
        }

        // Liberar butacas asignadas
        $seatAssignmentService = new SeatAssignmentService();
        $seatAssignmentService->releaseSeatsFromInvitation($invitation);

        return redirect()->route('events.invitations', ['event' => $event->id])
            ->with('success', 'Invitación cancelada exitosamente');
    }

    /**
     * Reenviar email de invitación
     */
    public function resendEmail(Event $event, Invitation $invitation)
    {
        $user = Auth::user();

        // Verificar que la invitación pertenece al evento
        if ($invitation->event_id !== $event->id) {
            return redirect()->back()->with('error', 'Invitación no encontrada');
        }

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->back()->with('error', 'No autorizado');
        }

        $umbrellaGuest = $invitation->guests->where('is_umbrella_guest', true)->first();
        
        if ($umbrellaGuest && $umbrellaGuest->status === Guest::STATUS_REJECTED) {
            return redirect()->back()->with('error', 'No se puede reenviar una invitación cancelada');
        }

        $invitation->load(['guests', 'event']);
        $this->sendInvitationEmailInternal($invitation);

        return redirect()->route('events.invitations', ['event' => $event->id])
            ->with('success', 'Email de invitación reenviado exitosamente');
    }

    /**
     * Generar código QR único
     */
    private function generateUniqueQRCode(): string
    {
        do {
            $qrCode = 'QR-' . strtoupper(Str::random(10));
        } while (Invitation::where('qr_code', $qrCode)->exists());

        return $qrCode;
    }

    /**
     * Generar código de ticket único
     */
    private function generateUniqueTicketCode(): string
    {
        do {
            $ticketCode = 'TKT-' . strtoupper(Str::random(12));
        } while (Ticket::where('ticket_code', $ticketCode)->exists());

        return $ticketCode;
    }

    /**
     * Enviar email de invitación por API
     */
    public function sendInvitationEmail(Invitation $invitation)
    {
        try {
            $invitation->load(['guests', 'event']);
            
            $umbrellaGuest = $invitation->guests->where('is_umbrella_guest', true)->first();
            
            if (!$umbrellaGuest) {
                return back()->withErrors(['error' => 'Invitado principal no encontrado']);
            }
            
            if ($umbrellaGuest->status === Guest::STATUS_REJECTED) {
                return back()->withErrors(['error' => 'No se puede enviar email a una invitación cancelada']);
            }
            
            // Enviar el email usando el Mailable
            Mail::to($umbrellaGuest->email)->send(new \App\Mail\InvitationEmail($invitation, $invitation->event));
            
            return back()->with('success', 'Email de invitación enviado exitosamente');
            
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Error al enviar el email de invitación: ' . $e->getMessage()]);
        }
    }

    /**
     * Enviar email de invitación (método privado)
     */
    private function sendInvitationEmailInternal(Invitation $invitation): void
    {
        try {
            $invitation->load(['guests', 'event']);
            
            $umbrellaGuest = $invitation->guests->where('is_umbrella_guest', true)->first();
            
            if ($umbrellaGuest && $umbrellaGuest->status !== Guest::STATUS_REJECTED) {
                Mail::to($umbrellaGuest->email)->send(new \App\Mail\InvitationEmail($invitation, $invitation->event));
            }
        } catch (\Exception $e) {
            // Log error but don't throw to avoid breaking the invitation creation
            \Log::error('Error sending invitation email: ' . $e->getMessage());
        }
    }
}
