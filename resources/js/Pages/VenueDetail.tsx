import React from 'react';
import { Head, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';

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

interface Venue {
    id: number;
    name: string;
    address?: string;
    description?: string;
    capacity: number;
    is_active: boolean;
    zones?: Zone[];
    total_seats?: number;
    available_seats?: number;
    reserved_seats?: number;
    created_at: string;
    updated_at: string;
}

interface VenueDetailProps {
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
    venue: Venue;
}

export default function VenueDetail({ auth, venue }: VenueDetailProps) {
    const handleEdit = () => {
        router.get(`/venues/${venue.id}/edit`);
    };

    const handleManageZones = () => {
        router.get(`/venues/${venue.id}/zones`);
    };

    const handleExport = () => {
        window.open(`/venues/${venue.id}/export`, '_blank');
    };

    const handleBack = () => {
        router.get('/venues');
    };

    const handleZoneDetail = (zone: Zone) => {
        router.get(`/zones/${zone.id}`);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                        Detalle del Recinto
                    </h2>
                    <SecondaryButton onClick={handleBack}>
                        Volver a Recintos
                    </SecondaryButton>
                </div>
            }
        >
            <Head title={`Recinto: ${venue.name}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white rounded-lg shadow-lg">
                        {/* Header */}
                        <div className="px-6 py-4 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">{venue.name}</h2>
                                    {venue.address && (
                                        <p className="text-gray-600 mt-1">📍 {venue.address}</p>
                                    )}
                                </div>
                                <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${
                                    venue.is_active 
                                        ? 'bg-green-100 text-green-800' 
                                        : 'bg-red-100 text-red-800'
                                }`}>
                                    {venue.is_active ? 'Activo' : 'Inactivo'}
                                </span>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            {/* Statistics */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                                <div className="bg-indigo-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-indigo-600">
                                        {venue.capacity.toLocaleString()}
                                    </div>
                                    <div className="text-sm text-indigo-800">Capacidad Total</div>
                                </div>
                                <div className="bg-green-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-green-600">
                                        {venue.zones?.length || 0}
                                    </div>
                                    <div className="text-sm text-green-800">Zonas</div>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {venue.total_seats || 0}
                                    </div>
                                    <div className="text-sm text-blue-800">Butacas Totales</div>
                                </div>
                                <div className="bg-yellow-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-yellow-600">
                                        {venue.available_seats || 0}
                                    </div>
                                    <div className="text-sm text-yellow-800">Disponibles</div>
                                </div>
                            </div>

                            {/* Description */}
                            {venue.description && (
                                <div className="mb-6">
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">Descripción</h3>
                                    <p className="text-gray-600 leading-relaxed">{venue.description}</p>
                                </div>
                            )}

                            {/* Zones */}
                            <div className="mb-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-medium text-gray-900">
                                        Zonas del Recinto
                                    </h3>
                                    <PrimaryButton onClick={handleManageZones}>
                                        Gestionar Zonas
                                    </PrimaryButton>
                                </div>

                                {venue.zones && venue.zones.length > 0 ? (
                                    <div className="grid gap-4 md:grid-cols-2">
                                        {venue.zones.map((zone) => (
                                            <div key={zone.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div>
                                                        <h4 className="font-medium text-gray-900">{zone.name}</h4>
                                                        {zone.description && (
                                                            <p className="text-sm text-gray-600 mt-1">{zone.description}</p>
                                                        )}
                                                    </div>
                                                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                                                        zone.is_active 
                                                            ? 'bg-green-100 text-green-800' 
                                                            : 'bg-red-100 text-red-800'
                                                    }`}>
                                                        {zone.is_active ? 'Activa' : 'Inactiva'}
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-3 gap-3 mb-3">
                                                    <div className="text-center">
                                                        <div className="text-lg font-semibold text-indigo-600">
                                                            {zone.capacity}
                                                        </div>
                                                        <div className="text-xs text-gray-500">Capacidad</div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-lg font-semibold text-green-600">
                                                            {zone.available_seats_count || 0}
                                                        </div>
                                                        <div className="text-xs text-gray-500">Disponibles</div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-lg font-semibold text-red-600">
                                                            {zone.reserved_seats_count || 0}
                                                        </div>
                                                        <div className="text-xs text-gray-500">Reservadas</div>
                                                    </div>
                                                </div>

                                                {zone.price && zone.price > 0 && (
                                                    <div className="mb-3">
                                                        <span className="text-sm font-medium text-gray-700">Precio: </span>
                                                        <span className="text-sm text-green-600 font-semibold">
                                                            S/ {Number(zone.price).toFixed(2)}
                                                        </span>
                                                    </div>
                                                )}

                                                <SecondaryButton
                                                    onClick={() => handleZoneDetail(zone)}
                                                    className="w-full text-sm"
                                                >
                                                    Ver Detalle
                                                </SecondaryButton>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <div className="mx-auto h-16 w-16 text-gray-400 mb-4">
                                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                            </svg>
                                        </div>
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">No hay zonas</h3>
                                        <p className="text-gray-500 mb-4">Este recinto aún no tiene zonas configuradas.</p>
                                        <PrimaryButton onClick={handleManageZones}>
                                            Crear Primera Zona
                                        </PrimaryButton>
                                    </div>
                                )}
                            </div>

                            {/* Metadata */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <h3 className="text-lg font-medium text-gray-900 mb-3">Información del Sistema</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium text-gray-700">Creado:</span>
                                        <span className="ml-2 text-gray-600">
                                            {new Date(venue.created_at).toLocaleString('es-ES')}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Última modificación:</span>
                                        <span className="ml-2 text-gray-600">
                                            {new Date(venue.updated_at).toLocaleString('es-ES')}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                            <div className="flex space-x-3">
                                <PrimaryButton onClick={handleEdit}>
                                    Editar Recinto
                                </PrimaryButton>
                                <SecondaryButton onClick={handleExport}>
                                    Exportar CSV
                                </SecondaryButton>
                            </div>
                            <SecondaryButton onClick={handleBack}>
                                Cerrar
                            </SecondaryButton>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
