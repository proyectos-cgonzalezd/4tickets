import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';

interface Venue {
    id: number;
    name: string;
    address?: string;
    description?: string;
    capacity: number;
    is_active: boolean;
    zones_count?: number;
    total_seats?: number;
    created_at: string;
    updated_at: string;
}

interface VenueListProps {
    venues: Venue[];
    onEdit: (venue: Venue) => void;
    onView: (venue: Venue) => void;
}

export default function VenueList({ venues, onEdit, onView }: VenueListProps) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [venueToDelete, setVenueToDelete] = useState<Venue | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeleteClick = (venue: Venue) => {
        setVenueToDelete(venue);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = () => {
        if (!venueToDelete) return;

        setIsDeleting(true);
        router.delete(route('venues.destroy', venueToDelete.id), {
            onSuccess: () => {
                setShowDeleteModal(false);
                setVenueToDelete(null);
                setIsDeleting(false);
            },
            onError: () => {
                setIsDeleting(false);
            },
        });
    };

    const handleExport = (venue: Venue) => {
        window.open(route('venues.export', venue.id), '_blank');
    };

    if (venues.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="mx-auto h-24 w-24 text-gray-400">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H3m2 0h3M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                </div>
                <h3 className="mt-4 text-lg font-medium text-gray-900">No hay recintos</h3>
                <p className="mt-2 text-gray-500">Comienza creando tu primer recinto para organizar eventos.</p>
            </div>
        );
    }

    return (
        <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {venues.map((venue) => (
                    <div key={venue.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
                        <div className="p-6">
                            {/* Header */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                        {venue.name}
                                    </h3>
                                    {venue.address && (
                                        <p className="text-sm text-gray-600 mb-2">
                                            📍 {venue.address}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center">
                                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                        venue.is_active 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {venue.is_active ? 'Activo' : 'Inactivo'}
                                    </span>
                                </div>
                            </div>

                            {/* Description */}
                            {venue.description && (
                                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                                    {venue.description}
                                </p>
                            )}

                            {/* Stats */}
                            <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-indigo-600">
                                        {venue.capacity.toLocaleString()}
                                    </div>
                                    <div className="text-xs text-gray-500">Capacidad</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-green-600">
                                        {venue.zones_count || 0}
                                    </div>
                                    <div className="text-xs text-gray-500">Zonas</div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between space-x-2">
                                <div className="flex space-x-2">
                                    <SecondaryButton
                                        onClick={() => onView(venue)}
                                        className="text-xs px-3 py-1"
                                    >
                                        Ver
                                    </SecondaryButton>
                                    <PrimaryButton
                                        onClick={() => onEdit(venue)}
                                        className="text-xs px-3 py-1"
                                    >
                                        Editar
                                    </PrimaryButton>
                                </div>
                                <div className="flex space-x-1">
                                    <button
                                        onClick={() => handleExport(venue)}
                                        className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                                        title="Exportar CSV"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => handleDeleteClick(venue)}
                                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                                        title="Eliminar"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            {/* Created date */}
                            <div className="mt-3 pt-3 border-t border-gray-100">
                                <p className="text-xs text-gray-500">
                                    Creado: {new Date(venue.created_at).toLocaleDateString('es-ES')}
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
                            Eliminar Recinto
                        </h3>
                        <p className="text-sm text-gray-500 mb-6">
                            ¿Estás seguro de que deseas eliminar el recinto <strong>{venueToDelete?.name}</strong>? 
                            Esta acción no se puede deshacer y eliminará todas las zonas y butacas asociadas.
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
