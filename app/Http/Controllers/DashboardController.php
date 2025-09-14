<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Invitation;
use App\Models\Guest;
use App\Models\QrCode;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index(Request $request)
    {

    

        $user = Auth::user();
    
        if (!$user->hasRole('super_admin')) {
            app()->instance('tenant_id', $user->tenant_id);
        }
        
        // Filtros de fecha
        $startDate = $request->get('start_date', now()->subDays(30)->format('Y-m-d'));
        $endDate = $request->get('end_date', now()->format('Y-m-d'));
        
        // Query base según rol
        $eventsQuery = Event::query();
        if ($user->isClient()) {
            $eventsQuery->where('client_id', $user->id);
        }
        
        $events = $eventsQuery->whereBetween('created_at', [$startDate, $endDate])->get();
        $eventIds = $events->pluck('id');
        
        // Métricas generales
        $totalEvents = $events->count();

       
       
       
        $totalInvitations = Invitation::whereIn('event_id', $eventIds)->count();
        $totalGuests = Guest::whereHas('invitation', function($q) use ($eventIds) {
            $q->whereIn('event_id', $eventIds);
        })->count();
        $totalQrCodes = QrCode::whereIn('event_id', $eventIds)->count();
        
        // Estadísticas de invitaciones por estado
        $invitationStats = Invitation::whereIn('event_id', $eventIds)
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();
        
        // Estadísticas de invitados por estado
        $guestStats = Guest::whereHas('invitation', function($q) use ($eventIds) {
            $q->whereIn('event_id', $eventIds);
        })
        ->select('status', DB::raw('count(*) as count'))
        ->groupBy('status')
        ->pluck('count', 'status')
        ->toArray();
        
        // Estadísticas de QR codes por estado
        $qrStats = QrCode::whereIn('event_id', $eventIds)
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();
        
        // Eventos más populares (por número de invitaciones)
        $popularEvents = Event::whereIn('id', $eventIds)
            ->withCount('invitations')
            ->orderBy('invitations_count', 'desc')
            ->limit(5)
            ->get()
            ->map(function($event) {
                return [
                    'id' => $event->id,
                    'name' => $event->name,
                    'date' => $event->date,
                    'invitations_count' => $event->invitations_count,
                ];
            });
        
        // Tendencia de invitaciones por día (últimos 7 días)
        $invitationTrend = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $count = Invitation::whereIn('event_id', $eventIds)
                ->whereDate('created_at', $date)
                ->count();
            $invitationTrend[] = [
                'date' => $date->format('Y-m-d'),
                'count' => $count,
                'label' => $date->format('d/m')
            ];
        }
        
        // Estadísticas de confirmación por evento
        $eventConfirmationStats = Event::whereIn('id', $eventIds)
            ->with(['invitations' => function($q) {
                $q->select('event_id', 'status');
            }])
            ->get()
            ->map(function($event) {
                $total = $event->invitations->count();
                $confirmed = $event->invitations->where('status', 'confirmada')->count();
                $pending = $event->invitations->where('status', 'pendiente')->count();
                $rejected = $event->invitations->where('status', 'rechazada')->count();
                
                return [
                    'event_name' => $event->name,
                    'event_date' => $event->date,
                    'total' => $total,
                    'confirmed' => $confirmed,
                    'pending' => $pending,
                    'rejected' => $rejected,
                    'confirmation_rate' => $total > 0 ? round(($confirmed / $total) * 100, 1) : 0
                ];
            });
        
        // Resumen de capacidad
        $capacityStats = [
            'total_capacity' => $events->sum('capacity'),
            'total_confirmed_guests' => Guest::whereHas('invitation', function($q) use ($eventIds) {
                $q->whereIn('event_id', $eventIds);
            })->where('status', 'confirmed')->count(),
        ];
        $capacityStats['utilization_rate'] = $capacityStats['total_capacity'] > 0 ? 
            round(($capacityStats['total_confirmed_guests'] / $capacityStats['total_capacity']) * 100, 1) : 0;
        
       

        return Inertia::render('Dashboard', [
            'stats' => [
                'events' => $totalEvents,
                'invitations' => $totalInvitations,
                'guests' => $totalGuests,
                'tickets' => $totalQrCodes,
                'active_events' => $events->where('status', 'activo')->count(),
                'confirmed_invitations' => $invitationStats['confirmada'] ?? 0,
                'pending_invitations' => $invitationStats['pendiente'] ?? 0,
                'users' => isset($user) && $user->hasRole('super_admin') ? \App\Models\User::count() : null,
                'recent_events' => $events->map(function($event) {
                    return [
                        'id' => $event->id,
                        'name' => $event->name,
                        'date_time' => $event->date,
                        'status' => $event->status ?? 'desconocido',
                    ];
                })->take(5),
            ],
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
            ]
        ]);
    }
    
    public function exportInvitations(Request $request)
    {
    $user = Auth::user();
   if (!$user->hasRole('super_admin')) {
    app()->instance('tenant_id', $user->tenant_id);
    }
        $format = $request->get('format', 'csv');
        
        // Filtros
        $eventId = $request->get('event_id');
        $status = $request->get('status');
        $startDate = $request->get('start_date');
        $endDate = $request->get('end_date');
        
        // Query base
        $query = Invitation::with(['event', 'guests']);
        
        if ($user->isClient()) {
            $query->whereHas('event', function($q) use ($user) {
                $q->where('client_id', $user->id);
            });
        }
        
        if ($eventId) {
            $query->where('event_id', $eventId);
        }
        
        if ($status) {
            $query->where('status', $status);
        }
        
        if ($startDate) {
            $query->whereDate('created_at', '>=', $startDate);
        }
        
        if ($endDate) {
            $query->whereDate('created_at', '<=', $endDate);
        }
        
        $invitations = $query->get();
        
        if ($format === 'csv') {
            return $this->exportToCsv($invitations);
        }
        
        return response()->json(['error' => 'Formato no soportado'], 400);
    }
    
    private function exportToCsv($invitations)
    {
        $filename = 'invitaciones_' . now()->format('Y-m-d_H-i-s') . '.csv';
        
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ];
        
        $callback = function() use ($invitations) {
            $file = fopen('php://output', 'w');
            
            // Encabezados CSV
            fputcsv($file, [
                'ID Invitación',
                'Evento',
                'Fecha Evento',
                'Email',
                'Estado',
                'Invitado Paraguas',
                'Total Invitados',
                'Confirmados',
                'Pendientes',
                'Rechazados',
                'Fecha Creación',
                'Fecha Confirmación'
            ]);
            
            foreach ($invitations as $invitation) {
                $umbrellaGuest = $invitation->guests->where('is_umbrella_guest', true)->first();
                $totalGuests = $invitation->guests->count();
                $confirmedGuests = $invitation->guests->where('status', 'confirmed')->count();
                $pendingGuests = $invitation->guests->where('status', 'pending')->count();
                $rejectedGuests = $invitation->guests->where('status', 'rejected')->count();
                
                fputcsv($file, [
                    $invitation->id,
                    $invitation->event->name,
                    $invitation->event->date,
                    $invitation->email,
                    $invitation->status,
                    $umbrellaGuest ? $umbrellaGuest->name : '',
                    $totalGuests,
                    $confirmedGuests,
                    $pendingGuests,
                    $rejectedGuests,
                    $invitation->created_at->format('Y-m-d H:i:s'),
                    $invitation->confirmed_at ? $invitation->confirmed_at->format('Y-m-d H:i:s') : ''
                ]);
            }
            
            fclose($file);
        };
        
        return response()->stream($callback, 200, $headers);
    }
}
