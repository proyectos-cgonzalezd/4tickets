<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Guest;
use App\Models\Invitation;
use App\Models\IndividualGuestQr;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class InvitationEditController extends Controller
{
    /**
     * Update the specified invitation.
     */
    public function update(Event $event, Invitation $invitation, Request $request)
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->role !== 'super_admin' && $user->role !== 'client' && $event->user_id !== $user->id) {
            return redirect()->route('events.invitations', ['event' => $event->id])
                ->with('error', 'No tienes permisos para editar esta invitación');
        }

        // Verificar si la invitación es editable
        if (!$invitation->is_editable || $invitation->status === Invitation::STATUS_CONFIRMED) {
            return redirect()->route('events.invitations', ['event' => $event->id])
                ->with('error', 'Esta invitación ya no puede ser editada');
        }

        // Validar datos
        $request->validate([
            'guest_name' => 'required|string|max:255',
            'guest_email' => 'required|email|max:255',
            'guest_phone' => 'nullable|string|max:20',
            'guest_zone' => 'nullable|string|max:50',
            'guest_row' => 'nullable|string|max:10',
            'guest_seat' => 'nullable|string|max:10',
            'additional_guests' => 'nullable|array',
            'additional_guests.*.name' => 'required|string|max:255',
            'additional_guests.*.email' => 'required|email|max:255',
            'additional_guests.*.phone' => 'nullable|string|max:20',
            'additional_guests.*.zone' => 'nullable|string|max:50',
            'additional_guests.*.row_number' => 'nullable|string|max:10',
            'additional_guests.*.seat_number' => 'nullable|string|max:10',
        ]);

        // Actualizar el invitado paraguas
        $umbrellaGuest = $invitation->guests()->where('is_umbrella_guest', true)->first();
        if ($umbrellaGuest) {
            $umbrellaGuest->update([
                'name' => $request->guest_name,
                'email' => $request->guest_email,
                'phone' => $request->guest_phone,
                'zone' => $request->guest_zone,
                'row_number' => $request->guest_row,
                'seat_number' => $request->guest_seat,
            ]);
        }

        // Obtener IDs de invitados que vienen del frontend
        $submittedGuestIds = collect($request->additional_guests ?? [])
            ->filter(function($guest) { return isset($guest['id']) && !empty($guest['id']); })
            ->pluck('id')
            ->toArray();
        
        // Eliminar invitados que ya no están en la lista (fueron removidos del frontend)
        if (!empty($submittedGuestIds)) {
            $invitation->guests()
                ->where('is_umbrella_guest', false)
                ->whereNotIn('id', $submittedGuestIds)
                ->delete();
        } else {
            // Si no hay IDs enviados, eliminar todos los invitados adicionales existentes
            $invitation->guests()->where('is_umbrella_guest', false)->delete();
        }

        // Actualizar o crear invitados adicionales
        if (!empty($request->additional_guests)) {
            $umbrellaGuest = $invitation->guests()->where('is_umbrella_guest', true)->first();
            
            foreach ($request->additional_guests as $guestData) {
                // Si tiene ID, es un registro existente - hacer UPDATE
                if (isset($guestData['id']) && !empty($guestData['id'])) {
                    $existingGuest = Guest::find($guestData['id']);
                    if ($existingGuest && $existingGuest->invitation_id == $invitation->id) {
                        $existingGuest->update([
                            'name' => $guestData['name'],
                            'email' => $guestData['email'],
                            'phone' => $guestData['phone'] ?? null,
                            'zone' => $guestData['zone'] ?? null,
                            'seat_number' => $guestData['seat_number'] ?? null,
                            'row_number' => $guestData['row_number'] ?? null,
                            // NO actualizar status ni qr_code para preservar confirmaciones
                        ]);
                    }
                } else {
                    // Sin ID = nuevo registro - hacer INSERT
                    $newGuest = Guest::create([
                        'invitation_id' => $invitation->id,
                        'parent_guest_id' => $umbrellaGuest->id,
                        'name' => $guestData['name'],
                        'email' => $guestData['email'],
                        'phone' => $guestData['phone'] ?? null,
                        'zone' => $guestData['zone'] ?? null,
                        'seat_number' => $guestData['seat_number'] ?? null,
                        'row_number' => $guestData['row_number'] ?? null,
                        'umbrella_code' => $umbrellaGuest->umbrella_code, // Asociar al mismo código paraguas
                        'is_umbrella_guest' => false,
                        'status' => Guest::STATUS_PENDING,
                        // qr_code se genera automáticamente en el modelo
                    ]);
                    
                    // Crear registro QR individual para que aparezcan los botones
                    \App\Models\IndividualGuestQr::create([
                        'invitation_id' => $invitation->id,
                        'guest_type' => \App\Models\IndividualGuestQr::GUEST_TYPE_ADDITIONAL,
                        'guest_id' => $newGuest->id,
                        'qr_code' => \App\Models\IndividualGuestQr::generateUniqueQrCode(),
                        'status' => \App\Models\IndividualGuestQr::STATUS_PENDING,
                    ]);
                }
            }
        }

        return redirect()->route('events.invitations', ['event' => $event->id])
            ->with('success', 'Invitación actualizada exitosamente');
    }
}
