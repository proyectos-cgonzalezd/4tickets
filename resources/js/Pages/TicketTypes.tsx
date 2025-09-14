import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import TicketTypeList from '@/Components/TicketTypes/TicketTypeList';
import TicketTypeForm from '@/Components/TicketTypes/TicketTypeForm';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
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
    capacity: number;
}

interface Event {
    id: number;
    name: string;
    date: string;
    venue?: {
        id: number;
        name: string;
        capacity: number;
    };
}

interface TicketTypesProps {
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
    event: Event;
    ticketTypes: TicketType[];
    zones: Zone[];
}

export default function TicketTypes({ auth, event, ticketTypes, zones }: TicketTypesProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedTicketType, setSelectedTicketType] = useState<TicketType | null>(null);

    const handleCreateTicketType = () => {
        setSelectedTicketType(null);
        setShowCreateModal(true);
    };

    const handleEditTicketType = (ticketType: TicketType) => {
        setSelectedTicketType(ticketType);
        setShowEditModal(true);
    };

    const handleViewTicketType = (ticketType: TicketType) => {
        window.location.href = `/ticket-types/${ticketType.id}`;
    };

    const handleCloseModals = () => {
        setShowCreateModal(false);
        setShowEditModal(false);
        setSelectedTicketType(null);
    };

    const handleBackToEvents = () => {
        window.location.href = '/events';
    };

    const totalTypes = ticketTypes.length;
    const activeTypes = ticketTypes.filter(type => type.is_active).length;
    const totalSold = ticketTypes.reduce((sum, type) => sum + type.current_quantity, 0);
    const totalRevenue = ticketTypes.reduce((sum, type) => sum + (type.current_quantity * type.price), 0);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <div className="flex items-center space-x-3">
                            <SecondaryButton onClick={handleBackToEvents}>
                                ← Volver a Eventos
                            </SecondaryButton>
                            <div>
                                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                                    Tipos de Entrada - {event.name}
                                </h2>
                                <p className="text-sm text-gray-600">
                                    {event.venue && `${event.venue.name} • `}
                                    {new Date(event.date).toLocaleDateString('es-ES')}
                                </p>
                            </div>
                        </div>
                    </div>
                    <PrimaryButton onClick={handleCreateTicketType}>
                        Nuevo Tipo de Entrada
                    </PrimaryButton>
                </div>
            }
        >
            <Head title={`Tipos de Entrada - ${event.name}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-indigo-500 rounded-md flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {totalTypes}
                                    </div>
                                    <div className="text-sm text-gray-500">Total Tipos</div>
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
                                        {activeTypes}
                                    </div>
                                    <div className="text-sm text-gray-500">Tipos Activos</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {totalSold.toLocaleString()}
                                    </div>
                                    <div className="text-sm text-gray-500">Entradas Vendidas</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <div className="text-2xl font-bold text-gray-900">
                                        S/ {totalRevenue.toLocaleString()}
                                    </div>
                                    <div className="text-sm text-gray-500">Ingresos Totales</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Event Info */}
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Información del Evento</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <span className="text-sm font-medium text-gray-700">Evento:</span>
                                <p className="text-sm text-gray-900 mt-1">{event.name}</p>
                            </div>
                            <div>
                                <span className="text-sm font-medium text-gray-700">Fecha:</span>
                                <p className="text-sm text-gray-900 mt-1">
                                    {new Date(event.date).toLocaleDateString('es-ES', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            {event.venue && (
                                <div>
                                    <span className="text-sm font-medium text-gray-700">Recinto:</span>
                                    <p className="text-sm text-gray-900 mt-1">
                                        {event.venue.name} ({event.venue.capacity.toLocaleString()} capacidad)
                                    </p>
                                </div>
                            )}
                        </div>
                        
                        {zones.length > 0 && (
                            <div className="mt-4">
                                <span className="text-sm font-medium text-gray-700">Zonas disponibles:</span>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {zones.map((zone) => (
                                        <span key={zone.id} className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                                            {zone.name} ({zone.capacity})
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Ticket Types List */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <TicketTypeList
                            ticketTypes={ticketTypes}
                            zones={zones}
                            onEdit={handleEditTicketType}
                            onView={handleViewTicketType}
                        />
                    </div>
                </div>
            </div>

            {/* Create Modal */}
            <Modal show={showCreateModal} onClose={handleCloseModals} maxWidth="2xl">
                <TicketTypeForm
                    event={event}
                    zones={zones}
                    onCancel={handleCloseModals}
                    onClose={handleCloseModals}
                />
            </Modal>

            {/* Edit Modal */}
            <Modal show={showEditModal} onClose={handleCloseModals} maxWidth="2xl">
                {selectedTicketType && (
                    <TicketTypeForm
                        event={event}
                        zones={zones}
                        ticketType={selectedTicketType}
                        onCancel={handleCloseModals}
                        onClose={handleCloseModals}
                    />
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
