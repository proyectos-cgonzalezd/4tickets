import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';

interface TicketType {
    id: number;
    name: string;
    description?: string;
    price: number;
    max_quantity?: number;
    current_quantity: number;
    is_active: boolean;
    zone_restrictions?: number[];
    available_quantity: number;
    occupancy_percentage: number;
    is_sold_out: boolean;
}

interface Zone {
    id: number;
    name: string;
}

interface TicketTypeListProps {
    ticketTypes: TicketType[];
    zones: Zone[];
    onEdit: (ticketType: TicketType) => void;
    onView: (ticketType: TicketType) => void;
}

export default function TicketTypeList({ ticketTypes, zones, onEdit, onView }: TicketTypeListProps) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [typeToDelete, setTypeToDelete] = useState<TicketType | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeleteClick = (ticketType: TicketType) => {
        setTypeToDelete(ticketType);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = () => {
        if (!typeToDelete) return;

        setIsDeleting(true);
        router.delete(route('ticket-types.destroy', typeToDelete.id), {
            onSuccess: () => {
                setShowDeleteModal(false);
                setTypeToDelete(null);
                setIsDeleting(false);
            },
            onError: () => {
                setIsDeleting(false);
            },
        });
    };

    const handleToggleStatus = (ticketType: TicketType) => {
        router.patch(route('ticket-types.toggle-status', ticketType.id));
    };

    const getZoneNames = (zoneIds?: number[]) => {
        if (!zoneIds || zoneIds.length === 0) {
            return 'Todas las zonas';
        }
        
        const zoneNames = zoneIds
            .map(id => zones.find(zone => zone.id === id)?.name)
            .filter(Boolean);
        
        return zoneNames.length > 0 ? zoneNames.join(', ') : 'Zonas no válidas';
    };

    if (ticketTypes.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="mx-auto h-24 w-24 text-gray-400">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                </div>
                <h3 className="mt-4 text-lg font-medium text-gray-900">No hay tipos de entrada</h3>
                <p className="mt-2 text-gray-500">Este evento aún no tiene tipos de entrada configurados.</p>
            </div>
        );
    }

    return (
        <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {ticketTypes.map((ticketType) => (
                    <div key={ticketType.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
                        <div className="p-6">
                            {/* Header */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                        {ticketType.name}
                                    </h3>
                                    {ticketType.description && (
                                        <p className="text-sm text-gray-600 mb-2">
                                            {ticketType.description}
                                        </p>
                                    )}
                                </div>
                                <div className="flex flex-col items-end space-y-1">
                                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                        ticketType.is_active 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {ticketType.is_active ? 'Activo' : 'Inactivo'}
                                    </span>
                                    {ticketType.is_sold_out && (
                                        <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                                            Agotado
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Price */}
                            <div className="mb-4 p-3 bg-indigo-50 rounded-lg text-center">
                                <span className="text-2xl font-bold text-indigo-700">
                                    S/ {Number(ticketType.price).toFixed(2)}
                                </span>
                                <div className="text-xs text-indigo-600">por entrada</div>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                                <div className="text-center">
                                    <div className="text-lg font-bold text-blue-600">
                                        {ticketType.current_quantity}
                                    </div>
                                    <div className="text-xs text-gray-500">Vendidas</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-lg font-bold text-green-600">
                                        {ticketType.max_quantity ? ticketType.available_quantity : '∞'}
                                    </div>
                                    <div className="text-xs text-gray-500">Disponibles</div>
                                </div>
                            </div>

                            {/* Progress bar */}
                            {ticketType.max_quantity && (
                                <div className="mb-4">
                                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                                        <span>Progreso</span>
                                        <span>{ticketType.occupancy_percentage.toFixed(1)}%</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div 
                                            className={`h-2 rounded-full ${
                                                ticketType.occupancy_percentage >= 90 ? 'bg-red-500' :
                                                ticketType.occupancy_percentage >= 70 ? 'bg-yellow-500' :
                                                'bg-green-500'
                                            }`}
                                            style={{ width: `${Math.min(ticketType.occupancy_percentage, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}

                            {/* Zone restrictions */}
                            <div className="mb-4">
                                <span className="text-xs font-medium text-gray-700">Zonas permitidas:</span>
                                <p className="text-xs text-gray-600 mt-1">
                                    {getZoneNames(ticketType.zone_restrictions)}
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="space-y-2">
                                <div className="flex space-x-2">
                                    <SecondaryButton
                                        onClick={() => onView(ticketType)}
                                        className="flex-1 text-xs px-3 py-2"
                                    >
                                        Ver Detalle
                                    </SecondaryButton>
                                    <SecondaryButton
                                        onClick={() => onEdit(ticketType)}
                                        className="flex-1 text-xs px-3 py-2"
                                    >
                                        Editar
                                    </SecondaryButton>
                                </div>
                                
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => handleToggleStatus(ticketType)}
                                        className={`flex-1 px-3 py-2 text-xs rounded-md transition-colors ${
                                            ticketType.is_active
                                                ? 'text-red-600 hover:text-red-800 hover:bg-red-50'
                                                : 'text-green-600 hover:text-green-800 hover:bg-green-50'
                                        }`}
                                    >
                                        {ticketType.is_active ? 'Desactivar' : 'Activar'}
                                    </button>
                                    <button
                                        onClick={() => handleDeleteClick(ticketType)}
                                        className="px-3 py-2 text-xs text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </div>

                            {/* Limits info */}
                            <div className="mt-3 pt-3 border-t border-gray-100">
                                <p className="text-xs text-gray-500">
                                    {ticketType.max_quantity 
                                        ? `Límite: ${ticketType.max_quantity} entradas`
                                        : 'Sin límite de cantidad'
                                    }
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
                            Eliminar Tipo de Entrada
                        </h3>
                        <p className="text-sm text-gray-500 mb-6">
                            ¿Estás seguro de que deseas eliminar el tipo <strong>{typeToDelete?.name}</strong>? 
                            Esta acción no se puede deshacer.
                            {typeToDelete && typeToDelete.current_quantity && typeToDelete.current_quantity > 0 && (
                                <span className="block mt-2 text-red-600 font-medium">
                                    Atención: Este tipo tiene {typeToDelete.current_quantity} entradas vendidas.
                                </span>
                            )}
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
