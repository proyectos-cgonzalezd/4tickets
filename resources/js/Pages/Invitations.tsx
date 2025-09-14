import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import AuthenticatedHeader from '@/Components/AuthenticatedHeader';
import InvitationList from '@/Components/Invitations/InvitationList';
import InvitationForm from '@/Components/Invitations/InvitationForm';
import { useState, useEffect } from 'react';

interface Guest {
    id: number;
    name: string;
    email: string;
    phone?: string;
    is_umbrella_guest: boolean;
    parent_guest_id?: number;
    zone?: string;
    row_number?: string;
    seat_number?: string;
    status: 'pendiente' | 'confirmada' | 'rechazada';
    created_at: string;
    updated_at: string;
}


interface IndividualQr {
    id: number;
    invitation_id: number;
    guest_type: 'main' | 'additional';
    guest_id: number;
    qr_code: string;
    status: 'pendiente' | 'aprobada' | 'declinada';
    approved_by?: number;
    approved_at?: string;
    declined_by?: number;
    declined_at?: string;
}

interface Invitation {
    id: number;
    event_id: number;
    qr_code: string;
    status: 'pendiente' | 'confirmada' | 'cancelada' | 'aprobada' | 'declinada';
    confirmation_date?: string;
    event: {
        id: number;
        name: string;
        event_date: string;
        event_time: string;
        venue: string;
    };
    ticket?: {
        id: number;
        ticket_code: string;
        status: string;
    };
    guests: Guest[];
    individual_qrs?: IndividualQr[];
    created_at: string;
    updated_at: string;
}

interface Zone {
    id: number;
    name: string;
    description?: string;
    capacity: number;
    price: number;
    is_active: boolean;
}

interface Venue {
    id: number;
    name: string;
    address: string;
    description?: string;
    capacity: number;
    is_active: boolean;
    zones?: Zone[];
}

interface EventSession {
    id: number;
    session_date: string;
    session_datetime: string;
    start_time: string;
    end_time: string;
}

interface Event {
    id: number;
    name: string;
    event_date: string;
    event_time: string;
    date: string;
    time: string;
    date_time: string;
    location: string;
    venue_name?: string; // Para compatibilidad con datos legacy
    venue_id?: number;
    capacity: number;
    status: 'borrador' | 'publicado' | 'finalizado' | 'cancelado';
    venue?: Venue;
    sessions?: EventSession[];
}

interface InvitationStats {
    total: number;
    confirmed: number;
    pending: number;
    rejected: number;
    cancelled: number;
}

interface GuestStats {
    total: number;
    confirmed: number;
    pending: number;
    rejected: number;
    umbrella_guests: number;
    additional_guests: number;
}

interface InvitationsPageProps extends PageProps {
    invitations: Invitation[] | {
        data: Invitation[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    events?: Event[];
    event?: Event;
    invitation_stats?: InvitationStats;
    guest_stats?: GuestStats;
    confirmation_rate?: number;
    capacity_utilization?: number;
}

export default function Invitations({ auth, url = { path: '' }, invitations = [], events = [], event, invitation_stats, guest_stats, confirmation_rate, capacity_utilization }: InvitationsPageProps) {
    // Inicializar searchTerm desde la URL
    const urlParams = new URLSearchParams(window.location.search);
    const initialSearchTerm = urlParams.get('search') || '';
    const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
    const [hideInvitationsList, setHideInvitationsList] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [invitationToEmail, setInvitationToEmail] = useState<Invitation | null>(null);
    const [isSendingEmail, setIsSendingEmail] = useState(false);
    const [showInvitationForm, setShowInvitationForm] = useState(false);
    // Inicializar activeTab desde URL para evitar flash
    const getInitialTab = (): 'inicio' | 'listado' => {
        const urlParams = new URLSearchParams(window.location.search);
        const tabParam = urlParams.get('tab');
        return tabParam === 'listado' ? 'listado' : 'inicio';
    };
    const [activeTab, setActiveTab] = useState<'inicio' | 'listado'>(getInitialTab());
    const [isExporting, setIsExporting] = useState(false);
    const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
    const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

    // Determinar si las invitaciones están paginadas
    const isPaginated = invitations && typeof invitations === 'object' && 'data' in invitations;
    const invitationData = isPaginated ? (invitations as any).data : (invitations as Invitation[]);
    const paginationInfo = isPaginated ? (invitations as any) : null;
    
    // Debug: Log pagination info to console
    console.log('Debug - isPaginated:', isPaginated);
    console.log('Debug - invitations type:', typeof invitations);
    console.log('Debug - invitations:', invitations);
    console.log('Debug - paginationInfo:', paginationInfo);
    console.log('Debug - invitationData length:', invitationData?.length);

    // Inicializar término de búsqueda desde URL
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const searchParam = urlParams.get('search');
        
        if (searchParam) {
            setSearchTerm(searchParam);
        }
    }, []);

