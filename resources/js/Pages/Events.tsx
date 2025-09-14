import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import ConfirmationModal from '@/Components/UI/ConfirmationModal';
import { PageProps } from '@/types';
import AuthenticatedHeader from '@/Components/AuthenticatedHeader';
import EventList from '@/Components/Events/EventList';
import EventForm from '@/Components/Events/EventForm';
import { useState } from 'react';

interface Event {
    id: number;
    name: string;
    description?: string;
    venue_id?: number;
    status: string;
    client_id: number;
    initial_invitations?: number;
    invitation_limit?: number;
    confirmed_invitations_count?: number;
    pending_invitations_count?: number;
    client?: {
        id: number;
        name: string;
        company_name?: string;
    };
    venue?: {
        id: number;
        name: string;
        address: string;
        capacity: number;
        description?: string;
    };
    sessions?: {
        id: number;
        session_date: string;
        start_time: string;
        end_time: string;
    }[];
    invitations_count?: number;
    confirmed_count?: number;
    created_at: string;
    updated_at: string;
}

interface Venue {
    id: number;
    name: string;
    address: string;
    capacity: number;
    description?: string;
    user_id: number;
}

interface EventsPageProps extends PageProps {
    events: {
        data: Event[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    } | Event[];
    clients?: Array<{
        id: number;
        name: string;
        company_name?: string;
    }>;
    venues?: Venue[];
}

interface EventsPagePropsExtended extends EventsPageProps {
    showCreateForm?: boolean;
}

export default function Events({ auth, events = [], clients = [], venues = [], showCreateForm = false }: EventsPagePropsExtended) {
    const [showForm, setShowForm] = useState(showCreateForm);
    const [editingEvent, setEditingEvent] = useState<Event | null>(null);
    
    // Inicializar estados desde URL params
    const urlParams = new URLSearchParams(window.location.search);
    const [searchTerm, setSearchTerm] = useState(urlParams.get('search') || '');
    const [statusFilter, setStatusFilter] = useState(urlParams.get('status') || '');
    const [perPage, setPerPage] = useState(parseInt(urlParams.get('per_page') || '15'));
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        type: 'danger' | 'warning' | 'info';
        onConfirm: () => void;
        confirmText: string;
        isLoading: boolean;
    }>({ isOpen: false, title: '', message: '', type: 'danger', onConfirm: () => {}, confirmText: '', isLoading: false });

    // Helper function to get events array
    const getEventsArray = () => {
        return Array.isArray(events) ? events : events.data || [];
    };

    // No filtrar en el frontend cuando hay paginación del backend
    const filteredEvents = getEventsArray();

    const handleCreateEvent = () => {
        setEditingEvent(null);
        setShowForm(true);
    };

    const handleEditEvent = (event: Event) => {
        console.log('Events.tsx - handleEditEvent - Event data:', event);
        console.log('Events.tsx - handleEditEvent - Event sessions:', event.sessions);
        setEditingEvent(event);
        setShowForm(true);
    };

