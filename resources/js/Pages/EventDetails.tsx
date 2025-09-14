import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import AuthenticatedHeader from '@/Components/AuthenticatedHeader';
import ConfirmationModal from '@/Components/UI/ConfirmationModal';

interface Event {
    id: number;
    name: string;
    description?: string;
    date_time: string;
    location: string;
    venue?: {
        id: number;
        name: string;
        address: string;
        capacity: number;
        zones: {
            id: number;
            name: string;
            capacity: number;
            description?: string;
        }[];
    };
    capacity?: number;
    zones: string[];
    status: string;
    initial_invitations?: number;
    invitation_limit?: number;
    client: {
        id: number;
        name: string;
        company_name?: string;
        email: string;
    };
    invitations: any[];
    tickets: any[];
    sessions: {
        id: number;
        session_date: string;
        start_time: string;
        end_time: string;
    }[];
}

interface EventDetailsProps {
    event: Event;
}

export default function EventDetails({ event }: EventDetailsProps) {
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [pendingAction, setPendingAction] = useState<{
        status: string;
        title: string;
        message: string;
        type: 'danger' | 'warning' | 'info';
    } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleStatusChange = (status: string) => {
        let title = '';
        let message = '';
        let type: 'danger' | 'warning' | 'info' = 'info';

        switch (status) {
            case 'publicado':
                title = 'Publicar Evento';
                message = '¿Estás seguro de que quieres publicar este evento? Una vez publicado, será visible para los invitados.';
                type = 'info';
                break;
            case 'finalizado':
                title = 'Finalizar Evento';
                message = '¿Estás seguro de que quieres finalizar este evento? Esta acción no se puede deshacer.';
                type = 'warning';
                break;
            case 'cancelado':
                title = 'Cancelar Evento';
                message = '¿Estás seguro de que quieres cancelar este evento? Esta acción no se puede deshacer.';
                type = 'danger';
                break;
        }

        setPendingAction({ status, title, message, type });
        setShowConfirmModal(true);
    };

    const confirmStatusChange = () => {
        if (!pendingAction) return;

        setIsLoading(true);
        router.patch(`/events/${event.id}/status`, { status: pendingAction.status }, {
            onSuccess: () => {
                setShowConfirmModal(false);
                setPendingAction(null);
                setIsLoading(false);
                router.reload();
            },
            onError: (errors) => {
                console.error('Error al cambiar estado:', errors);
                setIsLoading(false);
            }
        });
    };

    const cancelAction = () => {
        setShowConfirmModal(false);
        setPendingAction(null);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'borrador':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'publicado':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'finalizado':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
            case 'cancelado':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    return (
        <AuthenticatedLayout
            header={<AuthenticatedHeader path="/events" />}
        >
            <Head title={`Evento: ${event.name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            {/* Header */}
                            <div className="flex items-start justify-between mb-6">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                        {event.name}
                                    </h1>
                                </div>
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(event.status)}`}>
                                    {event.status}
                                </span>
                            </div>

                            {/* Event Info Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                            Información del Evento
                                        </h3>
                                        <div className="space-y-2">
                                            <div className="flex items-center">
                                                <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                <span className="text-gray-700 dark:text-gray-300">
                                                    {event.venue?.address || event.location}
                                                </span>
                                            </div>
                                            {event.venue && (
                                                <div className="flex items-center">
                                                    <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                    </svg>
                                                    <span className="text-gray-700 dark:text-gray-300">{event.venue.name}</span>
                                                </div>
                                            )}
                                            {(event.venue?.capacity || event.capacity) && (
                                                <div className="flex items-center">
                                                    <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                    </svg>
                                                    <span className="text-gray-700 dark:text-gray-300">
                                                        Capacidad: {event.venue?.capacity || event.capacity}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {event.description && (
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                                Descripción
                                            </h3>
                                            <p className="text-gray-700 dark:text-gray-300">{event.description}</p>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                            Cliente
                                        </h3>
                                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                {event.client.company_name || event.client.name}
                                            </p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                {event.client.email}
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                            Estadísticas
                                        </h3>
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600 dark:text-gray-400">Invitaciones:</span>
                                                <span className="font-medium text-gray-900 dark:text-white">{event.invitations.length}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600 dark:text-gray-400">Entradas:</span>
                                                <span className="font-medium text-gray-900 dark:text-white">{event.tickets.length}</span>
                                            </div>
                                            {event.initial_invitations && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600 dark:text-gray-400">Invitaciones iniciales:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{event.initial_invitations}</span>
                                                </div>
                                            )}
                                            {event.invitation_limit && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600 dark:text-gray-400">Límite de invitaciones:</span>
                                                    <span className="font-medium text-gray-900 dark:text-white">{event.invitation_limit}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Sessions */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                        Sesiones del Evento
                                    </h3>
                                    <div className="space-y-2">
                                        {event.sessions && event.sessions.length > 0 ? (
                                            event.sessions.map((session, index) => (
                                                <div key={session.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="font-medium text-gray-900 dark:text-white">
                                                                Sesión {index + 1}
                                                            </p>
                                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                                {new Date(session.session_date).toLocaleDateString('es-ES', {
                                                                    year: 'numeric',
                                                                    month: 'long',
                                                                    day: 'numeric'
                                                                })}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                                                                {session.start_time} - {session.end_time}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                                                <p className="text-gray-500 dark:text-gray-400">No hay sesiones configuradas</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Zones and Rates */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                        Zonas del Recinto
                                    </h3>
                                    <div className="space-y-2">
                                        {event.venue?.zones && event.venue.zones.length > 0 ? (
                                            event.venue.zones.map((zone) => (
                                                <div key={zone.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="font-medium text-gray-900 dark:text-white">
                                                                {zone.name}
                                                            </h4>
                                                            {zone.description && (
                                                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                                                    {zone.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="text-right">
                                                            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                                                                Capacidad: {zone.capacity}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                                                <p className="text-gray-500 dark:text-gray-400">
                                                    {event.venue ? 'Este recinto no tiene zonas configuradas' : 'No hay recinto seleccionado'}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end space-x-3">
                                {event.status === 'borrador' && (
                                    <>
                                        <button
                                            onClick={() => handleStatusChange('publicado')}
                                            className="inline-flex items-center px-4 py-2 bg-green-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-green-700 focus:bg-green-700 active:bg-green-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Publicar
                                        </button>
                                        <button
                                            onClick={() => handleStatusChange('cancelado')}
                                            className="inline-flex items-center px-4 py-2 bg-red-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 focus:bg-red-700 active:bg-red-900 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                            Cancelar
                                        </button>
                                    </>
                                )}

                                {event.status === 'publicado' && (
                                    <>
                                        <button
                                            onClick={() => handleStatusChange('finalizado')}
                                            className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 focus:bg-blue-700 active:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Finalizar
                                        </button>
                                        <button
                                            onClick={() => handleStatusChange('cancelado')}
                                            className="inline-flex items-center px-4 py-2 bg-red-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 focus:bg-red-700 active:bg-red-900 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                            Cancelar
                                        </button>
                                    </>
                                )}

                                <button
                                    onClick={() => window.history.back()}
                                    className="inline-flex items-center px-4 py-2 bg-gray-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-gray-700 focus:bg-gray-700 active:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                >
                                    Volver
                                </button>
                            </div>

                            {/* Confirmation Modal */}
                            {showConfirmModal && pendingAction && (
                                <ConfirmationModal
                                    isOpen={showConfirmModal}
                                    title={pendingAction.title}
                                    message={pendingAction.message}
                                    type={pendingAction.type}
                                    confirmText={pendingAction.status === 'publicado' ? 'Publicar' : pendingAction.status === 'finalizado' ? 'Finalizar' : 'Cancelar'}
                                    cancelText="Cancelar"
                                    onConfirm={confirmStatusChange}
                                    onClose={cancelAction}
                                    isLoading={isLoading}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
