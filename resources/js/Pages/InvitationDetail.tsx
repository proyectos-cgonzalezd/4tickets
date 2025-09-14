import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import AuthenticatedHeader from '@/Components/AuthenticatedHeader';

interface Guest {
    id: number;
    invitation_id: number;
    parent_guest_id?: number;
    name: string;
    email: string;
    phone?: string;
    is_umbrella_guest: boolean;
    zone?: string;
    row_number?: string;
    seat_number?: string;
    status: 'pendiente' | 'confirmada' | 'rechazada';
    created_at: string;
    updated_at: string;
    children?: Guest[];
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
    guests: Guest[];
    event: Event;
    ticket?: Ticket;
    individual_qrs?: IndividualQr[];
    created_at: string;
    updated_at: string;
    is_editable?: boolean;
}

interface Ticket {
    id: number;
    ticket_code: string;
    status: string;
}

interface Event {
    id: number;
    name: string;
    date_time: string;
    location: string;
    venue: string;
    capacity: number;
    status: string;
}

interface InvitationDetailProps extends PageProps {
    invitation: Invitation;
    event: Event;
}

export default function InvitationDetail({ auth, invitation, event }: InvitationDetailProps) {
    const canApprove = auth.user.role === 'super_admin' || auth.user.role === 'client';
    
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleConfirmGuest = (qrId: number) => {
        router.patch(`/events/${event.id}/invitations/${invitation.id}/qrs/${qrId}/approve`);
    };

    const handleRejectGuest = (qrId: number) => {
        router.patch(`/events/${event.id}/invitations/${invitation.id}/qrs/${qrId}/decline`);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmada':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            case 'rechazada':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            case 'aprobada':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
            default:
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
        }
    };

    return (
        <AuthenticatedLayout
            header={<AuthenticatedHeader path={`events/${event.id}/invitations/${invitation.id}`} />}
        >
            <Head title={`Invitación - ${invitation.guests.find(g => g.is_umbrella_guest)?.name || 'Invitación'}`} />

            <div className="py-6">
                <div className="mx-auto max-w-full px-6 sm:px-8 lg:px-12 space-y-8">
                    
                    {/* Header */}
                    <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                                Detalle de Invitación
                            </h1>
                            <p className="mt-3 text-lg text-gray-600 dark:text-gray-400">
                                Gestiona la invitación y sus códigos QR individuales
                            </p>
                        </div>
                        <Link
                            href={route('events.invitations', event.id)}
                            className="inline-flex items-center px-6 py-3 bg-gray-800 dark:bg-gray-200 border border-transparent rounded-lg font-semibold text-sm text-white dark:text-gray-800 uppercase tracking-widest hover:bg-gray-700 dark:hover:bg-white focus:bg-gray-700 dark:focus:bg-white active:bg-gray-900 dark:active:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition ease-in-out duration-150"
                        >
                            ← Volver a Invitaciones
                        </Link>
                    </div>

                    {/* Información del Evento */}
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg sm:rounded-xl">
                        <div className="p-8">
                            <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                                Información del Evento
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Evento</label>
                                    <p className="text-lg text-gray-900 dark:text-gray-100 font-semibold">{event.name}</p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Fecha y Hora</label>
                                    <p className="text-lg text-gray-900 dark:text-gray-100">{formatDate(event.date_time)}</p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Ubicación</label>
                                    <p className="text-lg text-gray-900 dark:text-gray-100">{event.location}</p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Recinto</label>
                                    <p className="text-lg text-gray-900 dark:text-gray-100">{event.venue}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tabla Unificada de Invitados */}
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg sm:rounded-xl">
                        <div className="p-8">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                                    Invitados y Códigos QR
                                </h2>
                                <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(invitation.guests?.find(g => g.is_umbrella_guest)?.status || 'pendiente')}`}>
                                    Estado: {(invitation.guests?.find(g => g.is_umbrella_guest)?.status || 'pendiente').charAt(0).toUpperCase() + (invitation.guests?.find(g => g.is_umbrella_guest)?.status || 'pendiente').slice(1)}
                                </span>
                            </div>
                            
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Tipo
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Invitado
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Código QR
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Estado
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Acciones
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {/* Invitados con estructura jerárquica - Paraguas primero */}
                                        {invitation.guests?.sort((a, b) => (b.is_umbrella_guest ? 1 : 0) - (a.is_umbrella_guest ? 1 : 0)).map((guest: Guest) => {
                                            const qr = invitation.individual_qrs?.find((qr: IndividualQr) => qr.guest_id === guest.id);
                                            
                                            return (
                                                <tr key={guest.id} className={guest.is_umbrella_guest ? "bg-blue-50 dark:bg-blue-900/10" : ""}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                                            guest.is_umbrella_guest 
                                                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                                                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                                                        }`}>
                                                            {guest.is_umbrella_guest ? 'Invitado Paraguas' : 'Invitado'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className={guest.is_umbrella_guest ? "" : "ml-6"}>
                                                            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                                                {guest.name}
                                                            </div>
                                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                                {guest.email}
                                                            </div>
                                                            {guest.phone && (
                                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                                    {guest.phone}
                                                                </div>
                                                            )}
                                                            {(guest.zone || guest.row_number || guest.seat_number) && (
                                                                <div className="text-xs text-gray-400 dark:text-gray-500">
                                                                    {guest.zone && `Zona: ${guest.zone}`}
                                                                    {guest.zone && (guest.row_number || guest.seat_number) && ' - '}
                                                                    {guest.row_number && `Fila: ${guest.row_number}`}
                                                                    {guest.row_number && guest.seat_number && ' - '}
                                                                    {guest.seat_number && `Butaca: ${guest.seat_number}`}
                                                                </div>
                                                            )}
                                                            <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                                                Creado: {new Date(guest.created_at).toLocaleDateString('es-ES', {
                                                                    year: 'numeric',
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                    hour: '2-digit',
                                                                    minute: '2-digit'
                                                                })}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <code className="text-sm bg-gray-100 dark:bg-gray-600 px-3 py-1 rounded font-mono">
                                                            {qr?.qr_code || 'N/A'}
                                                        </code>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(guest.status)}`}>
                                                            {guest.status.charAt(0).toUpperCase() + guest.status.slice(1)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        {guest.status === 'pendiente' && qr && (
                                                            <div className="flex justify-end gap-2">
                                                                <button
                                                                    onClick={() => handleConfirmGuest(qr.id)}
                                                                    className="p-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors"
                                                                    title="Confirmar"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                                    </svg>
                                                                </button>
                                                                <button
                                                                    onClick={() => handleRejectGuest(qr.id)}
                                                                    className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                                                                    title="Rechazar"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        )}
                                                        {qr && (
                                                            <button
                                                                onClick={() => copyToClipboard(qr.qr_code)}
                                                                className="p-2 bg-gray-600 text-white rounded-full hover:bg-gray-700 transition-colors ml-2"
                                                                title="Copiar QR"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                                                </svg>
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Información Adicional */}
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg sm:rounded-xl">
                        <div className="p-8">
                            <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                                Información de la Invitación
                            </h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Fecha de Creación</label>
                                    <p className="text-lg text-gray-900 dark:text-gray-100">{formatDate(invitation.created_at)}</p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Última Actualización</label>
                                    <p className="text-lg text-gray-900 dark:text-gray-100">{formatDate(invitation.updated_at)}</p>
                                </div>
                                {invitation.confirmation_date && (
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Fecha de Confirmación</label>
                                        <p className="text-lg text-gray-900 dark:text-gray-100">{formatDate(invitation.confirmation_date)}</p>
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Estado Editable</label>
                                    <p className="text-lg text-gray-900 dark:text-gray-100">
                                        {invitation.is_editable ? 'Sí' : 'No'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
