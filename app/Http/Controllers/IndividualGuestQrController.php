<?php

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\IndividualGuestQr;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\RedirectResponse;

class IndividualGuestQrController extends Controller
{
    /**
     * Aprobar QR individual de un invitado
     */
    public function approve(Request $request, Event $event, Invitation $invitation, IndividualGuestQr $qr): RedirectResponse
    {
        $user = Auth::user();

        // Verificar permisos
        if (!$user->isSuperAdmin() && !$user->isClient()) {
            return redirect()->route('events.invitations', ['event' => $event->id])
                ->with('error', 'No tienes permisos para realizar esta acción');
        }

        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->route('events.invitations', ['event' => $event->id])
                ->with('error', 'No tienes permisos para este evento');
        }

        // Aprobar el QR
        $qr->update([
            'status' => IndividualGuestQr::STATUS_APPROVED,
            'approved_by' => $user->id,
            'approved_at' => now(),
        ]);

        // Actualizar el estado del invitado
        $guest = \App\Models\Guest::find($qr->guest_id);
        if ($guest) {
            $guest->update(['status' => \App\Models\Guest::STATUS_CONFIRMED]);
        }

        // Sincronizar el estado de la invitación
        $this->syncInvitationStatus($invitation);

        return redirect()->route('events.invitations', ['event' => $event->id])
            ->with('success', 'Invitado confirmado exitosamente');
    }

    /**
     * Declinar QR individual de un invitado
     */
    public function decline(Event $event, Invitation $invitation, IndividualGuestQr $qr)
    {
        $user = Auth::user();

        // Verificar permisos
        if (!$user->isSuperAdmin() && !$user->isClient()) {
            return redirect()->route('events.invitations', ['event' => $event->id])
                ->with('error', 'No tienes permisos para realizar esta acción');
        }

        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->route('events.invitations', ['event' => $event->id])
                ->with('error', 'No tienes permisos para este evento');
        }

        // Declinar el QR
        $qr->update([
            'status' => IndividualGuestQr::STATUS_DECLINED,
            'declined_by' => $user->id,
            'declined_at' => now(),
        ]);

        // Actualizar el estado del invitado
        $guest = \App\Models\Guest::find($qr->guest_id);
        if ($guest) {
            $guest->update(['status' => \App\Models\Guest::STATUS_REJECTED]);
        }

        // Sincronizar el estado de la invitación
        $this->syncInvitationStatus($invitation);

        return redirect()->route('events.invitations', ['event' => $event->id])
            ->with('success', 'Invitado rechazado exitosamente');
    }

    /**
     * Sincronizar el estado de la invitación basado en los estados de los invitados
     */
    private function syncInvitationStatus(Invitation $invitation): void
    {
        $umbrellaGuest = $invitation->guests()->where('is_umbrella_guest', true)->first();
        
        if (!$umbrellaGuest) {
            return;
        }

        // Si el invitado paraguas está rechazado, toda la invitación se rechaza
        if ($umbrellaGuest->status === \App\Models\Guest::STATUS_REJECTED) {
            $invitation->update(['status' => Invitation::STATUS_DECLINED]);
            return;
        }

        // Si el invitado paraguas está confirmado, verificar el resto
        if ($umbrellaGuest->status === \App\Models\Guest::STATUS_CONFIRMED) {
            $allGuests = $invitation->guests;
            $allConfirmed = $allGuests->every(function ($guest) {
                return $guest->status === \App\Models\Guest::STATUS_CONFIRMED;
            });

            if ($allConfirmed) {
                $invitation->update(['status' => Invitation::STATUS_CONFIRMED]);
            } else {
                $invitation->update(['status' => Invitation::STATUS_APPROVED]);
            }
        }
    }
}
