import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';

interface Zone {
    id: number;
    name: string;
    description?: string;
    capacity: number;
    price?: number;
    is_active: boolean;
    seats_count?: number;
    available_seats_count?: number;
    reserved_seats_count?: number;
}

interface ZoneListProps {
    zones: Zone[];
    onEdit: (zone: Zone) => void;
    onManageSeats: (zone: Zone) => void;
}

export default function ZoneList({ zones, onEdit, onManageSeats }: ZoneListProps) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [zoneToDelete, setZoneToDelete] = useState<Zone | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeleteClick = (zone: Zone) => {
        setZoneToDelete(zone);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = () => {
        if (!zoneToDelete) return;

        setIsDeleting(true);
        router.delete(`/zones/${zoneToDelete.id}`, {
            onSuccess: () => {
                setShowDeleteModal(false);
                setZoneToDelete(null);
                setIsDeleting(false);
            },
            onError: () => {
                setIsDeleting(false);
            },
        });
    };

    const handleGenerateSeats = (zone: Zone) => {
        // Verificar si la zona ya está a capacidad máxima (todas las butacas)
        if (zone.seats_count && zone.seats_count >= zone.capacity) {
            alert(`La zona "${zone.name}" ya está a su capacidad máxima (${zone.capacity} butacas). No se pueden generar más butacas.`);
            return;
        }

        // Auto-generate seats for this zone using default configuration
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
                // Success message will be shown automatically
            },
            onError: (errors) => {
                console.error('Error generating seats:', errors);
                alert('Error al generar butacas automáticamente.');
            }
        });
    };

    if (zones.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="mx-auto h-24 w-24 text-gray-400">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                </div>
                <h3 className="mt-4 text-lg font-medium text-gray-900">No hay zonas</h3>
                <p className="mt-2 text-gray-500">Este recinto aún no tiene zonas configuradas.</p>
            </div>
        );
    }

    return (
        <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {zones.map((zone) => (
                    <div key={zone.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
                        <div className="p-6">
                            {/* Header */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                        {zone.name}
                                    </h3>
                                    {zone.description && (
                                        <p className="text-sm text-gray-600 mb-2">
                                            {zone.description}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center">
                                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                        zone.is_active 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {zone.is_active ? 'Activa' : 'Inactiva'}
                                    </span>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-3 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                                <div className="text-center">
                                    <div className="text-xl font-bold text-indigo-600">
                                        {zone.capacity.toLocaleString()}
                                    </div>
                                    <div className="text-xs text-gray-500">Capacidad</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-xl font-bold text-green-600">
                                        {zone.available_seats_count || 0}
                                    </div>
                                    <div className="text-xs text-gray-500">Disponibles</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-xl font-bold text-red-600">
                                        {zone.reserved_seats_count || 0}
                                    </div>
                                    <div className="text-xs text-gray-500">Reservadas</div>
                                </div>
                            </div>

                            {/* Price */}
                            {zone.price && zone.price > 0 && (
                                <div className="mb-4 p-2 bg-green-50 rounded-lg text-center">
                                    <span className="text-lg font-bold text-green-700">
                                        S/ {Number(zone.price).toFixed(2)}
                                    </span>
                                    <div className="text-xs text-green-600">por entrada</div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => onEdit(zone)}
                                    title="Editar zona"
                                    className="p-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => handleDeleteClick(zone)}
                                    title="Eliminar zona permanentemente"
                                    className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => onManageSeats(zone)}
                                    title="Gestionar butacas de la zona"
                                    className="flex-1 inline-flex items-center justify-center px-2 py-2 text-xs font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                                >
                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                    Gestionar Butacas
                                </button>
                            </div>

                            {/* Seats count */}
                            <div className="mt-3 pt-3 border-t border-gray-100">
                                <p className="text-xs text-gray-500">
                                    Butacas creadas: {zone.seats_count || 0} de {zone.capacity}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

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
                            Eliminar Zona
                        </h3>
                        <p className="text-sm text-gray-500 mb-6">
                            ¿Estás seguro de que deseas eliminar la zona <strong>{zoneToDelete?.name}</strong>? 
                            Esta acción eliminará todas las butacas asociadas y no se puede deshacer.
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
        </>
    );
}
