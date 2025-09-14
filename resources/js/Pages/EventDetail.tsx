import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import AuthenticatedHeader from '@/Components/AuthenticatedHeader';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { useState } from 'react';

interface Event {
    id: number;
    name: string;
    description: string;
    date: string;
    time: string;
    venue: string;
    capacity: number;
    status: string;
    client_id: number;
    client?: {
        id: number;
        name: string;
        company_name: string;
    };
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
}

interface QrStats {
    total: number;
    available: number;
    assigned: number;
    used: number;
}

interface RecentActivity {
    id: number;
    type: string;
    description: string;
    created_at: string;
}

interface EventDetailProps extends PageProps {
    event: Event;
    invitation_stats: InvitationStats;
    guest_stats: GuestStats;
    qr_stats: QrStats;
    recent_activity: RecentActivity[];
    capacity_utilization: number;
    confirmation_rate: number;
}

export default function EventDetail({ 
    auth, 
    url, 
    event, 
    invitation_stats, 
    guest_stats, 
    qr_stats, 
    recent_activity, 
    capacity_utilization, 
    confirmation_rate 
}: EventDetailProps) {
    const userRole = auth.user.role;
    const isAdmin = userRole === 'super_admin';
    const isClient = userRole === 'client';
    const [isExporting, setIsExporting] = useState(false);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatTime = (timeString: string) => {
        return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'publicado':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'borrador':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'cancelado':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    const exportEventData = () => {
        setIsExporting(true);
        
        const params = new URLSearchParams({
            event_id: event.id.toString(),
            format: 'csv'
        });
        
        window.location.href = `/dashboard/export?${params.toString()}`;
        
        setTimeout(() => setIsExporting(false), 2000);
    };

    return (
        <AuthenticatedLayout
            header={<AuthenticatedHeader path={url.path} />}
        >
            <Head title={`Evento: ${event.name}`} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {/* Header del evento */}
                    <div className="mb-8 bg-white dark:bg-gray-800 shadow-sm rounded-lg">
                        <div className="px-6 py-8">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                                <div className="mb-4 lg:mb-0">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                            {event.name}
                                        </h1>
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(event.status)}`}>
                                            {event.status}
                                        </span>
                                    </div>
                                    <div className="space-y-2 text-gray-600 dark:text-gray-400">
                                        <div className="flex items-center gap-2">
                                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a1 1 0 011-1h6a1 1 0 011 1v4h3a2 2 0 012 2v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2h3z" />
                                            </svg>
                                            <span>{formatDate(event.date)} a las {formatTime(event.time)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            <span>{event.venue}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                            </svg>
                                            <span>Capacidad: {event.capacity} personas</span>
                                        </div>
                                        {event.client && (
                                            <div className="flex items-center gap-2">
                                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                </svg>
                                                <span>Cliente: {event.client.company_name || event.client.name}</span>
                                            </div>
                                        )}
                                    </div>
                                    {event.description && (
                                        <p className="mt-4 text-gray-700 dark:text-gray-300">
                                            {event.description}
                                        </p>
                                    )}
                                </div>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <button
                                        onClick={exportEventData}
                                        disabled={isExporting}
                                        className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50 text-sm font-medium"
                                    >
                                        {isExporting ? 'Exportando...' : 'Exportar Datos'}
                                    </button>
                                    <Link href={`/events/${event.id}/invitations`}>
                                        <PrimaryButton>
                                            Ver Invitaciones
                                        </PrimaryButton>
                                    </Link>
                                    <Link href={`/events/${event.id}/qr-codes`}>
                                        <SecondaryButton>
                                            Códigos QR
                                        </SecondaryButton>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Métricas principales */}
                    <div className="mb-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {/* Invitaciones */}
                            <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="p-6">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <svg className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                        <div className="ml-4 flex-1">
                                            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Invitaciones
                                            </div>
                                            <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {invitation_stats.total}
                                            </div>
                                            <div className="text-xs text-green-600 dark:text-green-400">
                                                {invitation_stats.confirmed} confirmadas
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Invitados */}
                            <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="p-6">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <svg className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                            </svg>
                                        </div>
                                        <div className="ml-4 flex-1">
                                            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Invitados
                                            </div>
                                            <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {guest_stats.total}
                                            </div>
                                            <div className="text-xs text-green-600 dark:text-green-400">
                                                {guest_stats.confirmed} confirmados
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Códigos QR */}
                            <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="p-6">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <svg className="h-8 w-8 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                                            </svg>
                                        </div>
                                        <div className="ml-4 flex-1">
                                            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Códigos QR
                                            </div>
                                            <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {qr_stats.total}
                                            </div>
                                            <div className="text-xs text-green-600 dark:text-green-400">
                                                {qr_stats.used} usados
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Utilización */}
                            <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="p-6">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <svg className="h-8 w-8 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                            </svg>
                                        </div>
                                        <div className="ml-4 flex-1">
                                            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Utilización
                                            </div>
                                            <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {capacity_utilization}%
                                            </div>
                                            <div className="text-xs text-blue-600 dark:text-blue-400">
                                                {confirmation_rate}% confirmación
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Estadísticas detalladas */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        {/* Estados de Invitaciones */}
                        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg">
                            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                    Estados de Invitaciones
                                </h3>
                            </div>
                            <div className="p-6">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Confirmadas</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-green-500 h-2 rounded-full" 
                                                    style={{width: `${invitation_stats.total > 0 ? (invitation_stats.confirmed / invitation_stats.total) * 100 : 0}%`}}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{invitation_stats.confirmed}</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Pendientes</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-yellow-500 h-2 rounded-full" 
                                                    style={{width: `${invitation_stats.total > 0 ? (invitation_stats.pending / invitation_stats.total) * 100 : 0}%`}}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{invitation_stats.pending}</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Rechazadas</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-red-500 h-2 rounded-full" 
                                                    style={{width: `${invitation_stats.total > 0 ? (invitation_stats.rejected / invitation_stats.total) * 100 : 0}%`}}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{invitation_stats.rejected}</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Canceladas</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-gray-500 h-2 rounded-full" 
                                                    style={{width: `${invitation_stats.total > 0 ? (invitation_stats.cancelled / invitation_stats.total) * 100 : 0}%`}}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{invitation_stats.cancelled}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Estados de QR Codes */}
                        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg">
                            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                    Estados de Códigos QR
                                </h3>
                            </div>
                            <div className="p-6">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Disponibles</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-blue-500 h-2 rounded-full" 
                                                    style={{width: `${qr_stats.total > 0 ? (qr_stats.available / qr_stats.total) * 100 : 0}%`}}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{qr_stats.available}</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Asignados</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-yellow-500 h-2 rounded-full" 
                                                    style={{width: `${qr_stats.total > 0 ? (qr_stats.assigned / qr_stats.total) * 100 : 0}%`}}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{qr_stats.assigned}</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Usados</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-green-500 h-2 rounded-full" 
                                                    style={{width: `${qr_stats.total > 0 ? (qr_stats.used / qr_stats.total) * 100 : 0}%`}}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{qr_stats.used}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actividad reciente */}
                    {recent_activity && recent_activity.length > 0 && (
                        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg">
                            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                    Actividad Reciente
                                </h3>
                            </div>
                            <div className="p-6">
                                <div className="space-y-4">
                                    {recent_activity.map((activity) => (
                                        <div key={activity.id} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                            <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                                            <div className="flex-1">
                                                <p className="text-sm text-gray-900 dark:text-white">
                                                    {activity.description}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                    {new Date(activity.created_at).toLocaleString('es-ES')}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
