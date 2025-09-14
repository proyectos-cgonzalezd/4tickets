import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { PageProps } from '@/types';
import AuthenticatedHeader from '@/Components/AuthenticatedHeader';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';

interface DashboardStats {
    events: number;
    active_events: number;
    published_events: number;
    draft_events: number;
    invitations: number;
    confirmed_invitations: number;
    pending_invitations: number;
    tickets: number;
    users: number;
    guests: number;
    recent_events: Array<{
        id: number;
        name: string;
        date_time: string;
        status: string;
    }>;
}

interface DashboardProps extends PageProps {
    stats: DashboardStats;
}

export default function Dashboard({ auth, url, stats }: DashboardProps) {
    const userRole = auth.user.role;
    const isAdmin = userRole === 'super_admin';
    const isClient = userRole === 'client';

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-ES', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <AuthenticatedLayout
            header={<AuthenticatedHeader path={url.path} />}
        >
            <Head title="Dashboard" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {/* Bienvenida personalizada */}
                    <div className="mb-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg">
                        <div className="px-6 py-8 text-white">
                            <h1 className="text-3xl font-bold mb-2">
                                ¡Bienvenid@, {auth.user.name}!
                            </h1>
                            <p className="text-blue-100 mb-4">
                                {isAdmin && 'Panel de Super Administrador - Gestión completa del sistema'}
                                {isClient && `Panel de Cliente - ${auth.user.company_name || 'Gestión de tus eventos'}`}
                                {!isAdmin && !isClient && 'Panel de Usuario'}
                            </p>
                            <div className="flex gap-3">
                                {isClient && (
                                    <Link href="/events/create">
                                        <PrimaryButton className="bg-white text-blue-600 hover:bg-gray-100">
                                            Crear Evento
                                        </PrimaryButton>
                                    </Link>
                                )}
                                {isAdmin && (
                                    <>
                                        <Link href="/users">
                                            <PrimaryButton className="bg-black text-blue-600 hover:bg-gray-100">
                                                Gestionar Usuarios
                                            </PrimaryButton>
                                        </Link>
                                        <Link href="/events">
                                            <SecondaryButton className="border-white text-black hover:bg-black hover:text-blue-600">
                                                Ver Todos los Eventos
                                            </SecondaryButton>
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Estadísticas principales */}
                    <div className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                            Resumen General
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {/* Eventos */}
                            <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="p-6">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <svg className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a1 1 0 011-1h6a1 1 0 011 1v4h3a2 2 0 012 2v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2h3z" />
                                            </svg>
                                        </div>
                                        <div className="ml-4 flex-1">
                                            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                {isClient ? 'Mis Eventos' : 'Total Eventos'}
                                            </div>
                                            <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {stats?.events || 0}
                                            </div>
                                            {stats?.active_events !== undefined && (
                                                <div className="text-xs text-green-600 dark:text-green-400">
                                                    {stats.active_events} activos
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Invitaciones */}
                            <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="p-6">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <svg className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                        <div className="ml-4 flex-1">
                                            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Invitaciones
                                            </div>
                                            <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {stats?.invitations || 0}
                                            </div>
                                            {stats?.confirmed_invitations !== undefined && (
                                                <div className="text-xs text-green-600 dark:text-green-400">
                                                    {stats.confirmed_invitations} confirmadas
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Tickets */}
                            <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="p-6">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <svg className="h-8 w-8 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a1 1 0 001 1h1a1 1 0 001-1V7a2 2 0 00-2-2H5zM5 14a2 2 0 00-2 2v3a1 1 0 001 1h1a1 1 0 001-1v-3a2 2 0 00-2-2H5z" />
                                            </svg>
                                        </div>
                                        <div className="ml-4 flex-1">
                                            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Tickets Generados
                                            </div>
                                            <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {stats?.tickets || 0}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Usuarios (solo para admin) */}
                            {isAdmin && (
                                <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-lg border border-gray-200 dark:border-gray-700">
                                    <div className="p-6">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <svg className="h-8 w-8 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                                                </svg>
                                            </div>
                                            <div className="ml-4 flex-1">
                                                <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                    Usuarios Registrados
                                                </div>
                                                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                    {stats?.users || 0}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Eventos recientes */}
                    {stats?.recent_events && stats.recent_events.length > 0 && (
                        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg">
                            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                    {isClient ? 'Mis Eventos Recientes' : 'Eventos Recientes'}
                                </h3>
                            </div>
                            <div className="p-6">
                                <div className="space-y-4">
                                    {stats.recent_events.map((event) => (
                                        <div key={event.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                            <div>
                                                <h4 className="font-medium text-gray-900 dark:text-gray-100">
                                                    {event.name}
                                                </h4>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    {formatDate(event.date_time)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    event.status === 'publicado' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                                                    event.status === 'borrador' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                                                    'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
                                                }`}>
                                                    {event.status}
                                                </span>
                                                <Link href={`/events/${event.id}`}>
                                                    <SecondaryButton className="text-xs">
                                                        Ver Detalles
                                                    </SecondaryButton>
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-6 text-center">
                                    <Link href="/events">
                                        <SecondaryButton>
                                            Ver Todos los Eventos
                                        </SecondaryButton>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Acciones rápidas */}
                    <div className="mt-8 bg-white dark:bg-gray-800 shadow-sm rounded-lg">
                        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                Acciones Rápidas
                            </h3>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {isClient && (
                                    <>
                                        <Link href="/events/create" className="block">
                                            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                                <div className="flex items-center">
                                                    <svg className="h-6 w-6 text-blue-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                                    </svg>
                                                    <div>
                                                        <h4 className="font-medium text-gray-900 dark:text-gray-100">Crear Evento</h4>
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">Nuevo evento con invitaciones</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                        <Link href="/events" className="block">
                                            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                                <div className="flex items-center">
                                                    <svg className="h-6 w-6 text-green-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a1 1 0 011-1h6a1 1 0 011 1v4h3a2 2 0 012 2v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2h3z" />
                                                    </svg>
                                                    <div>
                                                        <h4 className="font-medium text-gray-900 dark:text-gray-100">Mis Eventos</h4>
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">Gestionar eventos existentes</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    </>
                                )}
                                {isAdmin && (
                                    <>
                                        <Link href="/users" className="block">
                                            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                                <div className="flex items-center">
                                                    <svg className="h-6 w-6 text-purple-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                                                    </svg>
                                                    <div>
                                                        <h4 className="font-medium text-gray-900 dark:text-gray-100">Gestionar Usuarios</h4>
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">Crear y administrar usuarios</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                        <Link href="/events" className="block">
                                            <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                                <div className="flex items-center">
                                                    <svg className="h-6 w-6 text-orange-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a1 1 0 011-1h6a1 1 0 011 1v4h3a2 2 0 012 2v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2h3z" />
                                                    </svg>
                                                    <div>
                                                        <h4 className="font-medium text-gray-900 dark:text-gray-100">Ver Todos los Eventos</h4>
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">Administrar eventos del sistema</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    </>
                                )}
                                <Link href="/legacy-invitations" className="block">
                                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                        <div className="flex items-center">
                                            <svg className="h-6 w-6 text-indigo-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                            </svg>
                                            <div>
                                                <h4 className="font-medium text-gray-900 dark:text-gray-100">Gestión de Invitaciones</h4>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">Sistema de gestión de invitados paraguas</p>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                                <Link href="/profile" className="block">
                                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                        <div className="flex items-center">
                                            <svg className="h-6 w-6 text-gray-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                            <div>
                                                <h4 className="font-medium text-gray-900 dark:text-gray-100">Mi Perfil</h4>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">Configuración de cuenta</p>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