    const handleCreateInvitation = (eventId?: number) => {
        // Ocultar todo el contenido y mostrar solo el formulario
        setShowInvitationForm(true);
        setHideInvitationsList(true);
        setActiveTab('listado'); // Cambiar a listado para ocultar estadísticas
    };

    const handleCloseForm = () => {
        setShowInvitationForm(false);
        setSelectedEventId(null);
        setHideInvitationsList(false);
    };

    const canCreateInvitations = auth.user.role === 'super_admin' || auth.user.role === 'client';

    const handleSendEmail = (invitation: Invitation) => {
        setInvitationToEmail(invitation);
        setShowEmailModal(true);
    };

    const confirmSendEmail = () => {
        if (!invitationToEmail) return;
        
        setIsSendingEmail(true);
        router.post(`/api/invitations/${invitationToEmail.id}/send-email`, {}, {
            onSuccess: () => {
                setShowEmailModal(false);
                setInvitationToEmail(null);
                setIsSendingEmail(false);
            },
            onError: (errors) => {
                console.error('Error al enviar email de invitación:', errors);
                setIsSendingEmail(false);
            }
        });
    };

    const cancelSendEmail = () => {
        if (isSendingEmail) return;
        setShowEmailModal(false);
        setInvitationToEmail(null);
    };

    const handleExportCSV = () => {
        if (!event) return;
        
        setIsExporting(true);
        window.location.href = `/invitations/export?event_id=${event.id}`;
        
        setTimeout(() => {
            setIsExporting(false);
        }, 2000);
    };