    const handlePublishEvent = (eventId: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Publicar evento',
            message: '¿Estás seguro de que deseas publicar este evento? Una vez publicado, podrás generar invitaciones.',
            type: 'info',
            confirmText: 'Publicar',
            isLoading: false,
            onConfirm: () => {
                setConfirmModal(prev => ({ ...prev, isLoading: true }));
                router.patch(`/events/${eventId}/status`, { status: 'publicado' }, {
                    onSuccess: () => {
                        setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
                        router.reload();
                    },
                    onError: (errors) => {
                        setConfirmModal(prev => ({ ...prev, isLoading: false }));
                        console.error('Error al publicar evento:', errors);
                    }
                });
            }
        });
    };

    const handleStatusChange = (eventId: number, newStatus: string) => {
        const statusConfig = {
            'finalizado': {
                title: 'Finalizar evento',
                message: '¿Estás seguro de que deseas finalizar este evento? Esta acción no se puede deshacer.',
                confirmText: 'Finalizar',
                type: 'warning' as const
            },
            'cancelado': {
                title: 'Cancelar evento',
                message: '¿Estás seguro de que deseas cancelar este evento? Esta acción no se puede deshacer.',
                confirmText: 'Cancelar evento',
                type: 'danger' as const
            }
        };
        
        const config = statusConfig[newStatus as keyof typeof statusConfig];
        if (!config) return;
        
        setConfirmModal({
            isOpen: true,
            ...config,
            isLoading: false,
            onConfirm: () => {
                setConfirmModal(prev => ({ ...prev, isLoading: true }));
                router.patch(`/events/${eventId}/status`, { status: newStatus }, {
                    onSuccess: () => {
                        setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
                        router.reload();
                    },
                    onError: (errors) => {
                        setConfirmModal(prev => ({ ...prev, isLoading: false }));
                        console.error('Error al cambiar estado del evento:', errors);
                    }
                });
            }
        });
    };

    const handleDeleteEvent = (eventId: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Eliminar evento',
            message: '¿Estás seguro de que deseas eliminar este evento? Esta acción no se puede deshacer.',
            type: 'danger',
            confirmText: 'Eliminar',
            isLoading: false,
            onConfirm: () => {
                setConfirmModal(prev => ({ ...prev, isLoading: true }));
                router.delete(`/events/${eventId}`, {
                    onSuccess: () => {
                        setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
                        router.reload();
                    },
                    onError: (errors) => {
                        setConfirmModal(prev => ({ ...prev, isLoading: false }));
                        console.error('Error al eliminar evento:', errors);
                    }
                });
            }
        });
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingEvent(null);
    };

    const canCreateEvents = auth.user.role === 'super_admin' || auth.user.role === 'client';

    return (
        <AuthenticatedLayout
            header={<AuthenticatedHeader path="/events" />}
        >
            <Head title="Gestión de Eventos" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="mb-6">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                Gestión de Eventos
                            </h1>
                            <p className="mt-2 text-gray-600 dark:text-gray-400">
                                Administra tus eventos, invitaciones y entradas
                            </p>
                        </div>
                    </div>

                    {/* Barra de herramientas unificada */}
                    {!showForm && (
                        <div className="mb-6 bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
                                    <div className="flex-1">
                                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                            Gestión de Eventos
                                        </h2>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Busca, filtra y administra tus eventos
                                        </p>
                                    </div>
                                    {canCreateEvents && (
                                        <button
                                            onClick={handleCreateEvent}
                                            className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 focus:bg-blue-700 active:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                            </svg>
                                            Crear Evento
                                        </button>
                                    )}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    {/* Buscador */}
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                            </svg>
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Buscar eventos..."
                                            value={searchTerm}
                                            onChange={(e) => {
                                                setSearchTerm(e.target.value);
                                                // Buscar con debounce
                                                clearTimeout((window as any).searchTimeout);
                                                (window as any).searchTimeout = setTimeout(() => {
                                                    const params: any = { per_page: perPage };
                                                    if (e.target.value) params.search = e.target.value;
                                                    if (statusFilter) params.status = statusFilter;
                                                    router.get('/events', params, { preserveState: true });
                                                }, 500);
                                            }}
                                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    {/* Filtro por estado */}
                                    <div>
                                        <select
                                            value={statusFilter}
                                            onChange={(e) => {
                                                setStatusFilter(e.target.value);
                                                const params: any = { per_page: perPage };
                                                if (searchTerm) params.search = searchTerm;
                                                if (e.target.value) params.status = e.target.value;
                                                router.get('/events', params, { preserveState: true });
                                            }}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                        >
                                            <option value="">Todos los estados</option>
                                            <option value="borrador">Borrador</option>
                                            <option value="publicado">Publicado</option>
                                            <option value="finalizado">Finalizado</option>
                                            <option value="cancelado">Cancelado</option>
                                        </select>
                                    </div>

                                    {/* Selector de elementos por página */}
                                    <div>
                                        <select
                                            value={perPage}
                                            onChange={(e) => {
                                                const newPerPage = parseInt(e.target.value);
                                                console.log('Changing per_page to:', newPerPage);
                                                setPerPage(newPerPage);
                                                // Limpiar filtros al cambiar paginación
                                                setSearchTerm('');
                                                setStatusFilter('');
                                                // Solo enviar per_page, sin filtros
                                                console.log('Sending request with per_page:', newPerPage);
                                                router.get('/events', { per_page: newPerPage }, { 
                                                    preserveState: true,
                                                    onSuccess: () => console.log('Request successful with per_page:', newPerPage)
                                                });
                                            }}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                        >
                                            <option value={10}>10 por página</option>
                                            <option value={15}>15 por página</option>
                                            <option value={25}>25 por página</option>
                                        </select>
                                    </div>

                                    {/* Botón limpiar filtros */}
                                    <div className="flex items-end">
                                        <button
                                            onClick={() => {
                                                setSearchTerm('');
                                                setStatusFilter('');
                                                router.get('/events', { per_page: perPage }, { preserveState: true });
                                            }}
                                            className="w-full px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 transition ease-in-out duration-150"
                                        >
                                            Limpiar Filtros
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Listado de eventos - se oculta cuando se abre el formulario */}
                    {!showForm && (
                        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                {filteredEvents.length === 0 ? (
                                    <div className="text-center py-12">
                                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0h6m-6 0l-1 1m7-1l1 1m-6 0v6a2 2 0 002 2h2a2 2 0 002-2V8m-6 0H9a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2V8" />
                                        </svg>
                                        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                                            No hay eventos
                                        </h3>
                                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                            Comienza creando tu primer evento usando el botón de arriba.
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <EventList 
                                            events={filteredEvents} 
                                            userRole={auth.user.role}
                                            onEdit={handleEditEvent}
                                            onDelete={handleDeleteEvent}
                                            onPublish={handlePublishEvent}
                                            onStatusChange={handleStatusChange}
                                        />
                                        
                                        {/* Paginación */}
                                        {!Array.isArray(events) && events.last_page > 1 && (
                                            <div className="mt-6 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 sm:px-6">
                                                <div className="flex flex-1 justify-between sm:hidden">
                                                    {events.current_page > 1 && (
                                                        <button
                                                            onClick={() => {
                                                                const params: any = { page: events.current_page - 1, per_page: perPage };
                                                                if (searchTerm) params.search = searchTerm;
                                                                if (statusFilter) params.status = statusFilter;
                                                                router.get('/events', params, { preserveState: true });
                                                            }}
                                                            className="relative inline-flex items-center rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                                                        >
                                                            Anterior
                                                        </button>
                                                    )}
                                                    {events.current_page < events.last_page && (
                                                        <button
                                                            onClick={() => {
                                                                const params: any = { page: events.current_page + 1, per_page: perPage };
                                                                if (searchTerm) params.search = searchTerm;
                                                                if (statusFilter) params.status = statusFilter;
                                                                router.get('/events', params, { preserveState: true });
                                                            }}
                                                            className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                                                        >
                                                            Siguiente
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                                                    <div>
                                                        <p className="text-sm text-gray-700 dark:text-gray-300">
                                                            Mostrando{' '}
                                                            <span className="font-medium">{((events.current_page - 1) * events.per_page) + 1}</span>
                                                            {' '}a{' '}
                                                            <span className="font-medium">
                                                                {Math.min(events.current_page * events.per_page, events.total)}
                                                            </span>
                                                            {' '}de{' '}
                                                            <span className="font-medium">{events.total}</span>
                                                            {' '}resultados
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                                                            {events.current_page > 1 && (
                                                                <button
                                                                    onClick={() => {
                                                                        const params: any = { page: events.current_page - 1, per_page: perPage };
                                                                        if (searchTerm) params.search = searchTerm;
                                                                        if (statusFilter) params.status = statusFilter;
                                                                        router.get('/events', params, { preserveState: true });
                                                                    }}
                                                                    className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 dark:ring-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 focus:z-20 focus:outline-offset-0"
                                                                >
                                                                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                                        <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                                                                    </svg>
                                                                </button>
                                                            )}
                                                            
                                                            {Array.from({ length: Math.min(5, events.last_page) }, (_, i) => {
                                                                const page = i + Math.max(1, events.current_page - 2);
                                                                if (page > events.last_page) return null;
                                                                return (
                                                                    <button
                                                                        key={page}
                                                                        onClick={() => {
                                                                            const params: any = { page, per_page: perPage };
                                                                            if (searchTerm) params.search = searchTerm;
                                                                            if (statusFilter) params.status = statusFilter;
                                                                            router.get('/events', params, { preserveState: true });
                                                                        }}
                                                                        className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                                                                            page === events.current_page
                                                                                ? 'z-10 bg-blue-600 text-white focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
                                                                                : 'text-gray-900 dark:text-gray-100 ring-1 ring-inset ring-gray-300 dark:ring-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 focus:z-20 focus:outline-offset-0'
                                                                        }`}
                                                                    >
                                                                        {page}
                                                                    </button>
                                                                );
                                                            })}
                                                            
                                                            {events.current_page < events.last_page && (
                                                                <button
                                                                    onClick={() => {
                                                                        const params: any = { page: events.current_page + 1, per_page: perPage };
                                                                        if (searchTerm) params.search = searchTerm;
                                                                        if (statusFilter) params.status = statusFilter;
                                                                        router.get('/events', params, { preserveState: true });
                                                                    }}
                                                                    className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 dark:ring-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 focus:z-20 focus:outline-offset-0"
                                                                >
                                                                    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                                        <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                                                                    </svg>
                                                                </button>
                                                            )}
                                                        </nav>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Event Form Modal */}
            {showForm && (
                <EventForm
                    event={editingEvent}
                    onClose={handleCloseForm}
                    clients={clients}
                    venues={venues}
                    userRole={auth.user.role}
                />
            )}

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                type={confirmModal.type}
                confirmText={confirmModal.confirmText}
                isLoading={confirmModal.isLoading}
                loadingText="Procesando..."
            />
        </AuthenticatedLayout>
    );
}
