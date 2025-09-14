<?php

namespace App\Http\Controllers;

use App\Models\Guest;
use App\Mail\IndividualGuestEmail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class GuestController extends Controller
{
    /**
     * Enviar email de invitación a un invitado individual
     */
    public function sendGuestEmail(Guest $guest)
    {
        try {
            // Verificar que el invitado tenga email
            if (!$guest->email) {
                return back()->with('error', 'El invitado no tiene email configurado.');
            }

            // Obtener el evento asociado
            $event = $guest->invitation->event;

            // Enviar el email usando el template individual
            Mail::to($guest->email)->send(new IndividualGuestEmail($guest, $event));

            return back()->with('success', 'Email enviado exitosamente a ' . $guest->name);

        } catch (\Exception $e) {
            \Log::error('Error al enviar email a invitado individual: ' . $e->getMessage(), [
                'guest_id' => $guest->id,
                'guest_email' => $guest->email
            ]);

            return back()->with('error', 'Error al enviar el email. Por favor, inténtalo de nuevo.');
        }
    }

    /**
     * Aceptar invitación individual
     */
    public function accept($qrCode)
    {
        try {
            $guest = Guest::where('qr_code', $qrCode)->firstOrFail();
            
            // Actualizar solo el estado de este invitado
            $guest->update(['status' => Guest::STATUS_CONFIRMED]);
            
            return view('invitation-response', [
                'status' => 'accepted',
                'guest' => $guest,
                'event' => $guest->invitation->event,
                'message' => '¡Gracias por confirmar tu asistencia!',
                'submessage' => 'Tu confirmación ha sido registrada exitosamente. El organizador será notificado.'
            ]);

        } catch (\Exception $e) {
            \Log::error('Error en accept guest: ' . $e->getMessage(), [
                'qr_code' => $qrCode
            ]);

            return view('invitation-response', [
                'status' => 'error',
                'message' => 'Invitación no encontrada',
                'submessage' => 'El enlace de invitación no es válido o ha expirado.'
            ]);
        }
    }

    /**
     * Rechazar invitación individual
     */
    public function reject($qrCode)
    {
        try {
            $guest = Guest::where('qr_code', $qrCode)->firstOrFail();
            
            // Actualizar solo el estado de este invitado
            $guest->update(['status' => Guest::STATUS_REJECTED]);
            
            return view('invitation-response', [
                'status' => 'rejected',
                'guest' => $guest,
                'event' => $guest->invitation->event,
                'message' => 'Invitación rechazada',
                'submessage' => 'Hemos registrado que no podrás asistir. Gracias por informarnos.'
            ]);

        } catch (\Exception $e) {
            \Log::error('Error en reject guest: ' . $e->getMessage(), [
                'qr_code' => $qrCode
            ]);

            return view('invitation-response', [
                'status' => 'error',
                'message' => 'Invitación no encontrada',
                'submessage' => 'El enlace de invitación no es válido o ha expirado.'
            ]);
        }
    }
}
