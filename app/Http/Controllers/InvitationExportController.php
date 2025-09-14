<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Invitation;
use App\Models\Guest;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class InvitationExportController extends Controller
{
    public function export(Event $event, Request $request)
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            abort(403, 'No autorizado para exportar datos de este evento');
        }

        $format = $request->query('format', 'csv');
        
        if ($format === 'csv') {
            return $this->exportCSV($event, $request);
        }

        abort(400, 'Formato de exportación no válido');
    }

    private function exportCSV(Event $event, Request $request)
    {
        // Obtener invitaciones del evento
        $invitations = Invitation::with(['guests'])
            ->where('event_id', $event->id)
            ->orderBy('created_at', 'desc')
            ->get();

        // Preparar datos para CSV
        $csvData = [];
        $csvData[] = [
            'ID Invitación',
            'Código QR',
            'Estado Invitación',
            'Fecha Confirmación',
            'Invitado Principal',
            'Email Principal',
            'Teléfono Principal',
            'Zona',
            'Fila',
            'Butaca',
            'Estado Invitado',
            'Invitados Adicionales',
            'Total Invitados',
            'Fecha Creación',
            'Última Actualización'
        ];

        foreach ($invitations as $invitation) {
            $umbrellaGuest = $invitation->guests->where('is_umbrella_guest', true)->first();
            $additionalGuests = $invitation->guests->where('is_umbrella_guest', false);
            
            $additionalGuestNames = $additionalGuests->pluck('name')->join(', ');
            
            $csvData[] = [
                $invitation->id,
                $invitation->qr_code,
                $invitation->status,
                $invitation->confirmation_date ? Carbon::parse($invitation->confirmation_date)->format('Y-m-d H:i:s') : '',
                $umbrellaGuest ? $umbrellaGuest->name : '',
                $umbrellaGuest ? $umbrellaGuest->email : '',
                $umbrellaGuest ? $umbrellaGuest->phone : '',
                $umbrellaGuest ? $umbrellaGuest->zone : '',
                $umbrellaGuest ? $umbrellaGuest->row_number : '',
                $umbrellaGuest ? $umbrellaGuest->seat_number : '',
                $umbrellaGuest ? $umbrellaGuest->status : '',
                $additionalGuestNames,
                $invitation->guests->count(),
                $invitation->created_at->format('Y-m-d H:i:s'),
                $invitation->updated_at->format('Y-m-d H:i:s')
            ];
        }

        // Generar archivo CSV
        $filename = 'invitaciones_' . $event->name . '_' . Carbon::now()->format('Y-m-d_H-i-s') . '.csv';
        
        $callback = function() use ($csvData) {
            $file = fopen('php://output', 'w');
            
            // BOM para UTF-8
            fwrite($file, "\xEF\xBB\xBF");
            
            foreach ($csvData as $row) {
                fputcsv($file, $row, ';'); // Usar punto y coma como separador
            }
            
            fclose($file);
        };

        return response()->stream($callback, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            'Cache-Control' => 'no-cache, no-store, must-revalidate',
            'Pragma' => 'no-cache',
            'Expires' => '0'
        ]);
    }
}
