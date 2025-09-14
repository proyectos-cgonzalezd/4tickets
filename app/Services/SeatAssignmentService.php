<?php

namespace App\Services;

use App\Models\Event;
use App\Models\Invitation;
use App\Models\TicketType;
use App\Models\Seat;
use App\Models\Zone;
use Illuminate\Support\Collection;

class SeatAssignmentService
{
    /**
     * Asignar butacas automáticamente a una invitación
     */
    public function assignSeatsToInvitation(Invitation $invitation): bool
    {
        $ticketType = $invitation->ticketType;
        $event = $invitation->event;
        $guestCount = $invitation->guests()->count();

        if (!$ticketType || !$event->venue) {
            return false;
        }

        // Obtener zonas permitidas para este tipo de entrada
        $allowedZones = $this->getAllowedZones($ticketType, $event);
        
        if ($allowedZones->isEmpty()) {
            return false;
        }

        // Buscar butacas disponibles
        $availableSeats = $this->findAvailableSeats($allowedZones, $guestCount);
        
        if ($availableSeats->count() < $guestCount) {
            return false;
        }

        // Asignar las butacas
        return $this->assignSeats($invitation, $availableSeats->take($guestCount));
    }

    /**
     * Asignar butaca específica a una invitación
     */
    public function assignSpecificSeat(Invitation $invitation, Seat $seat): bool
    {
        $ticketType = $invitation->ticketType;
        
        if (!$seat->isAvailable()) {
            return false;
        }

        // Verificar restricciones de zona
        if (!$this->isSeatAllowedForTicketType($seat, $ticketType)) {
            return false;
        }

        // Asignar la butaca
        $seat->reserve();
        $invitation->update(['seat_id' => $seat->id]);
        
        return true;
    }

    /**
     * Liberar butacas de una invitación
     */
    public function releaseSeatsFromInvitation(Invitation $invitation): bool
    {
        if ($invitation->seat) {
            $invitation->seat->release();
            $invitation->update(['seat_id' => null]);
        }

        // Liberar butacas de invitados adicionales si las hubiera
        $invitation->guests()->whereNotNull('seat_id')->each(function ($guest) {
            if ($guest->seat) {
                $guest->seat->release();
                $guest->update(['seat_id' => null]);
            }
        });

        return true;
    }

    /**
     * Obtener zonas permitidas para un tipo de entrada
     */
    private function getAllowedZones(TicketType $ticketType, Event $event): Collection
    {
        $venue = $event->venue;
        
        if (!$venue) {
            return collect();
        }

        $zones = $venue->zones()->active();

        // Si el tipo de entrada tiene restricciones de zona
        if ($ticketType->zone_restrictions && count($ticketType->zone_restrictions) > 0) {
            $zones = $zones->whereIn('name', $ticketType->zone_restrictions);
        }

        return $zones->get();
    }

    /**
     * Buscar butacas disponibles en las zonas permitidas
     */
    private function findAvailableSeats(Collection $zones, int $count): Collection
    {
        $availableSeats = collect();

        foreach ($zones as $zone) {
            $zoneSeats = $zone->seats()
                ->available()
                ->orderBy('row')
                ->orderBy('number')
                ->limit($count - $availableSeats->count())
                ->get();

            $availableSeats = $availableSeats->concat($zoneSeats);

            if ($availableSeats->count() >= $count) {
                break;
            }
        }

        return $availableSeats;
    }

    /**
     * Asignar butacas a una invitación
     */
    private function assignSeats(Invitation $invitation, Collection $seats): bool
    {
        $guests = $invitation->guests()->orderBy('is_umbrella_guest', 'desc')->get();
        
        foreach ($guests as $index => $guest) {
            if (isset($seats[$index])) {
                $seat = $seats[$index];
                $seat->reserve();
                
                if ($guest->is_umbrella_guest) {
                    // Asignar al invitado principal y a la invitación
                    $invitation->update(['seat_id' => $seat->id]);
                }
                
                // Asignar al invitado específico
                $guest->update(['seat_id' => $seat->id]);
            }
        }

        return true;
    }

    /**
     * Verificar si una butaca está permitida para un tipo de entrada
     */
    private function isSeatAllowedForTicketType(Seat $seat, TicketType $ticketType): bool
    {
        // Si no hay restricciones de zona, cualquier butaca es válida
        if (!$ticketType->zone_restrictions || count($ticketType->zone_restrictions) === 0) {
            return true;
        }

        // Verificar si la zona de la butaca está en las restricciones
        return in_array($seat->zone->name, $ticketType->zone_restrictions);
    }

    /**
     * Obtener butacas disponibles para un tipo de entrada
     */
    public function getAvailableSeatsForTicketType(TicketType $ticketType): Collection
    {
        $event = $ticketType->event;
        $allowedZones = $this->getAllowedZones($ticketType, $event);
        
        if ($allowedZones->isEmpty()) {
            return collect();
        }

        $availableSeats = collect();
        
        foreach ($allowedZones as $zone) {
            $zoneSeats = $zone->seats()
                ->available()
                ->with('zone')
                ->orderBy('row')
                ->orderBy('number')
                ->get();
                
            $availableSeats = $availableSeats->concat($zoneSeats);
        }

        return $availableSeats;
    }

    /**
     * Buscar butacas consecutivas
     */
    public function findConsecutiveSeats(Collection $zones, int $count): Collection
    {
        foreach ($zones as $zone) {
            $seats = $zone->seats()
                ->available()
                ->orderBy('row')
                ->orderBy('number')
                ->get()
                ->groupBy('row');

            foreach ($seats as $row => $rowSeats) {
                $consecutive = $this->findConsecutiveInRow($rowSeats, $count);
                if ($consecutive->count() >= $count) {
                    return $consecutive->take($count);
                }
            }
        }

        return collect();
    }

    /**
     * Buscar butacas consecutivas en una fila
     */
    private function findConsecutiveInRow(Collection $seats, int $count): Collection
    {
        $consecutive = collect();
        $lastNumber = null;

        foreach ($seats->sortBy('number') as $seat) {
            if ($lastNumber === null || $seat->number === $lastNumber + 1) {
                $consecutive->push($seat);
                $lastNumber = $seat->number;
                
                if ($consecutive->count() >= $count) {
                    return $consecutive;
                }
            } else {
                $consecutive = collect([$seat]);
                $lastNumber = $seat->number;
            }
        }

        return $consecutive;
    }
}
