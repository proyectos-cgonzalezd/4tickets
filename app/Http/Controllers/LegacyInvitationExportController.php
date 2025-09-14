<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use App\Models\Gallery;
use App\Models\Event;
use Carbon\Carbon;

class LegacyInvitationExportController extends Controller
{
    public function exportCsv(Request $request)
    {
        $user = auth()->user();
        
        // Filter galleries based on user role
        $query = Gallery::with(['legacyTickets', 'sessions.event', 'event']);
        
        if ($user->role === 'client') {
            $query->whereHas('sessions.event', function ($q) use ($user) {
                $q->where('client_id', $user->id);
            });
        }
        
        $galleries = $query->get();
        
        // Generate CSV content
        $csvContent = $this->generateCsvContent($galleries);
        
        $filename = 'invitaciones_legacy_' . Carbon::now()->format('Y-m-d_H-i-s') . '.csv';
        
        return response($csvContent, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ]);
    }
    
    private function generateCsvContent($galleries)
    {
        $headers = [
            'ID Galería',
            'Nombre Galería',
            'Email Galería',
            'Email Copia',
            'Evento',
            'Fecha Evento',
            'Sesiones',
            'Total Invitados',
            'Invitados Confirmados',
            'Invitados Descargados',
            'Emails Enviados (Reserva)',
            'Emails Enviados (Descarga)',
            'ID Invitado',
            'Nombre Invitado',
            'Email Invitado',
            'Cargo',
            'Empresa',
            'Sector',
            'Responsable',
            'Estado',
            'Fecha Confirmación',
        ];
        
        $rows = [];
        $rows[] = $headers;
        
        foreach ($galleries as $gallery) {
            $event = $gallery->sessions->first()?->event ?? $gallery->event;
            $eventName = $event ? $event->name : 'Sin evento';
            $eventDate = $event ? Carbon::parse($event->date)->format('d/m/Y') : '';
            
            $sessions = $gallery->sessions->pluck('name')->join(', ');
            
            $totalTickets = $gallery->legacyTickets->count();
            $confirmedTickets = $gallery->legacyTickets->where('booking', 1)->count();
            $downloadedTickets = $gallery->legacyTickets->where('download_count', '>', 0)->count();
            
            if ($gallery->legacyTickets->count() > 0) {
                foreach ($gallery->legacyTickets as $ticket) {
                    $status = match($ticket->booking) {
                        0 => 'Pendiente',
                        1 => 'Confirmado',
                        2 => 'Rechazado',
                        default => 'Desconocido'
                    };
                    
                    $rows[] = [
                        $gallery->id,
                        $gallery->name,
                        $gallery->email,
                        $gallery->copy_email ?? '',
                        $eventName,
                        $eventDate,
                        $sessions,
                        $totalTickets,
                        $confirmedTickets,
                        $downloadedTickets,
                        $gallery->send ?? 0,
                        $gallery->send_download ?? 0,
                        $ticket->id,
                        $ticket->name,
                        $ticket->email,
                        $ticket->cargo ?? '',
                        $ticket->empresa ?? '',
                        $ticket->sector ?? '',
                        $ticket->responsable ?? '',
                        $status,
                        $ticket->booking_date ? Carbon::parse($ticket->booking_date)->format('d/m/Y H:i') : '',
                    ];
                }
            } else {
                // Gallery without tickets
                $rows[] = [
                    $gallery->id,
                    $gallery->name,
                    $gallery->email,
                    $gallery->copy_email ?? '',
                    $eventName,
                    $eventDate,
                    $sessions,
                    $totalTickets,
                    $confirmedTickets,
                    $downloadedTickets,
                    $gallery->send ?? 0,
                    $gallery->send_download ?? 0,
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                    '',
                ];
            }
        }
        
        // Convert to CSV format
        $output = fopen('php://temp', 'r+');
        foreach ($rows as $row) {
            fputcsv($output, $row, ';'); // Using semicolon as delimiter for better Excel compatibility
        }
        rewind($output);
        $csvContent = stream_get_contents($output);
        fclose($output);
        
        // Add BOM for proper UTF-8 encoding in Excel
        return "\xEF\xBB\xBF" . $csvContent;
    }
}
