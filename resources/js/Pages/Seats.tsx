import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import SeatList from '@/Components/Seats/SeatList';
import SeatForm from '@/Components/Seats/SeatForm';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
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

interface Statistics {
    total_seats: number;
    active_seats: number;
    inactive_seats: number;
    reserved_seats: number;
    available_seats: number;
    capacity_utilization: number;
}

interface SeatsProps {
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
    seats: Seat[];
    seat_map: any[];
    statistics: Statistics;
}

export default function Seats({ auth, zone, seats, seat_map, statistics }: SeatsProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);

    const handleCreateSeat = () => {
        setSelectedSeat(null);
        setShowCreateModal(true);
    };

    const handleEditSeat = (seat: Seat) => {
        setSelectedSeat(seat);
        setShowEditModal(true);
    };

    const handleCloseModals = () => {
        setShowCreateModal(false);
        setShowEditModal(false);
        setSelectedSeat(null);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">
                            Gestión de Butacas - {zone.name}
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {zone.venue.name}
                        </p>
                    </div>
                    <PrimaryButton onClick={handleCreateSeat}>
                        Nueva Butaca
                    </PrimaryButton>
                </div>
            }
        >
            <Head title={`Butacas - ${zone.name}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
                        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Butacas</p>
                                        <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{statistics?.total_seats || 0}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Disponibles</p>
                                        <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{statistics?.available_seats || 0}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Reservadas</p>
                                        <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{statistics?.reserved_seats || 0}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Butacas Activas</p>
                                        <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{statistics?.active_seats || 0}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center">
                                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L5.636 5.636" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Butacas Inactivas</p>
                                        <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{statistics?.inactive_seats || 0}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Seat Map and List */}
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg">
                        <div className="p-6">
                            <SeatList
                                seats={seats}
                                zone={zone}
                                onEdit={handleEditSeat}
                                seatMap={seat_map}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Modal */}
            <Modal show={showCreateModal} onClose={handleCloseModals}>
                <div className="p-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                        Crear Nueva Butaca
                    </h3>
                    <SeatForm
                        zone={zone}
                        onCancel={handleCloseModals}
                        onClose={handleCloseModals}
                    />
                </div>
            </Modal>

            {/* Edit Modal */}
            <Modal show={showEditModal} onClose={handleCloseModals}>
                <div className="p-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                        Editar Butaca
                    </h3>
                    {selectedSeat && (
                        <SeatForm
                            seat={selectedSeat}
                            zone={zone}
                            onCancel={handleCloseModals}
                            onClose={handleCloseModals}
                        />
                    )}
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
