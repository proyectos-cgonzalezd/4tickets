<?php

namespace App\Http\Controllers;

use App\Models\Gallery;
use App\Models\LegacyTicket;
use App\Models\Event;
use App\Models\EventSession;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class LegacyInvitationsController extends Controller
{
    /**
     * Display the legacy invitations management page.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        
        // Obtener eventos disponibles según el rol del usuario
        $events = $user->role === 'client' 
            ? Event::with(['sessions', 'venue'])->where('client_id', $user->id)->get()
            : Event::with(['sessions', 'venue'])->get();

        $galleries = Gallery::with(['legacyTickets', 'event.sessions', 'sessions'])
            ->orderBy('name')
            ->get()
            ->map(function ($gallery) {
                return [
                    'id' => $gallery->id,
                    'name' => $gallery->name,
                    'email' => $gallery->email,
                    'hash' => $gallery->hash,
                    'type' => $gallery->type,
                    'send_count' => $gallery->send_count,
                    'send_download_count' => $gallery->send_download_count,
                    'total_tickets' => $gallery->total_tickets_count,
                    'confirmed_tickets' => $gallery->confirmed_tickets_count,
                    'downloaded_tickets' => $gallery->downloaded_tickets_count,
                    'event_id' => $gallery->event_id,
                    'cargo' => $gallery->cargo,
                    'empresa' => $gallery->empresa,
                    'sector' => $gallery->sector,
                    'gestion' => $gallery->gestion,
                    'responsable' => $gallery->responsable,
                    'copy_email' => $gallery->copy_email,
                    'event' => $gallery->event ? [
                        'id' => $gallery->event->id,
                        'name' => $gallery->event->name,
                        'venue' => $gallery->event->venue ? $gallery->event->venue->name : null,
                    ] : null,
                    'sessions' => $gallery->sessions->map(function ($session) {
                        return [
                            'id' => $session->id,
                            'session_date' => $session->session_date,
                            'start_time' => $session->start_time,
                            'end_time' => $session->end_time,
                        ];
                    }),
                    'tickets' => $gallery->legacyTickets->map(function ($ticket) {
                        return [
                            'id' => $ticket->id,
                            'name' => $ticket->name,
                            'email' => $ticket->email,
                            'copy_email' => $ticket->copy_email,
                            'booking_status' => $ticket->booking_status,
                            'status_text' => $ticket->status_text,
                            'status_color' => $ticket->status_color,
                            'download_count' => $ticket->download_count,
                            'seat' => $ticket->seat,
                            'row' => $ticket->row,
                            'chair' => $ticket->chair,
                            'type' => $ticket->type,
                            'cargo' => $ticket->cargo,
                            'empresa' => $ticket->empresa,
                            'sector' => $ticket->sector,
                            'gestion' => $ticket->gestion,
                            'responsable' => $ticket->responsable,
                            'created_at' => $ticket->created_at,
                        ];
                    }),
                ];
            });

        return Inertia::render('LegacyInvitations', [
            'auth' => [
                'user' => $user,
            ],
            'url' => [
                'path' => 'legacy-invitations'
            ],
            'galleries' => $galleries,
            'events' => $events->map(function ($event) {
                return [
                    'id' => $event->id,
                    'name' => $event->name,
                    'venue' => $event->venue ? $event->venue->name : null,
                    'sessions' => $event->sessions->map(function ($session) {
                        return [
                            'id' => $session->id,
                            'session_date' => $session->session_date,
                            'start_time' => $session->start_time,
                            'end_time' => $session->end_time,
                        ];
                    }),
                ];
            }),
        ]);
    }

    /**
     * Store a new gallery (invitado paraguas).
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'entities' => 'required|array',
            'entities.*.name' => 'required|string|max:255',
            'entities.*.email' => 'required|email',
            'event_id' => 'nullable|exists:events,id',
            'session_ids' => 'nullable|array',
            'session_ids.*' => 'exists:event_sessions,id',
        ]);

        // Validar que las sesiones pertenezcan al evento seleccionado
        if (!empty($validated['event_id']) && !empty($validated['session_ids'])) {
            $validSessions = \App\Models\EventSession::where('event_id', $validated['event_id'])
                ->whereIn('id', $validated['session_ids'])
                ->pluck('id')
                ->toArray();
            
            if (count($validSessions) !== count($validated['session_ids'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Algunas sesiones seleccionadas no pertenecen al evento elegido.',
                ], 422);
            }
        }

        $createdGalleries = [];
        $errorEmails = [];

        foreach ($validated['entities'] as $entity) {
            try {
                // Verificar si el email ya existe
                $existingGallery = Gallery::where('email', strtolower($entity['email']))->first();
                if ($existingGallery) {
                    $errorEmails[] = $entity['email'];
                    continue;
                }

                $gallery = Gallery::create([
                    'name' => $entity['name'],
                    'email' => strtolower($entity['email']),
                    'hash' => Gallery::generateUniqueHash($entity['email']),
                    'type' => 0,
                    'event_id' => $validated['event_id'] ?? null,
                ]);

                // Crear ticket por defecto
                $gallery->legacyTickets()->create([
                    'name' => $entity['name'],
                    'email' => strtolower($entity['email']),
                    'booking_status' => LegacyTicket::STATUS_PENDING,
                    'type' => 0,
                ]);

                // Asociar sesiones si se proporcionaron
                if (!empty($validated['session_ids'])) {
                    $gallery->sessions()->attach($validated['session_ids']);
                }

                // Cargar relaciones necesarias
                $gallery->load(['legacyTickets', 'sessions', 'event.venue']);
                
                $createdGalleries[] = [
                    'id' => $gallery->id,
                    'name' => $gallery->name,
                    'email' => $gallery->email,
                    'hash' => $gallery->hash,
                    'type' => $gallery->type,
                    'send_count' => $gallery->send_count ?? 0,
                    'send_download_count' => $gallery->send_download_count ?? 0,
                    'total_tickets' => $gallery->legacyTickets->count(),
                    'confirmed_tickets' => $gallery->legacyTickets->where('booking_status', LegacyTicket::STATUS_CONFIRMED)->count(),
                    'downloaded_tickets' => $gallery->legacyTickets->where('download_count', '>', 0)->count(),
                    'event_id' => $gallery->event_id,
                    'event' => $gallery->event ? [
                        'id' => $gallery->event->id,
                        'name' => $gallery->event->name,
                        'venue' => $gallery->event->venue ? $gallery->event->venue->name : null,
                    ] : null,
                    'sessions' => $gallery->sessions->map(function ($session) {
                        return [
                            'id' => $session->id,
                            'session_date' => $session->session_date,
                            'start_time' => $session->start_time,
                            'end_time' => $session->end_time,
                        ];
                    }),
                    'tickets' => $gallery->legacyTickets->map(function ($ticket) {
                        return [
                            'id' => $ticket->id,
                            'name' => $ticket->name,
                            'email' => $ticket->email,
                            'copy_email' => $ticket->copy_email,
                            'booking_status' => $ticket->booking_status,
                            'status_text' => $ticket->status_text,
                            'status_color' => $ticket->status_color,
                            'download_count' => $ticket->download_count ?? 0,
                            'seat' => $ticket->seat,
                            'row' => $ticket->row,
                            'chair' => $ticket->chair,
                            'type' => $ticket->type,
                            'cargo' => $ticket->cargo,
                            'empresa' => $ticket->empresa,
                            'sector' => $ticket->sector,
                            'gestion' => $ticket->gestion,
                            'responsable' => $ticket->responsable,
                        ];
                    }),
                ];
            } catch (\Exception $e) {
                $errorEmails[] = $entity['email'];
            }
        }

        if (!empty($errorEmails)) {
            return response()->json([
                'success' => false,
                'message' => 'Los siguientes emails ya existen: ' . implode(', ', $errorEmails),
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Invitados paraguas creados exitosamente',
            'galleries' => $createdGalleries,
        ]);
    }

    /**
     * Search galleries and tickets.
     */
    public function search(Request $request): JsonResponse
    {
        $searchTerm = $request->get('search', '');

        $galleries = Gallery::with(['legacyTickets'])
            ->where(function ($query) use ($searchTerm) {
                $query->where('name', 'like', "%{$searchTerm}%")
                    ->orWhere('email', 'like', "%{$searchTerm}%")
                    ->orWhereHas('legacyTickets', function ($ticketQuery) use ($searchTerm) {
                        $ticketQuery->where('name', 'like', "%{$searchTerm}%")
                            ->orWhere('email', 'like', "%{$searchTerm}%");
                    });
            })
            ->orderBy('name')
            ->get()
            ->map(function ($gallery) {
                return [
                    'id' => $gallery->id,
                    'name' => $gallery->name,
                    'email' => $gallery->email,
                    'hash' => $gallery->hash,
                    'total_tickets' => $gallery->total_tickets_count,
                    'confirmed_tickets' => $gallery->confirmed_tickets_count,
                    'downloaded_tickets' => $gallery->downloaded_tickets_count,
                    'tickets' => $gallery->legacyTickets->map(function ($ticket) {
                        return [
                            'id' => $ticket->id,
                            'name' => $ticket->name,
                            'email' => $ticket->email,
                            'booking_status' => $ticket->booking_status,
                            'status_text' => $ticket->status_text,
                            'status_color' => $ticket->status_color,
                            'download_count' => $ticket->download_count,
                            'created_at' => $ticket->created_at,
                        ];
                    }),
                ];
            });

        return response()->json([
            'galleries' => $galleries,
        ]);
    }

    /**
     * Update ticket information.
     */
    public function updateTicket(Request $request, LegacyTicket $ticket): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email',
            'copy_email' => 'nullable|email',
            'booking_status' => 'required|integer|in:0,1,2',
            'seat' => 'nullable|string',
            'row' => 'nullable|string',
            'chair' => 'nullable|string',
            'type' => 'nullable|integer',
            'cargo' => 'nullable|string',
            'empresa' => 'nullable|string',
            'sector' => 'nullable|string',
            'responsable' => 'nullable|string',
            'zone_id' => 'nullable|exists:zones,id',
            'seat_id' => 'nullable|exists:seats,id',
        ]);

        // Mapear zona seleccionada al campo seat si se proporciona zone_id
        if (!empty($validated['zone_id'])) {
            $zone = \App\Models\Zone::find($validated['zone_id']);
            $validated['seat'] = $zone ? $zone->name : $validated['seat'];
        }

        $ticket->update($validated);

        // Si se seleccionó un asiento específico, marcarlo como reservado
        if (!empty($validated['seat_id'])) {
            $seat = \App\Models\Seat::find($validated['seat_id']);
            if ($seat && $seat->isAvailable()) {
                $seat->reserve();
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Ticket actualizado exitosamente',
            'ticket' => [
                'id' => $ticket->id,
                'name' => $ticket->name,
                'email' => $ticket->email,
                'copy_email' => $ticket->copy_email,
                'booking_status' => $ticket->booking_status,
                'status_text' => $ticket->status_text,
                'status_color' => $ticket->status_color,
                'download_count' => $ticket->download_count,
                'seat' => $ticket->seat,
                'row' => $ticket->row,
                'chair' => $ticket->chair,
                'type' => $ticket->type,
                'cargo' => $ticket->cargo,
                'empresa' => $ticket->empresa,
                'sector' => $ticket->sector,
                'gestion' => $ticket->gestion,
                'responsable' => $ticket->responsable,
                'gallery_id' => $ticket->gallery_id,
            ]
        ]);
    }

    public function addTicket(Request $request, Gallery $gallery): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'seat' => 'nullable|string|max:255',
            'row' => 'nullable|string|max:255',
            'chair' => 'nullable|string|max:255',
            'type' => 'nullable|integer|in:0,1,2,3',
            'booking_status' => 'nullable|integer|in:0,1,2',
            'session_ids' => 'nullable|array',
            'session_ids.*' => 'exists:event_sessions,id',
            'zone_id' => 'nullable|exists:zones,id',
            'seat_id' => 'nullable|exists:seats,id',
            'ticket_type_id' => 'nullable|exists:ticket_types,id',
        ]);

        // Validar que las sesiones pertenezcan al evento de la galería
        if (!empty($validated['session_ids']) && $gallery->event_id) {
            $validSessions = \App\Models\EventSession::where('event_id', $gallery->event_id)
                ->whereIn('id', $validated['session_ids'])
                ->pluck('id')
                ->toArray();
            
            if (count($validSessions) !== count($validated['session_ids'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Algunas sesiones seleccionadas no pertenecen al evento de esta galería.',
                ], 422);
            }
        }

        try {
            $zoneName = '';
            if (!empty($validated['zone_id'])) {
                $zone = \App\Models\Zone::find($validated['zone_id']);
                $zoneName = $zone ? $zone->name : '';
            }

            // Mapear tipo de acceso si se proporciona
            $accessType = '';
            if (!empty($validated['ticket_type_id'])) {
                $ticketType = \App\Models\TicketType::find($validated['ticket_type_id']);
                $accessType = $ticketType ? $ticketType->name : '';
            }

            $ticketData = array_merge($validated, [
                'booking_status' => $validated['booking_status'] ?? 0,
                'type' => $validated['type'] ?? 0,
                'seat' => $zoneName,
                'ticket_type_id' => $validated['ticket_type_id'] ?? null,
            ]);

            unset($ticketData['session_ids'], $ticketData['zone_id'], $ticketData['seat_id']);

            $ticket = $gallery->legacyTickets()->create($ticketData);

            // Asociar sesiones al ticket si se proporcionaron
            if (!empty($validated['session_ids'])) {
                $ticket->sessions()->attach($validated['session_ids']);
            }

            // Si se seleccionó un asiento específico, marcarlo como reservado
            if (!empty($validated['seat_id'])) {
                $seat = \App\Models\Seat::find($validated['seat_id']);
                if ($seat && $seat->isAvailable()) {
                    $seat->reserve();
                }
            }
        } catch (\Exception $e) {
            \Log::error('Error creating legacy ticket: ' . $e->getMessage());
            \Log::error('Ticket data: ' . json_encode($ticketData ?? []));
            \Log::error('Stack trace: ' . $e->getTraceAsString());
            
            return response()->json([
                'success' => false,
                'message' => 'Error al crear el ticket: ' . $e->getMessage()
            ], 500);
        }

        return response()->json([
            'success' => true,
            'message' => 'Ticket agregado exitosamente',
            'ticket' => [
                'id' => $ticket->id,
                'name' => $ticket->name,
                'email' => $ticket->email,
                'booking_status' => $ticket->booking_status,
                'status_text' => $ticket->status_text,
                'status_color' => $ticket->status_color,
                'download_count' => $ticket->download_count ?? 0,
                'seat' => $ticket->seat,
                'row' => $ticket->row,
                'chair' => $ticket->chair,
                'type' => $ticket->type,
                'ticket_type_id' => $ticket->ticket_type_id,
                'ticket_type' => $ticket->ticketType ? [
                    'id' => $ticket->ticketType->id,
                    'name' => $ticket->ticketType->name
                ] : null,
                'gallery_id' => $ticket->gallery_id,
            ]
        ]);
    }

    public function sendEmail(Request $request, Gallery $gallery): JsonResponse
    {
        $validated = $request->validate([
            'email_type' => 'required|in:reservation,download'
        ]);

        try {
            // Get the event from the gallery's sessions
            $event = $gallery->sessions()->first()?->event;
            
            if (!$event) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se encontró evento asociado a esta galería'
                ], 400);
            }

            // Filter tickets based on email type (matching legacy logic)
            $targetTickets = collect();
            if ($validated['email_type'] === 'reservation') {
                // Send to pending tickets (booking_status = 0)
                $targetTickets = $gallery->legacyTickets()->where('booking_status', 0)->get();
            } else {
                // Send to confirmed tickets (booking_status = 1) 
                $targetTickets = $gallery->legacyTickets()->where('booking_status', 1)->get();
            }

            if ($targetTickets->isEmpty()) {
                $statusText = $validated['email_type'] === 'reservation' ? 'pendientes' : 'confirmados';
                return response()->json([
                    'success' => false,
                    'message' => "No hay tickets {$statusText} para enviar emails"
                ], 400);
            }

            $emailsSent = 0;
            
            // Send individual emails to each target ticket
            foreach ($targetTickets as $ticket) {
                try {
                    \Mail::to($ticket->email)->send(new \App\Mail\LegacyGalleryEmail(
                        $gallery, 
                        $event, 
                        $validated['email_type'],
                        $ticket
                    ));
                    $emailsSent++;
                } catch (\Exception $e) {
                    // Log individual email failures but continue
                    \Log::warning("Failed to send email to {$ticket->email}: " . $e->getMessage());
                }
            }

            if ($emailsSent === 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'No se pudo enviar ningún email'
                ], 500);
            }

            // Update send counters
            if ($validated['email_type'] === 'reservation') {
                $gallery->increment('send');
            } else {
                $gallery->increment('send_download');
            }

            return response()->json([
                'success' => true,
                'message' => "Se enviaron {$emailsSent} emails exitosamente",
                'emails_sent' => $emailsSent,
                'gallery' => [
                    'id' => $gallery->id,
                    'send' => $gallery->send,
                    'send_download' => $gallery->send_download,
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al enviar emails: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update both gallery and ticket data in a single operation.
     */
    public function updateGalleryAndTicket(Request $request, Gallery $gallery, LegacyTicket $ticket): JsonResponse
    {
        $validated = $request->validate([
            'gallery.name' => 'required|string|max:255',
            'gallery.email' => 'required|email',
            'gallery.copy_email' => 'nullable|string',
            'gallery.cargo' => 'nullable|string|max:255',
            'gallery.empresa' => 'nullable|string|max:255',
            'gallery.sector' => 'nullable|string|max:255',
            'gallery.gestion' => 'nullable|string|max:255',
            'gallery.responsable' => 'nullable|string|max:255',
            'ticket.name' => 'required|string|max:255',
            'ticket.email' => 'required|email',
            'ticket.copy_email' => 'nullable|string',
            'ticket.seat' => 'nullable|string|max:255',
            'ticket.row' => 'nullable|string|max:255',
            'ticket.chair' => 'nullable|string|max:255',
            'ticket.type' => 'nullable|integer|in:0,1,2,3',
            'ticket.booking_status' => 'required|integer|in:0,1,2',
            'ticket.cargo' => 'nullable|string|max:255',
            'ticket.empresa' => 'nullable|string|max:255',
            'ticket.sector' => 'nullable|string|max:255',
            'ticket.gestion' => 'nullable|string|max:255',
            'ticket.responsable' => 'nullable|string|max:255',
            'session_ids' => 'nullable|array',
            'session_ids.*' => 'exists:event_sessions,id',
        ]);

        try {
            \DB::beginTransaction();

            // Update gallery
            $gallery->update($validated['gallery']);

            // Update ticket
            $ticket->update($validated['ticket']);

            // Update sessions if provided
            if (isset($validated['session_ids'])) {
                $gallery->sessions()->sync($validated['session_ids']);
            }

            \DB::commit();

            // Return updated data with computed attributes
            return response()->json([
                'success' => true,
                'message' => 'Invitado y entrada actualizados correctamente',
                'gallery' => [
                    'id' => $gallery->id,
                    'name' => $gallery->name,
                    'email' => $gallery->email,
                    'copy_email' => $gallery->copy_email,
                    'cargo' => $gallery->cargo,
                    'empresa' => $gallery->empresa,
                    'sector' => $gallery->sector,
                    'gestion' => $gallery->gestion,
                    'responsable' => $gallery->responsable,
                    'sessions' => $gallery->sessions->map(function ($session) {
                        return [
                            'id' => $session->id,
                            'date' => $session->session_date,
                            'time' => $session->start_time . ' - ' . $session->end_time,
                        ];
                    }),
                ],
                'ticket' => [
                    'id' => $ticket->id,
                    'name' => $ticket->name,
                    'email' => $ticket->email,
                    'copy_email' => $ticket->copy_email,
                    'seat' => $ticket->seat,
                    'row' => $ticket->row,
                    'chair' => $ticket->chair,
                    'type' => $ticket->type,
                    'booking_status' => $ticket->booking_status,
                    'status_text' => $ticket->status_text,
                    'status_color' => $ticket->status_color,
                    'cargo' => $ticket->cargo,
                    'empresa' => $ticket->empresa,
                    'sector' => $ticket->sector,
                    'gestion' => $ticket->gestion,
                    'responsable' => $ticket->responsable,
                ],
            ]);

        } catch (\Exception $e) {
            \DB::rollBack();
            \Log::error('Error updating gallery and ticket: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Obtener zonas del recinto del evento
     */
    public function getVenueZones(Gallery $gallery): JsonResponse
    {
        if (!$gallery->event_id || !$gallery->event->venue_id) {
            return response()->json([
                'success' => false,
                'message' => 'No hay recinto asociado al evento',
                'zones' => []
            ]);
        }

        $zones = \App\Models\Zone::where('venue_id', $gallery->event->venue_id)
            ->where('is_active', true)
            ->select('id', 'name', 'description', 'capacity')
            ->get();

        return response()->json([
            'success' => true,
            'zones' => $zones
        ]);
    }

    /**
     * Obtener filas de una zona específica
     */
    public function getZoneRows(Gallery $gallery, $zoneId): JsonResponse
    {
        $zone = \App\Models\Zone::find($zoneId);
        
        if (!$zone || $zone->venue_id !== $gallery->event->venue_id) {
            return response()->json([
                'success' => false,
                'message' => 'Zona no encontrada o no pertenece al recinto del evento',
                'rows' => []
            ]);
        }

        $rows = \App\Models\Seat::where('zone_id', $zoneId)
            ->where('is_active', true)
            ->select('row')
            ->distinct()
            ->whereNotNull('row')
            ->orderBy('row')
            ->pluck('row');

        return response()->json([
            'success' => true,
            'rows' => $rows
        ]);
    }

    /**
     * Obtener asientos disponibles de una zona y fila específica
     */
    public function getAvailableSeats(Gallery $gallery, $zoneId, $row = null): JsonResponse
    {
        if (!$zoneId) {
            return response()->json(['seats' => []]);
        }

        $query = \App\Models\Seat::where('zone_id', $zoneId)
            ->where('is_active', true)
            ->available();

        if ($row) {
            $query->where('row', $row);
        }

        $seats = $query->orderBy('row')->orderBy('number')->get()->map(function ($seat) {
            return [
                'id' => $seat->id,
                'row' => $seat->row,
                'number' => $seat->number,
                'identifier' => $seat->row ? "{$seat->row}{$seat->number}" : (string) $seat->number,
                'is_active' => $seat->is_active,
                'is_reserved' => $seat->is_reserved,
            ];
        });

        return response()->json([
            'success' => true,
            'seats' => $seats
        ]);
    }

    /**
     * Obtener tipos de acceso disponibles
     */
    public function getTicketTypes(): JsonResponse
    {
        $ticketTypes = \App\Models\TicketType::active()->ordered()->get();
        return response()->json(['ticket_types' => $ticketTypes]);
    }
}
