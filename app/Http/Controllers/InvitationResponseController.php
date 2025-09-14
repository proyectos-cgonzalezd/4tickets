<?php

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\Guest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InvitationResponseController extends Controller
{
    /**
     * Aceptar una invitación
     */
    public function accept($qrCode)
    {
        try {
            DB::beginTransaction();
            
            $invitation = Invitation::where('qr_code', $qrCode)->firstOrFail();
            
            // Obtener el invitado paraguas
            $umbrellaGuest = $invitation->guests()->where('is_umbrella_guest', true)->first();
            
            if (!$umbrellaGuest) {
                throw new \Exception('No se encontró el invitado principal');
            }
            
            // SOLO actualizar estado del invitado paraguas
            $umbrellaGuest->update(['status' => Guest::STATUS_CONFIRMED]);
            
            // NO actualizar invitados adicionales - cada uno debe confirmar individualmente
            
            // Actualizar estado de la invitación
            $invitation->update(['status' => 'confirmada']);
            
            // Generar ticket si no existe
            if (!$invitation->ticket) {
                $ticketCode = 'TKT-' . strtoupper(uniqid());
                $qrCode = 'QR-' . strtoupper(uniqid());
                $invitation->ticket()->create([
                    'ticket_code' => $ticketCode,
                    'qr_code' => $qrCode,
                    'status' => 'active',
                    'zone' => $umbrellaGuest->zone ?? 'General',
                    'row_number' => $umbrellaGuest->row_number,
                    'seat_number' => $umbrellaGuest->seat_number,
                    'rate_type' => 'general'
                ]);
            }
            
            DB::commit();
            
            return view('invitation-response', [
                'status' => 'accepted',
                'invitation' => $invitation->fresh(),
                'event' => $invitation->event,
                'message' => '¡Gracias por confirmar tu asistencia!',
                'submessage' => 'Tu invitación ha sido confirmada exitosamente. Recibirás un ticket PDF por email.'
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            // Log del error para debugging
            \Log::error('Error en accept invitation: ' . $e->getMessage(), [
                'qr_code' => $qrCode,
                'line' => $e->getLine(),
                'file' => $e->getFile()
            ]);
            
            // Si no se encuentra la invitación, mostrar página de error amigable
            if ($e instanceof \Illuminate\Database\Eloquent\ModelNotFoundException) {
                return view('invitation-response', [
                    'status' => 'error',
                    'message' => 'Invitación no encontrada',
                    'submessage' => 'El enlace de invitación no es válido o ha expirado. Por favor, verifica el enlace o contacta al organizador del evento.'
                ]);
            }
            
            return view('invitation-response', [
                'status' => 'error',
                'message' => 'Error al procesar la invitación',
                'submessage' => 'No se pudo confirmar tu asistencia. Por favor, contacta al organizador. Error: ' . $e->getMessage()
            ]);
        }
    }
    
    /**
     * Rechazar una invitación
     */
    public function reject($qrCode)
    {
        try {
            DB::beginTransaction();
            
            $invitation = Invitation::where('qr_code', $qrCode)->firstOrFail();
            
            // Obtener el invitado paraguas
            $umbrellaGuest = $invitation->guests()->where('is_umbrella_guest', true)->first();
            
            if (!$umbrellaGuest) {
                throw new \Exception('No se encontró el invitado principal');
            }
            
            // SOLO actualizar estado del invitado paraguas
            $umbrellaGuest->update(['status' => Guest::STATUS_REJECTED]);
            
            // NO actualizar invitados adicionales - cada uno debe confirmar individualmente
            
            // Actualizar estado de la invitación
            $invitation->update(['status' => 'declinada']);
            
            DB::commit();
            
            return view('invitation-response', [
                'status' => 'rejected',
                'invitation' => $invitation,
                'event' => $invitation->event,
                'message' => 'Invitación rechazada',
                'submessage' => 'Lamentamos que no puedas acompañarnos. ¡Esperamos verte en futuros eventos!'
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            
            // Si no se encuentra la invitación, mostrar página de error amigable
            if ($e instanceof \Illuminate\Database\Eloquent\ModelNotFoundException) {
                return view('invitation-response', [
                    'status' => 'error',
                    'message' => 'Invitación no encontrada',
                    'submessage' => 'El enlace de invitación no es válido o ha expirado. Por favor, verifica el enlace o contacta al organizador del evento.'
                ]);
            }
            
            return view('invitation-response', [
                'status' => 'error',
                'message' => 'Error al procesar la invitación',
                'submessage' => 'No se pudo procesar tu respuesta. Por favor, contacta al organizador.'
            ]);
        }
    }
}
