import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';

interface Seat {
    id: number;
    seat_number: string;
    row_number?: string;
    is_reserved: boolean;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

interface Zone {
    id: number;
    name: string;
    description?: string;
    capacity: number;
    price?: number;
    is_active: boolean;
    seats: Seat[];
    created_at: string;
    updated_at: string;
}

interface Venue {
    id: number;
    name: string;
    address?: string;
    capacity: number;
    is_active: boolean;
}

interface ZoneDetailProps {
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            role: string;
            company_name?: string;
            is_active: boolean;
        };
    };
    zone: Zone;
    venue: Venue;
}

export default function ZoneDetail({ auth, zone, venue }: ZoneDetailProps) {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleBackToZones = () => {
        router.get(route('zones.index', venue.id));
    };

    const handleEditZone = () => {
        router.get(route('zones.index', venue.id), {}, {
            onSuccess: () => {
                // The zones page should handle opening the edit modal
            }
        });
    };

    const handleManageSeats = () => {
        router.get(route('seats.index', zone.id));
    };

    const handleGenerateSeats = () => {
        router.get(route('zones.seat-map', zone.id));
    };

    const handleDeleteZone = () => {
        setShowDeleteModal(true);
    };

    const confirmDelete = () => {
        setIsDeleting(true);
        router.delete(route('zones.destroy', zone.id), {
            onSuccess: () => {
                router.get(route('zones.index', venue.id));
            },
            onError: () => {
                setIsDeleting(false);
                setShowDeleteModal(false);
            },
        });
    };

    const availableSeats = zone.seats.filter(seat => !seat.is_reserved && seat.is_active).length;
    const reservedSeats = zone.seats.filter(seat => seat.is_reserved).length;
    const totalSeats = zone.seats.length;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <div className="flex items-center space-x-3">
                            <SecondaryButton onClick={handleBackToZones}>
                                ← Volver a Zonas
                            </SecondaryButton>
                            <div>
                                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                    {zone.name}
                                </h2>
                                <p className="text-sm text-gray-600">
                                    {venue.name} • Capacidad: {zone.capacity.toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="flex space-x-3">
                        <SecondaryButton onClick={handleEditZone}>
                            Editar Zona
                        </SecondaryButton>
                        <PrimaryButton onClick={handleManageSeats}>
                            Gestionar Butacas
                        </PrimaryButton>
                    </div>
                </div>
            }
        >
            <Head title={`${zone.name} - ${venue.name}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Zone Info Card */}
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Basic Info */}
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Información General</h3>
                                <div className="space-y-3">
                                    <div>
                                        <span className="text-sm font-medium text-gray-700">Nombre:</span>
                                        <span className="ml-2 text-sm text-gray-900">{zone.name}</span>
                                    </div>
                                    {zone.description && (
                                        <div>
                                            <span className="text-sm font-medium text-gray-700">Descripción:</span>
                                            <p className="mt-1 text-sm text-gray-900">{zone.description}</p>
                                        </div>
                                    )}
                                    <div>
                                        <span className="text-sm font-medium text-gray-700">Capacidad:</span>
                                        <span className="ml-2 text-sm text-gray-900">{zone.capacity.toLocaleString()}</span>
                                    </div>
                                    {zone.price && zone.price > 0 && (
                                        <div>
                                            <span className="text-sm font-medium text-gray-700">Precio:</span>
                                            <span className="ml-2 text-sm font-semibold text-green-600">
                                                S/ {Number(zone.price).toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                    <div>
                                        <span className="text-sm font-medium text-gray-700">Estado:</span>
                                        <span className={`ml-2 inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                            zone.is_active 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {zone.is_active ? 'Activa' : 'Inactiva'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Stats */}
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Estadísticas de Butacas</h3>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                                        <div className="text-2xl font-bold text-blue-600">
                                            {totalSeats}
                                        </div>
                                        <div className="text-sm text-blue-800">Total</div>
                                    </div>
                                    <div className="text-center p-4 bg-green-50 rounded-lg">
                                        <div className="text-2xl font-bold text-green-600">
                                            {availableSeats}
                                        </div>
                                        <div className="text-sm text-green-800">Disponibles</div>
                                    </div>
                                    <div className="text-center p-4 bg-red-50 rounded-lg">
                                        <div className="text-2xl font-bold text-red-600">
                                            {reservedSeats}
                                        </div>
                                        <div className="text-sm text-red-800">Reservadas</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Acciones</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <PrimaryButton
                                onClick={handleManageSeats}
                                className="w-full justify-center"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                                </svg>
                                Gestionar Butacas
                            </PrimaryButton>
                            
                            <SecondaryButton
                                onClick={handleGenerateSeats}
                                className="w-full justify-center"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Generar Butacas
                            </SecondaryButton>

                            <DangerButton
                                onClick={handleDeleteZone}
                                className="w-full justify-center"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Eliminar Zona
                            </DangerButton>
                        </div>
                    </div>

                    {/* Seats Preview */}
                    {totalSeats > 0 && (
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900">
                                    Butacas ({totalSeats} de {zone.capacity})
                                </h3>
                                <SecondaryButton onClick={handleManageSeats}>
                                    Ver Todas
                                </SecondaryButton>
                            </div>
                            
                            <div className="grid grid-cols-8 sm:grid-cols-12 md:grid-cols-16 lg:grid-cols-20 gap-2">
                                {zone.seats.slice(0, 80).map((seat) => (
                                    <div
                                        key={seat.id}
                                        className={`w-8 h-8 rounded text-xs flex items-center justify-center font-medium ${
                                            seat.is_reserved
                                                ? 'bg-red-500 text-white'
                                                : seat.is_active
                                                ? 'bg-green-500 text-white'
                                                : 'bg-gray-300 text-gray-600'
                                        }`}
                                        title={`Butaca ${seat.seat_number}${seat.row_number ? ` - Fila ${seat.row_number}` : ''} - ${
                                            seat.is_reserved ? 'Reservada' : seat.is_active ? 'Disponible' : 'Inactiva'
                                        }`}
                                    >
                                        {seat.seat_number}
                                    </div>
                                ))}
                                {zone.seats.length > 80 && (
                                    <div className="w-8 h-8 rounded bg-gray-100 text-xs flex items-center justify-center text-gray-500">
                                        +{zone.seats.length - 80}
                                    </div>
                                )}
                            </div>
                            
                            <div className="flex items-center justify-center space-x-6 mt-4 text-sm">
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
                        </div>
                    )}

                    {/* System Info */}
                    <div className="bg-gray-50 rounded-lg p-4 mt-6">
                        <h3 className="text-sm font-medium text-gray-700 mb-2">Información del Sistema</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-600">
                            <div>
                                <span className="font-medium">Creado:</span>
                                <span className="ml-2">{new Date(zone.created_at).toLocaleString('es-ES')}</span>
                            </div>
                            <div>
                                <span className="font-medium">Última modificación:</span>
                                <span className="ml-2">{new Date(zone.updated_at).toLocaleString('es-ES')}</span>
                            </div>
                        </div>
                    </div>
                </div>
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
                            ¿Estás seguro de que deseas eliminar la zona <strong>{zone.name}</strong>? 
                            Esta acción eliminará todas las butacas asociadas ({totalSeats} butacas) y no se puede deshacer.
                        </p>
                        <div className="flex justify-center space-x-4">
                            <SecondaryButton
                                onClick={() => setShowDeleteModal(false)}
                                disabled={isDeleting}
                            >
                                Cancelar
                            </SecondaryButton>
                            <DangerButton
                                onClick={confirmDelete}
                                disabled={isDeleting}
                            >
                                {isDeleting ? 'Eliminando...' : 'Eliminar'}
                            </DangerButton>
                        </div>
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
