<?php

namespace App\Services;

use App\Models\Event;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;

class CsvExportService
{
    /**
     * Export tickets to CSV
     */
    public function exportTickets(int $eventId = null): string
    {
        $query = Ticket::with(['invitation.event', 'invitation.guest']);
        
        if ($eventId) {
            $query->whereHas('invitation', function ($q) use ($eventId) {
                $q->where('event_id', $eventId);
            });
        }
        
        $tickets = $query->get();
        
        $headers = [
            'Código Ticket',
            'Estado',
            'Evento',
            'Fecha Evento',
            'Invitado',
            'Email',
            'Teléfono',
            'Invitados Adicionales',
            'Zona',
            'Asiento',
            'Fila',
            'Fecha Creación',
            'Fecha Uso'
        ];
        
        $data = $tickets->map(function ($ticket) {
            return [
                $ticket->ticket_code,
                $this->getStatusLabel($ticket->status),
                $ticket->invitation->event->name,
                $ticket->invitation->event->sessions->first() ? 
                    $ticket->invitation->event->sessions->first()->session_date . ' ' . 
                    $ticket->invitation->event->sessions->first()->start_time : 'Sin sesión',
                $ticket->invitation->guest->name,
                $ticket->invitation->guest->email,
                $ticket->invitation->guest->phone ?? '',
                $ticket->invitation->guest->additional_guests ?? 0,
                $ticket->zone ?? '',
                $ticket->seat_number ?? '',
                $ticket->row_number ?? '',
                $ticket->created_at->format('d/m/Y H:i'),
                $ticket->used_at ? $ticket->used_at->format('d/m/Y H:i') : ''
            ];
        });
        
        return $this->generateCsv($headers, $data, 'tickets');
    }
    
    /**
     * Export event statistics to CSV
     */
    public function exportEventStats(int $eventId): string
    {
        $event = Event::with(['invitations.guest', 'tickets'])->findOrFail($eventId);
        
        $headers = [
            'Métrica',
            'Valor'
        ];
        
        $stats = [
            ['Total Invitaciones', $event->invitations->count()],
            ['Invitaciones Confirmadas', $event->invitations->where('status', 'confirmada')->count()],
            ['Invitaciones Pendientes', $event->invitations->where('status', 'pendiente')->count()],
            ['Total Tickets', $event->tickets->count()],
            ['Tickets Activos', $event->tickets->where('status', 'active')->count()],
            ['Tickets Usados', $event->tickets->where('status', 'used')->count()],
            ['Tickets Cancelados', $event->tickets->where('status', 'cancelled')->count()],
            ['Total Invitados', $event->invitations->sum('additional_guests') + $event->invitations->count()],
            ['Porcentaje Confirmación', round(($event->invitations->where('status', 'confirmada')->count() / max($event->invitations->count(), 1)) * 100, 2) . '%'],
            ['Porcentaje Uso', round(($event->tickets->where('status', 'used')->count() / max($event->tickets->count(), 1)) * 100, 2) . '%']
        ];
        
        return $this->generateCsv($headers, collect($stats), "estadisticas_evento_{$event->id}");
    }
    
    /**
     * Export users to CSV
     */
    public function exportUsers(): string
    {
        $users = User::withTrashed()->get();
        
        $headers = [
            'ID',
            'Nombre',
            'Email',
            'Empresa',
            'Rol',
            'Estado',
            'Fecha Creación',
            'Fecha Eliminación'
        ];
        
        $data = $users->map(function ($user) {
            return [
                $user->id,
                $user->name,
                $user->email,
                $user->company_name ?? '',
                $this->getRoleLabel($user->role),
                $user->deleted_at ? 'Eliminado' : ($user->is_active ? 'Activo' : 'Inactivo'),
                $user->created_at->format('d/m/Y H:i'),
                $user->deleted_at ? $user->deleted_at->format('d/m/Y H:i') : ''
            ];
        });
        
        return $this->generateCsv($headers, $data, 'usuarios');
    }
    
    /**
     * Export guest list for event
     */
    public function exportGuestList(int $eventId): string
    {
        $event = Event::with(['invitations.guest'])->findOrFail($eventId);
        
        $headers = [
            'Nombre',
            'Email',
            'Teléfono',
            'Estado Invitación',
            'Invitados Adicionales',
            'Total Personas',
            'Fecha Confirmación',
            'Código Ticket'
        ];
        
        $data = $event->invitations->map(function ($invitation) {
            $umbrellaGuest = $invitation->guests()->where('is_umbrella_guest', true)->first();
            $additionalGuests = $invitation->guests()->where('is_umbrella_guest', false)->count();
            $ticket = $invitation->tickets->first();
            return [
                $umbrellaGuest->name ?? '',
                $umbrellaGuest->email ?? '',
                $umbrellaGuest->phone ?? '',
                $this->getInvitationStatusLabel($invitation->status),
                $additionalGuests,
                $additionalGuests + 1,
                $invitation->confirmed_at ? $invitation->confirmed_at->format('d/m/Y H:i') : '',
                $ticket ? $ticket->ticket_code : ''
            ];
        });
        
        return $this->generateCsv($headers, $data, "lista_invitados_evento_{$eventId}");
    }
    
    /**
     * Generate CSV file and return path
     */
    private function generateCsv(array $headers, Collection $data, string $filename): string
    {
        $csvContent = [];
        
        // Add BOM for UTF-8
        $csvContent[] = "\xEF\xBB\xBF" . implode(',', array_map([$this, 'escapeCsvValue'], $headers));
        
        foreach ($data as $row) {
            $csvContent[] = implode(',', array_map([$this, 'escapeCsvValue'], $row));
        }
        
        $content = implode("\n", $csvContent);
        $path = "exports/{$filename}_" . now()->format('Y-m-d_H-i-s') . ".csv";
        
        Storage::disk('public')->put($path, $content);
        
        return $path;
    }
    
    /**
     * Escape CSV values
     */
    private function escapeCsvValue($value): string
    {
        $value = (string) $value;
        
        if (strpos($value, ',') !== false || strpos($value, '"') !== false || strpos($value, "\n") !== false) {
            $value = '"' . str_replace('"', '""', $value) . '"';
        }
        
        return $value;
    }
    
    /**
     * Get status label in Spanish
     */
    private function getStatusLabel(string $status): string
    {
        return match($status) {
            'active' => 'Activo',
            'used' => 'Usado',
            'cancelled' => 'Cancelado',
            default => ucfirst($status)
        };
    }
    
    /**
     * Get role label in Spanish
     */
    private function getRoleLabel(string $role): string
    {
        return match($role) {
            'super_admin' => 'Super Administrador',
            'client' => 'Cliente',
            'umbrella_guest' => 'Invitado Paraguas',
            'guest' => 'Invitado',
            default => ucfirst($role)
        };
    }
    
    /**
     * Get invitation status label in Spanish
     */
    private function getInvitationStatusLabel(string $status): string
    {
        return match($status) {
            'pendiente' => 'Pendiente',
            'confirmada' => 'Confirmada',
            'cancelada' => 'Cancelada',
            default => ucfirst($status)
        };
    }
}
