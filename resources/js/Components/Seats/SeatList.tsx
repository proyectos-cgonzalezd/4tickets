import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';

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
    description?: string;
    capacity: number;
    color: string;
    is_active: boolean;
    venue: {
        id: number;
        name: string;
    };
}

interface SeatListProps {
    seats: Seat[];
    zone: Zone;
    onEdit: (seat: Seat) => void;
    seatMap: any[];
}

export default function SeatList({ seats, zone, onEdit, seatMap }: SeatListProps) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [seatToDelete, setSeatToDelete] = useState<Seat | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

    const handleDeleteClick = (seat: Seat) => {
        setSeatToDelete(seat);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = () => {
        if (!seatToDelete) return;

        setIsDeleting(true);
        router.delete(`/seats/${seatToDelete.id}`, {
            onSuccess: () => {
                setShowDeleteModal(false);
                setSeatToDelete(null);
                setIsDeleting(false);
            },
            onError: () => {
                setIsDeleting(false);
            },
        });
    };

    const handleToggleReservation = (seat: Seat) => {
        router.patch(`/seats/${seat.id}/toggle-reservation`);
    };

    const handleGenerateSeats = () => {
        // Generar configuración automática de filas basada en la capacidad de la zona
        const seatsPerRow = 20; // Aumentado de 10 a 20 butacas por fila
        const numberOfRows = Math.ceil(zone.capacity / seatsPerRow);
        
        const rows = [];
        for (let i = 1; i <= numberOfRows; i++) {
            let rowName;
            if (i <= 26) {
                // A-Z para las primeras 26 filas
                rowName = String.fromCharCode(64 + i);
            } else {
                // A1, B1, C1... para filas después de Z
                const letterIndex = ((i - 27) % 26) + 1;
                const numberSuffix = Math.floor((i - 27) / 26) + 1;
                rowName = String.fromCharCode(64 + letterIndex) + numberSuffix;
            }
            
            const seatsInThisRow = i === numberOfRows 
                ? zone.capacity - ((numberOfRows - 1) * seatsPerRow)
                : seatsPerRow;
            
            if (seatsInThisRow > 0) {
                rows.push({
                    name: rowName,
                    seats_count: seatsInThisRow
                });
            }
        }

        router.post(`/zones/${zone.id}/generate-seats`, { rows }, {
            onSuccess: () => {
                // Page will reload with updated data
            },
            onError: (errors) => {
                console.error('Error generating seats:', errors);
                alert('Error al generar butacas automáticamente.');
            }
        });
    };

    // Group seats by row for map view
    const seatsByRow = seats.reduce((acc, seat) => {
        const row = seat.row || 'Sin fila';
        if (!acc[row]) acc[row] = [];
        acc[row].push(seat);
        return acc;
    }, {} as Record<string, Seat[]>);

    const getSeatColor = (seat: Seat) => {
        if (!seat.is_active) return 'bg-gray-300 text-gray-500';
        if (seat.is_reserved) return 'bg-red-500 text-white';
        return 'bg-green-500 text-white hover:bg-green-600';
    };

    return (
        <div className="space-y-6">
            {/* Header with controls */}
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                        Butacas de {zone.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {seats.length} butacas de {zone.capacity} capacidad máxima
                    </p>
                </div>
                
                <div className="flex items-center space-x-4">
                    {seats.length === 0 && (
                        <SecondaryButton onClick={handleGenerateSeats}>
                            Generar Butacas Automáticamente
                        </SecondaryButton>
                    )}
                    
                    <div className="flex rounded-md shadow-sm">
                        <button
                            onClick={() => setViewMode('map')}
                            className={`px-4 py-2 text-sm font-medium rounded-l-md border ${
                                viewMode === 'map'
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                            Mapa
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`px-4 py-2 text-sm font-medium rounded-r-md border-t border-r border-b ${
                                viewMode === 'list'
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                            Lista
                        </button>
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div className="flex items-center space-x-6 text-sm">
                <div className="flex items-center">
                    <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
                    <span>Disponible</span>
                </div>
                <div className="flex items-center">
                    <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
                    <span>Reservada</span>
                </div>
                <div className="flex items-center">
                    <div className="w-4 h-4 bg-gray-300 rounded mr-2"></div>
                    <span>Inactiva</span>
                </div>
            </div>

            {/* Content based on view mode */}
            {viewMode === 'map' ? (
                /* Map View */
                <div className="space-y-6">
                    {Object.keys(seatsByRow).length === 0 ? (
                        <div className="text-center py-12">
                            <div className="mx-auto h-24 w-24 text-gray-400">
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                </svg>
                            </div>
                            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">No hay butacas</h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Comienza creando butacas para esta zona.
                            </p>
                        </div>
                    ) : (
                        Object.entries(seatsByRow)
                            .sort(([a], [b]) => a.localeCompare(b))
                            .map(([row, rowSeats]) => (
                                <div key={row} className="border rounded-lg p-4">
                                    <h4 className="text-md font-medium mb-4 text-gray-900 dark:text-gray-100">
                                        Fila {row}
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {rowSeats
                                            .sort((a, b) => a.number - b.number)
                                            .map((seat) => (
                                                <button
                                                    key={seat.id}
                                                    onClick={() => onEdit(seat)}
                                                    className={`
                                                        w-12 h-12 text-xs font-medium rounded transition-colors
                                                        ${getSeatColor(seat)}
                                                    `}
                                                    title={`Butaca ${seat.number} - ${seat.is_reserved ? 'Reservada' : 'Disponible'}`}
                                                >
                                                    {seat.number}
                                                </button>
                                            ))}
                                    </div>
                                </div>
                            ))
                    )}
                </div>
            ) : (
                /* List View */
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-600">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Butaca
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Fila
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Estado
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                            {seats.map((seat) => (
                                <tr key={seat.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                                        {seat.number}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        {seat.row || 'Sin fila'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                            !seat.is_active 
                                                ? 'bg-gray-100 text-gray-800' 
                                                : seat.is_reserved 
                                                    ? 'bg-red-100 text-red-800' 
                                                    : 'bg-green-100 text-green-800'
                                        }`}>
                                            {!seat.is_active ? 'Inactiva' : seat.is_reserved ? 'Reservada' : 'Disponible'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                        <button
                                            onClick={() => onEdit(seat)}
                                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                                        >
                                            Editar
                                        </button>
                                        <button
                                            onClick={() => handleToggleReservation(seat)}
                                            className="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300"
                                        >
                                            {seat.is_reserved ? 'Liberar' : 'Reservar'}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteClick(seat)}
                                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Delete Modal */}
            <Modal show={showDeleteModal} onClose={() => setShowDeleteModal(false)}>
                <div className="p-6">
                    <div className="flex items-center mb-4">
                        <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                            <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                        </div>
                    </div>
                    <div className="text-center">
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Eliminar Butaca
                        </h3>
                        <p className="text-sm text-gray-500 mb-6">
                            ¿Estás seguro de que deseas eliminar la butaca <strong>{seatToDelete?.number}</strong> de la fila <strong>{seatToDelete?.row}</strong>? 
                            Esta acción no se puede deshacer.
                        </p>
                        <div className="flex justify-center space-x-4">
                            <SecondaryButton
                                onClick={() => setShowDeleteModal(false)}
                                disabled={isDeleting}
                            >
                                Cancelar
                            </SecondaryButton>
                            <DangerButton
                                onClick={handleDeleteConfirm}
                                disabled={isDeleting}
                            >
                                {isDeleting ? 'Eliminando...' : 'Eliminar'}
                            </DangerButton>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
