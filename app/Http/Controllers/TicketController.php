<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\Invitation;
use App\Services\QrCodeService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf;
use Inertia\Inertia;

class TicketController extends Controller
{
    /**
     * Display a listing of tickets for an event
     */
    public function index(Request $request)
    {
        $query = Ticket::with(['invitation.event', 'invitation.guest']);

        // Filtros opcionales
        if ($request->has('event_id')) {
            $query->whereHas('invitation', function ($q) use ($request) {
                $q->where('event_id', $request->event_id);
            });
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $tickets = $query->orderBy('created_at', 'desc')
                        ->paginate($request->get('per_page', 15));

        return Inertia::render('Tickets', [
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
            'tickets' => $tickets
        ]);
    }

    /**
     * Display the specified ticket
     */
    public function show(Ticket $ticket)
    {
        $ticket->load(['invitation.event', 'invitation.guest']);

        return Inertia::render('TicketDetail', [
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
            'ticket' => $ticket
        ]);
    }

    /**
     * Download ticket as PDF
     */
    public function download(string $ticketCode, QrCodeService $qrService): Response
    {
        $ticket = Ticket::where('ticket_code', $ticketCode)
                       ->with(['invitation.event', 'invitation.guest'])
                       ->first();

        if (!$ticket) {
            abort(404, 'Ticket no encontrado');
        }

        if ($ticket->status !== 'active') {
            abort(422, 'El ticket no está activo');
        }

        // Generar código QR
        $qrCodeSvg = $qrService->generateSvg($ticket->qr_code, 200);

        // Datos para el PDF
        $data = [
            'ticket' => $ticket,
            'event' => $ticket->invitation->event,
            'guest' => $ticket->invitation->guest,
            'qr_code' => base64_encode($qrCodeSvg),
        ];

        // Generar PDF
        $pdf = Pdf::loadView('tickets.pdf', $data);
        
        $filename = 'ticket-' . $ticket->ticket_code . '.pdf';

        return $pdf->download($filename);
    }

    /**
     * Validate ticket QR code
     */
    public function validateTicket(Request $request): JsonResponse
    {
        $request->validate([
            'qr_code' => 'required|string'
        ]);

        $ticket = Ticket::where('qr_code', $request->qr_code)
                       ->with(['invitation.event', 'invitation.guest'])
                       ->first();

        if (!$ticket) {
            return response()->json([
                'valid' => false,
                'message' => 'Código QR no válido'
            ], 404);
        }

        if ($ticket->status !== 'active') {
            return response()->json([
                'valid' => false,
                'message' => 'El ticket no está activo',
                'ticket' => $ticket
            ], 422);
        }

        // Verificar si el evento ya pasó (usando la primera sesión)
        $firstSession = $ticket->invitation->event->sessions->first();
        if ($firstSession && $firstSession->session_date < now()->toDateString()) {
            return response()->json([
                'valid' => false,
                'message' => 'El evento ya ha finalizado',
                'ticket' => $ticket
            ], 422);
        }

        // Marcar como usado si se especifica
        if ($request->boolean('mark_as_used')) {
            $ticket->update([
                'status' => 'used',
                'used_at' => now()
            ]);
        }

        return response()->json([
            'valid' => true,
            'message' => 'Ticket válido',
            'ticket' => $ticket,
            'event' => $ticket->invitation->event,
            'guest' => $ticket->invitation->guest
        ]);
    }

    /**
     * Get ticket statistics for an event
     */
    public function statistics(Request $request): JsonResponse
    {
        $eventId = $request->get('event_id');
        
        $query = Ticket::query();
        
        if ($eventId) {
            $query->whereHas('invitation', function ($q) use ($eventId) {
                $q->where('event_id', $eventId);
            });
        }

        $stats = [
            'total_tickets' => $query->count(),
            'active_tickets' => $query->where('status', 'active')->count(),
            'used_tickets' => $query->where('status', 'used')->count(),
            'cancelled_tickets' => $query->where('status', 'cancelled')->count(),
        ];

        return response()->json($stats);
    }

    /**
     * Bulk validate tickets
     */
    public function bulkValidate(Request $request): JsonResponse
    {
        $request->validate([
            'qr_codes' => 'required|array',
            'qr_codes.*' => 'required|string'
        ]);

        $results = [];

        foreach ($request->qr_codes as $qrCode) {
            $ticket = Ticket::where('qr_code', $qrCode)
                           ->with(['invitation.event', 'invitation.guest'])
                           ->first();

            if (!$ticket) {
                $results[] = [
                    'qr_code' => $qrCode,
                    'valid' => false,
                    'message' => 'Código QR no válido'
                ];
                continue;
            }

            if ($ticket->status !== 'active') {
                $results[] = [
                    'qr_code' => $qrCode,
                    'valid' => false,
                    'message' => 'El ticket no está activo',
                    'ticket' => $ticket
                ];
                continue;
            }

            $results[] = [
                'qr_code' => $qrCode,
                'valid' => true,
                'message' => 'Ticket válido',
                'ticket' => $ticket,
                'guest' => $ticket->invitation->guest
            ];
        }

        return response()->json([
            'results' => $results,
            'summary' => [
                'total' => count($results),
                'valid' => collect($results)->where('valid', true)->count(),
                'invalid' => collect($results)->where('valid', false)->count()
            ]
        ]);
    }
}
