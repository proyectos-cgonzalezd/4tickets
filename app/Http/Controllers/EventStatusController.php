<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

class EventStatusController extends Controller
{
    /**
     * Cambiar estado de un evento
     */
    public function changeStatus(Request $request, Event $event): RedirectResponse
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->route('events')->with('error', 'No autorizado');
        }

        $request->validate([
            'status' => 'required|string|in:' . implode(',', Event::VALID_STATUSES)
        ]);

        $newStatus = $request->input('status');

        // Verificar si la transición es válida
        if (!$event->canTransitionTo($newStatus)) {
            return redirect()->back()->with('error', 
                "No se puede cambiar de '{$event->status_label}' a '" . 
                $this->getStatusLabel($newStatus) . "'"
            );
        }

        // Realizar el cambio de estado
        if ($event->changeStatus($newStatus)) {
            $message = "Evento cambiado a '{$this->getStatusLabel($newStatus)}' exitosamente";
            return redirect()->back()->with('success', $message);
        }

        return redirect()->back()->with('error', 'Error al cambiar el estado del evento');
    }

    /**
     * Publicar evento
     */
    public function publish(Event $event): RedirectResponse
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->route('events')->with('error', 'No autorizado');
        }

        if ($event->publish()) {
            return redirect()->back()->with('success', 'Evento publicado exitosamente');
        }

        return redirect()->back()->with('error', 'No se puede publicar este evento');
    }

    /**
     * Finalizar evento
     */
    public function finish(Event $event): RedirectResponse
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->route('events')->with('error', 'No autorizado');
        }

        if ($event->finish()) {
            return redirect()->back()->with('success', 'Evento finalizado exitosamente');
        }

        return redirect()->back()->with('error', 'No se puede finalizar este evento');
    }

    /**
     * Cancelar evento
     */
    public function cancel(Event $event): RedirectResponse
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return redirect()->route('events')->with('error', 'No autorizado');
        }

        if ($event->cancel()) {
            return redirect()->back()->with('success', 'Evento cancelado exitosamente');
        }

        return redirect()->back()->with('error', 'No se puede cancelar este evento');
    }

    /**
     * Obtener estados disponibles para un evento
     */
    public function getAvailableTransitions(Event $event)
    {
        $user = Auth::user();

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $transitions = $event->getAvailableTransitions();
        $transitionsWithLabels = [];

        foreach ($transitions as $status) {
            $transitionsWithLabels[] = [
                'value' => $status,
                'label' => $this->getStatusLabel($status)
            ];
        }

        return response()->json([
            'current_status' => [
                'value' => $event->status,
                'label' => $event->status_label
            ],
            'available_transitions' => $transitionsWithLabels
        ]);
    }

    /**
     * Obtener etiqueta legible del estado
     */
    private function getStatusLabel(string $status): string
    {
        return match($status) {
            Event::STATUS_DRAFT => 'Borrador',
            Event::STATUS_PUBLISHED => 'Publicado',
            Event::STATUS_FINISHED => 'Finalizado',
            Event::STATUS_CANCELLED => 'Cancelado',
            default => 'Desconocido'
        };
    }
}
