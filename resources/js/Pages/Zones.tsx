import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ZoneList from '@/Components/Zones/ZoneList';
import ZoneForm from '@/Components/Zones/ZoneForm';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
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

interface Venue {
    id: number;
    name: string;
    address?: string;
    capacity: number;
    is_active: boolean;
}

interface ZonesProps {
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
    zones: Zone[];
}

export default function Zones({ auth, venue, zones }: ZonesProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedZone, setSelectedZone] = useState<Zone | null>(null);

    const handleCreateZone = () => {
        setSelectedZone(null);
        setShowCreateModal(true);
    };

    const handleEditZone = (zone: Zone) => {
        setSelectedZone(zone);
        setShowEditModal(true);
    };

    const handleManageSeats = (zone: Zone) => {
        // Navigate to seat management for this zone - shows existing seats and allows CRUD operations
        window.location.href = `/zones/${zone.id}/seats`;
    };

    const handleCloseModals = () => {
        setShowCreateModal(false);
        setShowEditModal(false);
        setSelectedZone(null);
    };

    const handleBackToVenues = () => {
        window.location.href = '/venues';
    };

    const totalCapacity = zones.reduce((sum, zone) => sum + zone.capacity, 0);
    const totalSeats = zones.reduce((sum, zone) => sum + (zone.seats_count || 0), 0);
    const availableSeats = zones.reduce((sum, zone) => sum + (zone.available_seats_count || 0), 0);
    const reservedSeats = zones.reduce((sum, zone) => sum + (zone.reserved_seats_count || 0), 0);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <div className="flex items-center space-x-3">
                            <SecondaryButton onClick={handleBackToVenues}>
                                ← Volver a Recintos
                            </SecondaryButton>
                            <div>
                                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                    Zonas - {venue.name}
                                </h2>
                                <p className="text-sm text-gray-600">
                                    {venue.address && `${venue.address} • `}
                                    Capacidad: {venue.capacity.toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </div>
                    <PrimaryButton onClick={handleCreateZone}>
                        Nueva Zona
                    </PrimaryButton>
                </div>
            }
        >
            <Head title={`Zonas - ${venue.name}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-indigo-500 rounded-md flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {zones.length}
                                    </div>
                                    <div className="text-sm text-gray-500">Total Zonas</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {totalCapacity.toLocaleString()}
                                    </div>
                                    <div className="text-sm text-gray-500">Capacidad Total</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {availableSeats.toLocaleString()}
                                    </div>
                                    <div className="text-sm text-gray-500">Butacas Disponibles</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-red-500 rounded-md flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {reservedSeats.toLocaleString()}
                                    </div>
                                    <div className="text-sm text-gray-500">Butacas Reservadas</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Zones List */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <ZoneList
                            zones={zones}
                            onEdit={handleEditZone}
                            onManageSeats={handleManageSeats}
                        />
                    </div>
                </div>
            </div>

            {/* Create Modal */}
            <Modal show={showCreateModal} onClose={handleCloseModals} maxWidth="2xl">
                <ZoneForm
                    venue={venue}
                    onCancel={handleCloseModals}
                    onClose={handleCloseModals}
                />
            </Modal>

            {/* Edit Modal */}
            <Modal show={showEditModal} onClose={handleCloseModals} maxWidth="2xl">
                {selectedZone && (
                    <ZoneForm
                        venue={venue}
                        zone={selectedZone}
                        onCancel={handleCloseModals}
                        onClose={handleCloseModals}
                    />
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