    return (
        <AuthenticatedLayout
            header={<AuthenticatedHeader path={url.path} />}
        >
            <Head title="Gestión de Invitaciones" />

            <div className="py-6">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    {/* Breadcrumb Navigation */}
                    <nav className="flex mb-6" aria-label="Breadcrumb">
                        <ol className="inline-flex items-center space-x-1 md:space-x-3">
                            <li className="inline-flex items-center">
                                <a href="/dashboard" className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600 dark:text-gray-400 dark:hover:text-white">
                                    <svg className="w-3 h-3 mr-2.5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="m19.707 9.293-2-2-7-7a1 1 0 0 0-1.414 0l-7 7-2 2a1 1 0 0 0 1.414 1.414L9 3.414V19a1 1 0 0 0 2 0V3.414l7.293 7.293a1 1 0 0 0 1.414-1.414Z"/>
                                    </svg>
                                    Dashboard
                                </a>
                            </li>
                            <li>
                                <div className="flex items-center">
                                    <svg className="w-3 h-3 text-gray-400 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                                    </svg>
                                    <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2 dark:text-gray-400">Gestión de Invitaciones</span>
                                </div>
                            </li>
                            {event && (
                                <li aria-current="page">
                                    <div className="flex items-center">
                                        <svg className="w-3 h-3 text-gray-400 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                                        </svg>
                                        <span className="ml-1 text-sm font-medium text-blue-600 md:ml-2 dark:text-blue-400">{event.name}</span>
                                    </div>
                                </li>
                            )}
                        </ol>
                    </nav>

                    {/* Page Title */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                            Gestión de Invitaciones
                        </h1>
                        {event ? (
                            <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
                                Administra las invitaciones para <span className="font-medium text-gray-900 dark:text-white">{event.name}</span>
                            </p>
                        ) : (
                            <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
                                Administra las invitaciones de tus eventos
                            </p>
                        )}
                    </div>

                    {/* Tabs Navigation */}
                    {event && (
                        <div className="mb-8">
                            <div className="border-b border-gray-200 dark:border-gray-700">
                                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                                    <button
                                        onClick={() => setActiveTab('inicio')}
                                        className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                                            activeTab === 'inicio'
                                                ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                    >
                                        Inicio
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('listado')}
                                        className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                                            activeTab === 'listado'
                                                ? 'border-blue-500 text-blue-600 dark:text-blue-400 dark:border-blue-400'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                    >
                                        Listado de Invitados
                                    </button>
                                </nav>
                            </div>
                        </div>
                    )}

                    {/* Tab Inicio - Información del Evento y Estadísticas */}
                    {event && activeTab === 'inicio' && (
                        <>
                            {/* Información del Evento */}
                            <div className="mb-8 bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl shadow-lg overflow-hidden">
                                <div className="p-6 text-white">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <h2 className="text-2xl font-bold mb-4">{event.name}</h2>
                                            
                                            {/* Información básica en una sola fila */}
                                            

                                            {/* Información compacta del recinto y zonas */}
                                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                                {/* Información del recinto */}
                                                {event.venue && (
                                                    <div className="lg:col-span-1">
                                                        <h3 className="text-sm font-semibold mb-2 text-blue-100">Información del Recinto</h3>
                                                        <div className="space-y-1">
                                                            {/* Nombre del recinto */}
                                                            <div className="flex items-center">
                                                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                                </svg>
                                                                <span className="text-white text-xs font-medium">{event.venue.name}</span>
                                                            </div>
                                                            
                                                            {/* Dirección */}
                                                            <div className="flex items-center">
                                                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                                </svg>
                                                                <span className="text-white text-xs">{event.venue.address}</span>
                                                            </div>
                                                            
                                                            {/* Capacidad total y zonas */}
                                                            <div className="flex items-center">
                                                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                                </svg>
                                                                <span className="text-white text-xs">
                                                                    Capacidad: {event.venue.zones ? 
                                                                        event.venue.zones.filter(zone => zone.is_active).reduce((total, zone) => total + (zone.capacity || 0), 0).toLocaleString() :
                                                                        'N/A'
                                                                    } personas
                                                                </span>
                                                            </div>
                                                            
                                                            {/* Número de zonas */}
                                                            {event.venue.zones && event.venue.zones.filter(zone => zone.is_active).length > 0 && (
                                                                <div className="flex items-center">
                                                                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                                                    </svg>
                                                                    <span className="text-white text-xs">
                                                                        {event.venue.zones.filter(zone => zone.is_active).length} zona{event.venue.zones.filter(zone => zone.is_active).length !== 1 ? 's' : ''}
                                                                    </span>
                                                                </div>
                                                            )}
                                                            
                                                            {/* Descripción */}
                                                            {event.venue.description && (
                                                                <div className="text-blue-200 text-xs">{event.venue.description}</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                {/* Zonas disponibles */}
                                                {event.venue?.zones && event.venue.zones.length > 0 && (
                                                    <div className="lg:col-span-1">
                                                        <h3 className="text-sm font-semibold mb-2 text-blue-100">Zonas Disponibles</h3>
                                                        <div className="space-y-1">
                                                            {event.venue.zones.filter(zone => zone.is_active).slice(0, 3).map((zone) => (
                                                                <div key={zone.id} className="flex justify-between items-center bg-blue-700/20 rounded px-2 py-1">
                                                                    <span className="text-white text-xs">{zone.name}</span>
                                                                    <span className="text-blue-200 text-xs">{zone.capacity}</span>
                                                                </div>
                                                            ))}
                                                            {event.venue.zones.filter(zone => zone.is_active).length > 3 && (
                                                                <div className="text-blue-300 text-xs">
                                                                    +{event.venue.zones.filter(zone => zone.is_active).length - 3} más
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Sesiones del evento */}
                                                {event.sessions && event.sessions.length > 0 && (
                                                    <div className="lg:col-span-1">
                                                        <h3 className="text-sm font-semibold mb-2 text-blue-100">Fechas de Sesiones</h3>
                                                        <div className="space-y-1">
                                                            {event.sessions.slice(0, 3).map((session) => (
                                                                <div key={session.id} className="bg-blue-700/20 rounded px-2 py-1">
                                                                    <div className="text-white text-xs">
                                                                        {session.session_date ? 
                                                                            new Date(session.session_date).toLocaleDateString('es-ES', { 
                                                                                day: 'numeric', 
                                                                                month: 'short' 
                                                                            }) :
                                                                            'Fecha pendiente'
                                                                        }
                                                                    </div>
                                                                    <div className="text-blue-200 text-xs">
                                                                        {session.start_time} - {session.end_time}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                            {event.sessions.length > 3 && (
                                                                <div className="text-blue-300 text-xs">
                                                                    +{event.sessions.length - 3} más
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        
                                        <div className="text-right ml-6">
                                            <div className="mt-2">
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                                    event.status === 'publicado' ? 'bg-green-100 text-green-800' :
                                                    event.status === 'borrador' ? 'bg-yellow-100 text-yellow-800' :
                                                    event.status === 'finalizado' ? 'bg-blue-100 text-blue-800' :
                                                    'bg-red-100 text-red-800'
                                                }`}>
                                                    {event.status === 'publicado' ? 'Publicado' :
                                                     event.status === 'borrador' ? 'Borrador' : 
                                                     event.status === 'finalizado' ? 'Finalizado' : 'Cancelado'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Dashboard de estadísticas */}
                            {invitation_stats && guest_stats && confirmation_rate !== undefined && capacity_utilization !== undefined ? (
                                <div className="mb-8">
                                    {/* Métricas Principales */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                                        {/* Total Invitaciones */}
                                        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg rounded-xl">
                                            <div className="p-6">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0">
                                                        <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                                                        </svg>
                                                    </div>
                                                    <div className="ml-5 w-0 flex-1">
                                                        <dl>
                                                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                                                                Invitados Paraguas
                                                            </dt>
                                                            <dd className="text-3xl font-bold text-gray-900 dark:text-white">
                                                                {guest_stats.umbrella_guests}
                                                            </dd>
                                                            <dd className="text-sm text-gray-600 dark:text-gray-300">
                                                                Confirmados: {guest_stats.confirmed} | Pendientes: {guest_stats.pending}
                                                            </dd>
                                                        </dl>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Total Invitados */}
                                        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg rounded-xl">
                                            <div className="p-6">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0">
                                                        <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                        </svg>
                                                    </div>
                                                    <div className="ml-5 w-0 flex-1">
                                                        <dl>
                                                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                                                                Total Invitados
                                                            </dt>
                                                            <dd className="text-3xl font-bold text-gray-900 dark:text-white">
                                                                {guest_stats.total}
                                                </dd>
                                                <dd className="text-sm text-gray-600 dark:text-gray-300">
                                                    Paraguas: {guest_stats.umbrella_guests} | Adicionales: {guest_stats.additional_guests}
                                                </dd>
                                            </dl>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Tasa de Confirmación */}
                            <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg rounded-xl">
                                <div className="p-6">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <svg className="h-8 w-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                            </svg>
                                        </div>
                                        <div className="ml-5 w-0 flex-1">
                                            <dl>
                                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                                                    Tasa de Confirmación
                                                </dt>
                                                <dd className="text-3xl font-bold text-gray-900 dark:text-white">
                                                    {confirmation_rate.toFixed(1)}%
                                                </dd>
                                                <dd className="mt-1">
                                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                                        <div 
                                                            className="bg-purple-600 h-2 rounded-full transition-all duration-300" 
                                                            style={{ width: `${Math.min(confirmation_rate, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                </dd>
                                            </dl>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Utilización de Capacidad */}
                            <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg rounded-xl">
                                <div className="p-6">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <svg className="h-8 w-8 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                            </svg>
                                        </div>
                                        <div className="ml-5 w-0 flex-1">
                                            <dl>
                                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                                                    Capacidad del Evento
                                                </dt>
                                                <dd className="text-3xl font-bold text-gray-900 dark:text-white">
                                                    {capacity_utilization.toFixed(1)}%
                                                </dd>
                                                <dd className="mt-1">
                                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                                        <div 
                                                            className="bg-orange-600 h-2 rounded-full transition-all duration-300" 
                                                            style={{ width: `${Math.min(capacity_utilization, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                </dd>
                                            </dl>
                                        </div>
                                    </div>
                                </div>
                            </div>
                                    </div>

                                    {/* Métricas Detalladas */}
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                                        {/* Desglose de Invitados Paraguas */}
                                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Desglose de Invitados Paraguas</h3>
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Total Paraguas</span>
                                                    </div>
                                                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{guest_stats.umbrella_guests}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Confirmados</span>
                                                    </div>
                                                    <span className="text-lg font-bold text-green-600 dark:text-green-400">{guest_stats.confirmed}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Pendientes</span>
                                                    </div>
                                                    <span className="text-lg font-bold text-yellow-600 dark:text-yellow-400">{guest_stats.pending}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Rechazados</span>
                                                    </div>
                                                    <span className="text-lg font-bold text-red-600 dark:text-red-400">{guest_stats.rejected}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Desglose de Invitados */}
                                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Desglose de Invitados</h3>
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-purple-500 rounded-full mr-3"></div>
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Total Invitados</span>
                                                    </div>
                                                    <span className="text-lg font-bold text-purple-600 dark:text-purple-400">{guest_stats.total}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-indigo-500 rounded-full mr-3"></div>
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Invitados Paraguas</span>
                                                    </div>
                                                    <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{guest_stats.umbrella_guests}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-teal-500 rounded-full mr-3"></div>
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Invitados Adicionales</span>
                                                    </div>
                                                    <span className="text-lg font-bold text-teal-600 dark:text-teal-400">{guest_stats.additional_guests}</span>
                                                </div>
                                                <div className="flex justify-between items-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-emerald-500 rounded-full mr-3"></div>
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Confirmados</span>
                                                    </div>
                                                    <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{guest_stats.confirmed}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Gráfico de Progreso y Acciones Rápidas */}
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                        {/* Progreso de Confirmaciones */}
                                        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Progreso de Confirmaciones</h3>
                                            <div className="space-y-6">
                                                {/* Barra de progreso principal */}
                                                <div>
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Tasa de Confirmación</span>
                                                        <span className="text-2xl font-bold text-gray-900 dark:text-white">{confirmation_rate.toFixed(1)}%</span>
                                                    </div>
                                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                                                        <div 
                                                            className="bg-gradient-to-r from-green-500 to-emerald-600 h-4 rounded-full transition-all duration-500 ease-out" 
                                                            style={{ width: `${Math.min(confirmation_rate, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                </div>

                                                {/* Barra de capacidad */}
                                                <div>
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Utilización de Capacidad</span>
                                                        <span className="text-xl font-bold text-gray-900 dark:text-white">{capacity_utilization.toFixed(1)}%</span>
                                                    </div>
                                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                                                        <div 
                                                            className={`h-3 rounded-full transition-all duration-500 ease-out ${
                                                                capacity_utilization > 90 ? 'bg-gradient-to-r from-red-500 to-red-600' :
                                                                capacity_utilization > 70 ? 'bg-gradient-to-r from-yellow-500 to-orange-600' :
                                                                'bg-gradient-to-r from-blue-500 to-blue-600'
                                                            }`}
                                                            style={{ width: `${Math.min(capacity_utilization, 100)}%` }}
                                                        ></div>
                                                    </div>
                                                </div>

                                                {/* Estadísticas rápidas */}
                                                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                                    <div className="text-center">
                                                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">{guest_stats.confirmed}</div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">Confirmados</div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{guest_stats.pending}</div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">Pendientes</div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-2xl font-bold text-red-600 dark:text-red-400">{guest_stats.rejected}</div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">Rechazados</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
                                    <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No hay estadísticas disponibles</h3>
                                    <p className="text-gray-500 dark:text-gray-400">Las estadísticas se mostrarán cuando haya invitaciones para este evento.</p>
                                </div>
                            )}
                        </>
                    )}


                    {/* Contenido de tabs */}
                    {(!event || activeTab === 'listado') && !showInvitationForm && (
                        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg sm:rounded-xl">
                            <div className="p-8">
                                {/* Filtros de búsqueda y estado */}
                                <div className="mb-6">
                                    {/* Barra de controles en una sola fila */}
                                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                        {/* Barra de búsqueda */}
                                        <div className="relative flex-1 lg:max-w-md">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                                </svg>
                                            </div>
                                            <input
                                                type="text"
                                                placeholder="Buscar por nombre del invitado..."
                                                value={searchTerm}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    setSearchTerm(value);
                                                    
                                                    if (searchTimeout) {
                                                        clearTimeout(searchTimeout);
                                                    }
                                                    
                                                    const newTimeout = setTimeout(() => {
                                                        const params = new URLSearchParams(window.location.search);
                                                        if (value.trim()) {
                                                            params.set('search', value.trim());
                                                            params.set('page', '1');
                                                        } else {
                                                            params.delete('search');
                                                            params.delete('page');
                                                        }
                                                        
                                                        // Obtener event_id de la URL actual o del evento prop
                                                        const currentEventId = event?.id || new URLSearchParams(window.location.search).get('event_id');
                                                        if (currentEventId) {
                                                            params.set('event_id', currentEventId.toString());
                                                        }
                                                        
                                                        // Si estamos en una página de evento específico, usar esa ruta
                                                        const isEventPage = window.location.pathname.includes('/events/') && window.location.pathname.includes('/invitations');
                                                        const targetUrl = isEventPage ? window.location.pathname : '/invitations';
                                                        
                                                        router.visit(targetUrl, { 
                                                            method: 'get',
                                                            data: Object.fromEntries(params),
                                                            preserveState: true,
                                                            preserveScroll: true,
                                                            only: ['invitations']
                                                        });
                                                    }, 300);
                                                    
                                                    setSearchTimeout(newTimeout);
                                                }}
                                                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                            />
                                        </div>
                                        
                                        {/* Controles de filtro y acciones */}
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                            {/* Filtro por estado */}
                                            <div className="flex items-center space-x-2">
                                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                                                    Filtrar por estado:
                                                </label>
                                                <select
                                                    value={new URLSearchParams(window.location.search).get('status') || ''}
                                                    onChange={(e) => {
                                                        const params = new URLSearchParams(window.location.search);
                                                        if (e.target.value) {
                                                            params.set('status', e.target.value);
                                                            params.set('page', '1');
                                                        } else {
                                                            params.delete('status');
                                                            params.delete('page');
                                                        }
                                                        
                                                        // Si estamos en una página de evento específico, usar esa ruta
                                                        const isEventPage = window.location.pathname.includes('/events/') && window.location.pathname.includes('/invitations');
                                                        const targetUrl = isEventPage ? window.location.pathname : '/invitations';
                                                        
                                                        router.visit(targetUrl, { 
                                                            method: 'get',
                                                            data: Object.fromEntries(params),
                                                            preserveState: true,
                                                            preserveScroll: true,
                                                            only: ['invitations']
                                                        });
                                                    }}
                                                    className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                                >
                                                    <option value="">Todos los estados</option>
                                                    <option value="pendiente">Pendiente</option>
                                                    <option value="confirmada">Confirmada</option>
                                                    <option value="cancelada">Cancelada</option>
                                                    <option value="aprobada">Aprobada</option>
                                                    <option value="declinada">Declinada</option>
                                                </select>
                                            </div>
                                            
                                            {/* Botones de acción */}
                                            <div className="flex items-center space-x-2">
                                                {canCreateInvitations && (
                                                    <button
                                                        onClick={() => handleCreateInvitation()}
                                                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm whitespace-nowrap"
                                                    >
                                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                                        </svg>
                                                        Nueva Invitación
                                                    </button>
                                                )}
                                                {invitationData.length > 0 && (
                                                    <button
                                                        onClick={handleExportCSV}
                                                        disabled={isExporting}
                                                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 text-sm whitespace-nowrap"
                                                    >
                                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                        {isExporting ? 'Exportando...' : 'Exportar CSV'}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {!hideInvitationsList && invitationData.length === 0 && !showInvitationForm ? (
                                <div className="text-center py-12">
                                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z" />
                                    </svg>
                                    <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                                        No hay invitaciones
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                        {events.length === 0 
                                            ? "Primero necesitas crear un evento para poder enviar invitaciones."
                                            : canCreateInvitations 
                                                ? "Comienza enviando tu primera invitación." 
                                                : "No tienes invitaciones asignadas aún."
                                        }
                                    </p>
                                    {events.length === 0 && canCreateInvitations && (
                                        <div className="mt-6">
                                            <a
                                                href="/events"
                                                className="inline-flex items-center px-4 py-2 bg-green-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-green-700 focus:bg-green-700 active:bg-green-900 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                            >
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                                </svg>
                                                Crear Primer Evento
                                            </a>
                                        </div>
                                    )}
                                </div>
                                ) : !hideInvitationsList && invitationData.length > 0 ? (
                                <>
                                <InvitationList 
                                    invitations={invitationData} 
                                    userRole={auth.user?.role}
                                    onCreateInvitation={handleCreateInvitation}
                                    eventId={events[0]?.id}
                                    paginationInfo={paginationInfo}
                                    onApprove={(invitationId) => {
                                        const invitation = invitationData.find((inv: Invitation) => inv.id === invitationId);
                                        if (invitation) {
                                            router.patch(`/events/${invitation.event_id}/invitations/${invitationId}/approve`, {}, {
                                                onSuccess: () => {
                                                    // La página se recargará automáticamente
                                                },
                                                onError: (errors) => {
                                                    console.error('Error al aprobar invitación:', errors);
                                                }
                                            });
                                        }
                                    }}
                                    onDecline={(invitationId) => {
                                        const invitation = invitationData.find((inv: Invitation) => inv.id === invitationId);
                                        if (invitation) {
                                            router.patch(`/events/${invitation.event_id}/invitations/${invitationId}/decline`, {}, {
                                                onSuccess: () => {
                                                    // La página se recargará automáticamente
                                                },
                                                onError: (errors) => {
                                                    console.error('Error al declinar invitación:', errors);
                                                }
                                            });
                                        }
                                    }}
                                    onApproveQr={(invitationId, qrId) => {
                                        const invitation = invitationData.find((inv: Invitation) => inv.id === invitationId);
                                        if (invitation) {
                                            router.patch(`/events/${invitation.event_id}/invitations/${invitationId}/qrs/${qrId}/approve`, {}, {
                                                onSuccess: () => {
                                                    // La página se recargará automáticamente
                                                },
                                                onError: (errors) => {
                                                    console.error('Error al aprobar QR individual:', errors);
                                                }
                                            });
                                        }
                                    }}
                                    onDeclineQr={(invitationId, qrId) => {
                                        const invitation = invitationData.find((inv: Invitation) => inv.id === invitationId);
                                        if (invitation) {
                                            router.patch(`/events/${invitation.event_id}/invitations/${invitationId}/qrs/${qrId}/decline`, {}, {
                                                onSuccess: () => {
                                                    // La página se recargará automáticamente
                                                },
                                                onError: (errors) => {
                                                    console.error('Error al declinar QR individual:', errors);
                                                }
                                            });
                                        }
                                    }}
                                    onResendEmail={(invitationId) => {
                                        const invitation = invitationData.find((inv: Invitation) => inv.id === invitationId);
                                        if (invitation) {
                                            handleSendEmail(invitation);
                                        }
                                    }}
                                    onResendGuestEmail={(guestId) => {
                                        // Funcionalidad de reenvío de email individual
                                        console.log('Reenviar email a invitado:', guestId);
                                    }}
                                    />
                                </>
                                ) : null}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Email Confirmation Modal */}
            {showEmailModal && invitationToEmail && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        {/* Overlay */}
                        <div 
                            className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" 
                            aria-hidden="true"
                            onClick={cancelSendEmail}
                        ></div>

                        {/* Modal */}
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
                            <div className="sm:flex sm:items-start">
                                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/20 sm:mx-0 sm:h-10 sm:w-10">
                                    <svg className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100" id="modal-title">
                                        Enviar Invitación por Email
                                    </h3>
                                    <div className="mt-2">
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            ¿Estás seguro de que quieres enviar la invitación por email a <span className="font-semibold text-gray-900 dark:text-gray-100">{invitationToEmail.guests.find(g => g.is_umbrella_guest)?.name || 'el invitado'}</span>?
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            Se enviará un email con los detalles del evento y opciones para aceptar o rechazar la invitación.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                                <button
                                    type="button"
                                    disabled={isSendingEmail}
                                    onClick={confirmSendEmail}
                                    className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm transition-colors duration-200 ${
                                        isSendingEmail 
                                            ? 'bg-blue-400 cursor-not-allowed' 
                                            : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
                                    }`}
                                >
                                    {isSendingEmail ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Enviando...
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                            Enviar Email
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    disabled={isSendingEmail}
                                    onClick={cancelSendEmail}
                                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm transition-colors duration-200 disabled:opacity-50"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Invitation Form */}
            {showInvitationForm && (
                <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg sm:rounded-xl">
                    <div className="p-8">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Nueva Invitación</h2>
                            <button
                                onClick={handleCloseForm}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <InvitationForm
                            events={events}
                            selectedEventId={selectedEventId || event?.id}
                            onCancel={handleCloseForm}
                            userRole={auth.user.role}
                        />
                    </div>
                </div>
            )}

            {/* Guest Email Confirmation Modal */}
            {showEmailModal && invitationToEmail && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                        <div className="relative inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
                            <div className="sm:flex sm:items-start">
                                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 sm:mx-0 sm:h-10 sm:w-10">
                                    <svg className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-gray-100" id="modal-title">
                                        Enviar Invitación por Email
                                    </h3>
                                    <div className="mt-2">
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            ¿Estás seguro de que quieres enviar la invitación por email a este invitado?
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                                <button
                                    type="button"
                                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={isSendingEmail}
                                    onClick={() => {
                                        setIsSendingEmail(true);
                                        router.post(`/api/invitations/${invitationToEmail.id}/send-email`, {}, {
                                            onSuccess: (response) => {
                                                setShowEmailModal(false);
                                                setInvitationToEmail(null);
                                                setIsSendingEmail(false);
                                                // Recargar la página para mostrar cambios
                                                router.reload();
                                            },
                                            onError: (errors) => {
                                                console.error('Error al enviar email:', errors);
                                                setIsSendingEmail(false);
                                            },
                                            onFinish: () => {
                                                setIsSendingEmail(false);
                                            }
                                        });
                                    }}
                                >
                                    {isSendingEmail ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Enviando...
                                        </>
                                    ) : (
                                        'Enviar Email'
                                    )}
                                </button>
                                <button
                                    type="button"
                                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
                                    onClick={() => {
                                        setShowEmailModal(false);
                                        setInvitationToEmail(null);
                                    }}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
