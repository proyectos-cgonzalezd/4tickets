import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';

interface Seat {
    id: number;
    zone_id: number;
    row: string;
    number: number;
    is_reserved: boolean;
    is_active: boolean;
    zone: {
        id: number;
        name: string;
        color: string;
    };
}

interface Zone {
    id: number;
    name: string;
    color: string;
    seats: Seat[];
}

interface SeatSelectorProps {
    eventId: number;
    ticketTypeId: number;
    invitationId?: number;
    onSeatSelected?: (seat: Seat) => void;
    selectedSeatId?: number;
}

const SeatSelector: React.FC<SeatSelectorProps> = ({
    eventId,
    ticketTypeId,
    invitationId,
    onSeatSelected,
    selectedSeatId
}) => {
    const [zones, setZones] = useState<Zone[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);

    useEffect(() => {
        fetchAvailableSeats();
    }, [ticketTypeId]);

    const fetchAvailableSeats = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/ticket-types/${ticketTypeId}/available-seats`);
            const data = await response.json();
            
            if (data.success) {
                setZones(data.zones);
            }
        } catch (error) {
            console.error('Error fetching seats:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSeatClick = (seat: Seat) => {
        if (seat.is_reserved || !seat.is_active) {
            return;
        }

        setSelectedSeat(seat);
        if (onSeatSelected) {
            onSeatSelected(seat);
        }
    };

    const assignSeat = async (seatId: number) => {
        if (!invitationId) return;

        try {
            const response = await fetch(`/api/invitations/${invitationId}/assign-seat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
                },
                body: JSON.stringify({ seat_id: seatId })
            });

            const data = await response.json();
            
            if (data.success) {
                router.reload();
            } else {
                alert(data.message || 'Error al asignar butaca');
            }
        } catch (error) {
            console.error('Error assigning seat:', error);
            alert('Error al asignar butaca');
        }
    };

    const getSeatColor = (seat: Seat) => {
        if (seat.id === selectedSeatId) {
            return 'bg-green-500 text-white';
        }
        if (seat.id === selectedSeat?.id) {
            return 'bg-blue-500 text-white';
        }
        if (seat.is_reserved || !seat.is_active) {
            return 'bg-gray-400 text-gray-600 cursor-not-allowed';
        }
        return 'bg-white border-2 border-gray-300 hover:border-blue-500 cursor-pointer';
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Seleccionar Butaca</h3>
                {selectedSeat && invitationId && (
                    <button
                        onClick={() => assignSeat(selectedSeat.id)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Asignar Butaca {selectedSeat.row}-{selectedSeat.number}
                    </button>
                )}
            </div>

            {/* Leyenda */}
            <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center">
                    <div className="w-4 h-4 bg-white border-2 border-gray-300 rounded mr-2"></div>
                    <span>Disponible</span>
                </div>
                <div className="flex items-center">
                    <div className="w-4 h-4 bg-gray-400 rounded mr-2"></div>
                    <span>Ocupada</span>
                </div>
                <div className="flex items-center">
                    <div className="w-4 h-4 bg-blue-500 rounded mr-2"></div>
                    <span>Seleccionada</span>
                </div>
                <div className="flex items-center">
                    <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
                    <span>Asignada</span>
                </div>
            </div>

            {/* Mapa de butacas por zona */}
            <div className="space-y-8">
                {zones.map((zone) => (
                    <div key={zone.id} className="border rounded-lg p-4">
                        <h4 className="text-md font-medium mb-4" style={{ color: zone.color }}>
                            {zone.name}
                        </h4>
                        
                        {/* Agrupar butacas por fila */}
                        {Object.entries(
                            zone.seats.reduce((acc, seat) => {
                                const row = seat.row || 'Sin fila';
                                if (!acc[row]) acc[row] = [];
                                acc[row].push(seat);
                                return acc;
                            }, {} as Record<string, Seat[]>)
                        ).map(([row, seats]) => (
                            <div key={row} className="mb-3">
                                <div className="flex items-center mb-2">
                                    <span className="text-sm font-medium text-gray-600 w-16">
                                        Fila {row}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {seats
                                        .sort((a, b) => a.number - b.number)
                                        .map((seat) => (
                                            <button
                                                key={seat.id}
                                                onClick={() => handleSeatClick(seat)}
                                                disabled={seat.is_reserved || !seat.is_active}
                                                className={`
                                                    w-10 h-10 text-xs font-medium rounded
                                                    ${getSeatColor(seat)}
                                                    transition-colors duration-200
                                                `}
                                                title={`Butaca ${seat.row}-${seat.number} ${
                                                    seat.is_reserved ? '(Ocupada)' : '(Disponible)'
                                                }`}
                                            >
                                                {seat.number}
                                            </button>
                                        ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>

            {zones.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                    No hay butacas disponibles para este tipo de entrada
                </div>
            )}
        </div>
    );
};

export default SeatSelector;
