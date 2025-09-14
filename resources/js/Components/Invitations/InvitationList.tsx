import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';


interface Guest {
    id: number;
    name: string;
    email: string;
    phone?: string;
    is_umbrella_guest: boolean;
    parent_guest_id?: number;
    umbrella_code?: string;
    zone?: string;
    seat_number?: string;
    row_number?: string;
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
    status: 'pendiente' | 'aprobada' | 'declinada' | 'confirmada';
    approved_by?: number;
    approved_at?: string;
    declined_by?: number;
    declined_at?: string;
    confirmed_at?: string;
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
    is_editable?: boolean;
}

interface PaginationInfo {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface InvitationListProps {
    invitations: Invitation[];
    userRole?: string;
    onCreateInvitation?: (eventId?: number) => void;
    eventId?: number;
    onCancel?: (invitationId: number) => void;
    onResendEmail?: (invitationId: number) => void;
    onResendGuestEmail?: (guestId: number) => void;
    onApprove?: (invitationId: number) => void;
    onDecline?: (invitationId: number) => void;
    onApproveQr?: (invitationId: number, qrId: number) => void;
    onDeclineQr?: (invitationId: number, qrId: number) => void;
    paginationInfo?: PaginationInfo;
}

export default function InvitationList({ invitations, userRole, onCreateInvitation, eventId, onCancel, onResendEmail, onResendGuestEmail, onApprove, onDecline, onApproveQr, onDeclineQr, paginationInfo }: InvitationListProps) {
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [invitationToCancel, setInvitationToCancel] = useState<Invitation | null>(null);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pendiente':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'aprobada':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'confirmada':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
            case 'declinada':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            case 'cancelada':
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleCancelClick = (invitation: Invitation) => {
        setInvitationToCancel(invitation);
        setShowCancelModal(true);
    };

    const confirmCancel = () => {
        if (invitationToCancel && onCancel) {
            onCancel(invitationToCancel.id);
        }
        setShowCancelModal(false);
        setInvitationToCancel(null);
    };

    const copyInvitationLink = (qrCode: string) => {
        const invitationUrl = `${window.location.origin}/invitations/${qrCode}/confirm`;
        navigator.clipboard.writeText(invitationUrl).then(() => {
            // Aquí podrías mostrar una notificación de éxito
            alert('Enlace de invitación copiado al portapapeles');
        });
    };

    if (invitations.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="mx-auto max-w-md">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">No hay invitaciones</h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Comienza creando tu primera invitación.
                    </p>
                    <div className="mt-6">
                        <Link href={`/events/${eventId}/invitations/create`}>
                            <PrimaryButton>
                                Crear Invitación
                            </PrimaryButton>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                            Invitaciones ({invitations.length})
                        </h3>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Invitado
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Código Paraguas
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Código QR
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Fecha Creación
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Estado
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {invitations.map((invitation) => (
                                <React.Fragment key={invitation.id}>
                                    {/* Fila principal del invitado paraguas */}
                                    <tr className="hover:bg-gray-50 dark:hover:bg-gray-700 border-l-4 border-blue-500">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10">
                                                    <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                                                        <span className="text-sm font-medium text-blue-700 dark:text-blue-200">
                                                            {invitation.guests?.find(g => g.is_umbrella_guest)?.name?.charAt(0).toUpperCase() || 'I'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100 flex items-center">
                                                        {invitation.guests?.find(g => g.is_umbrella_guest)?.name || 'Sin nombre'}
                                                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                                            Invitado Paraguas
                                                        </span>
                                                        {invitation.guests && invitation.guests.filter(g => !g.is_umbrella_guest).length > 0 && (
                                                            <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                                                +{invitation.guests.filter(g => !g.is_umbrella_guest).length}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                                        {invitation.guests?.find(g => g.is_umbrella_guest)?.email || 'Sin email'}
                                                    </div>
                                                    {invitation.guests?.find(g => g.is_umbrella_guest)?.phone && (
                                                        <div className="text-xs text-gray-400 dark:text-gray-500">
                                                            {invitation.guests.find(g => g.is_umbrella_guest)?.phone}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <code className="text-sm bg-blue-100 dark:bg-blue-700 text-blue-800 dark:text-blue-200 px-2 py-1 rounded font-mono">
                                                    {invitation.guests?.find(g => g.is_umbrella_guest)?.umbrella_code || 'N/A'}
                                                </code>
                                            </div>
                                        </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <code className="text-sm bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                {invitation.qr_code}
                                            </code>
                                            <button
                                                onClick={() => copyInvitationLink(invitation.qr_code)}
                                                className="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                                title="Copiar enlace de invitación"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        {formatDate(invitation.created_at)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invitation.guests?.find(g => g.is_umbrella_guest)?.status || 'pendiente')}`}>
                                            {invitation.guests?.find(g => g.is_umbrella_guest)?.status || 'pendiente'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex items-center space-x-2">
                                            {/* Ver Detalles */}
                                            <Link href={`/events/${invitation.event_id}/invitations/${invitation.id}`}>
                                                <button
                                                    className="p-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                                    title="Ver detalles"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                </button>
                                            </Link>

                                            {invitation.guests?.find(g => g.is_umbrella_guest)?.status === 'pendiente' && (
                                                <>
                                                    {invitation.is_editable && (
                                                        <Link href={`/events/${invitation.event_id}/invitations/${invitation.id}/edit`}>
                                                            <button
                                                                className="p-2 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                                                                title="Editar invitación"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                </svg>
                                                            </button>
                                                        </Link>
                                                    )}
                                                    
                                                    {/* Aprobar Invitación - Solo si el paraguas no está confirmado */}
                                                    {(userRole === 'super_admin' || userRole === 'client') && 
                                                     invitation.guests.find(g => g.is_umbrella_guest)?.status !== 'confirmada' && (
                                                        <button
                                                            className="p-2 text-emerald-600 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                                                            title="Aprobar invitación"
                                                            onClick={() => onApprove && onApprove(invitation.id)}
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        </button>
                                                    )}

                                                    {/* Declinar Invitación - Solo si el paraguas no está confirmado */}
                                                    {(userRole === 'super_admin' || userRole === 'client') && 
                                                     invitation.guests.find(g => g.is_umbrella_guest)?.status !== 'confirmada' && (
                                                        <button
                                                            className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                            title="Declinar invitación"
                                                            onClick={() => onDecline && onDecline(invitation.id)}
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                            </svg>
                                                        </button>
                                                    )}

                                                    {/* Enviar/Reenviar Email para Invitado Paraguas */}
                                                    {onResendEmail && invitation.guests.find(g => g.is_umbrella_guest)?.status !== 'rechazada' && (
                                                        <button
                                                            className={`p-2 hover:bg-opacity-20 rounded-lg transition-colors ${
                                                                invitation.guests.find(g => g.is_umbrella_guest)?.status === 'confirmada' 
                                                                    ? 'text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20'
                                                                    : 'text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                                                            }`}
                                                            title={invitation.guests.find(g => g.is_umbrella_guest)?.status === 'confirmada' ? 'Reenviar email' : 'Enviar invitación por email'}
                                                            onClick={() => onResendEmail(invitation.id)}
                                                        >
                                                            {invitation.guests.find(g => g.is_umbrella_guest)?.status === 'confirmada' ? (
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                                                </svg>
                                                            ) : (
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                                </svg>
                                                            )}
                                                        </button>
                                                    )}

                                                    {onCancel && (
                                                        <button
                                                            className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900/20 rounded-lg transition-colors"
                                                            title="Cancelar invitación"
                                                            onClick={() => handleCancelClick(invitation)}
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    )}
                                                </>
                                            )}

                                            {invitation.guests?.find(g => g.is_umbrella_guest)?.status === 'confirmada' && invitation.ticket && (
                                                <a
                                                    href={`/api/tickets/${invitation.ticket.ticket_code}/download`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <button
                                                        className="p-2 text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                                                        title="Descargar PDF"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                    </button>
                                                </a>
                                            )}
                                        </div>
                                    </td>
                                </tr>

                                {/* Filas de invitados adicionales */}
                                {invitation.guests && invitation.guests.filter(g => !g.is_umbrella_guest).length > 0 && invitation.guests.filter(g => !g.is_umbrella_guest).map((guest: Guest, index: number) => {
                                    const qr = invitation.individual_qrs?.find(
                                        (qr: any) => qr.guest_type === 'additional' && qr.guest_id === guest.id
                                    );
                                    return (
                                        <tr key={`additional-${guest.id}`} className="bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-600 border-l-4 border-gray-300">
                                            <td className="px-6 py-3 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-8 w-8 ml-6">
                                                        <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                                                            <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                                                                {index + 1}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                                            {guest.name}
                                                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-300">
                                                                Invitado
                                                            </span>
                                                        </div>
                                                        <div className="text-sm text-gray-500 dark:text-gray-400">
                                                            {guest.email}
                                                        </div>
                                                        {guest.phone && (
                                                            <div className="text-xs text-gray-400 dark:text-gray-500">
                                                                {guest.phone}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <code className="text-xs bg-blue-100 dark:bg-blue-700 text-blue-800 dark:text-blue-200 px-2 py-1 rounded font-mono">
                                                        {guest.umbrella_code || 'N/A'}
                                                    </code>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3 whitespace-nowrap">
                                                <code className="text-xs bg-gray-100 dark:bg-gray-600 px-2 py-1 rounded font-mono">
                                                    {qr?.qr_code || 'N/A'}
                                                </code>
                                            </td>
                                            <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-500 dark:text-gray-400">
                                                {formatDate(guest.created_at)}
                                            </td>
                                            <td className="px-6 py-3 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(guest.status)}`}>
                                                    {guest.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3 whitespace-nowrap text-sm font-medium">
                                                <div className="flex items-center space-x-2">
                                                    {/* Aprobar QR Individual - Solo si no está confirmado por email */}
                                                    {qr && qr.status === 'pendiente' && guest.status !== 'confirmada' && (userRole === 'super_admin' || userRole === 'client') && (
                                                        <button
                                                            className="p-1.5 text-emerald-600 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                                                            title="Aprobar invitado"
                                                            onClick={() => onApproveQr && onApproveQr(invitation.id, qr.id)}
                                                        >
                                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        </button>
                                                    )}

                                                    {/* Declinar QR Individual - Solo si no está confirmado por email */}
                                                    {qr && qr.status === 'pendiente' && guest.status !== 'confirmada' && guest.status !== 'rechazada' && (userRole === 'super_admin' || userRole === 'client') && (
                                                        <button
                                                            className="p-1.5 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                            title="Declinar invitado"
                                                            onClick={() => onDeclineQr && onDeclineQr(invitation.id, qr.id)}
                                                        >
                                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                            </svg>
                                                        </button>
                                                    )}

                                                    {/* Enviar/Reenviar Email a Invitado Individual - Solo si está pendiente */}
                                                    {!guest.is_umbrella_guest && onResendGuestEmail && guest.status === 'pendiente' && (
                                                        <button
                                                            className="p-1.5 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:bg-opacity-20 rounded-lg transition-colors"
                                                            title="Enviar email a invitado"
                                                            onClick={() => onResendGuestEmail(guest.id)}
                                                        >
                                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2v10a2 2 0 002 2z" />
                                                            </svg>
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de confirmación de cancelación */}
            <Modal show={showCancelModal} onClose={() => setShowCancelModal(false)}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                        ¿Estás seguro de que quieres cancelar esta invitación?
                    </h2>

                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        La invitación para "{invitationToCancel?.guests?.find(g => g.is_umbrella_guest)?.name || 'Sin nombre'}" será cancelada y no podrá ser utilizada.
                    </p>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={() => setShowCancelModal(false)}>
                            Cancelar
                        </SecondaryButton>

                        <DangerButton onClick={confirmCancel}>
                            Cancelar Invitación
                        </DangerButton>
                    </div>
                </div>
            </Modal>

            {/* Controles de Paginación */}
            {paginationInfo && paginationInfo.last_page > 1 && (
                <div className="mt-6 flex items-center justify-between bg-white dark:bg-gray-800 px-4 py-3 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex-1 flex justify-between sm:hidden">
                        {paginationInfo.current_page > 1 && (
                            <button
                                onClick={() => {
                                    const params = new URLSearchParams(window.location.search);
                                    params.set('page', String(paginationInfo.current_page - 1));
                                    params.set('tab', 'listado');
                                    const targetUrl = window.location.pathname;
                                    window.location.href = `${targetUrl}?${params.toString()}`;
                                }}
                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                            >
                                Anterior
                            </button>
                        )}
                        {paginationInfo.current_page < paginationInfo.last_page && (
                            <button
                                onClick={() => {
                                    const params = new URLSearchParams(window.location.search);
                                    params.set('page', String(paginationInfo.current_page + 1));
                                    params.set('tab', 'listado');
                                    const targetUrl = window.location.pathname;
                                    window.location.href = `${targetUrl}?${params.toString()}`;
                                }}
                                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                            >
                                Siguiente
                            </button>
                        )}
                    </div>
                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                        <div>
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                Mostrando <span className="font-medium">{paginationInfo.from}</span> a <span className="font-medium">{paginationInfo.to}</span> de{' '}
                                <span className="font-medium">{paginationInfo.total}</span> resultados
                            </p>
                        </div>
                        <div>
                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                {paginationInfo.current_page > 1 && (
                                    <button
                                        onClick={() => {
                                            const params = new URLSearchParams(window.location.search);
                                            params.set('page', String(paginationInfo.current_page - 1));
                                            params.set('tab', 'listado');
                                            const targetUrl = window.location.pathname;
                                            window.location.href = `${targetUrl}?${params.toString()}`;
                                        }}
                                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                                    >
                                        <span className="sr-only">Anterior</span>
                                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                )}
                                
                                {Array.from({ length: Math.min(5, paginationInfo.last_page) }, (_, i) => {
                                    let pageNum;
                                    if (paginationInfo.last_page <= 5) {
                                        pageNum = i + 1;
                                    } else if (paginationInfo.current_page <= 3) {
                                        pageNum = i + 1;
                                    } else if (paginationInfo.current_page >= paginationInfo.last_page - 2) {
                                        pageNum = paginationInfo.last_page - 4 + i;
                                    } else {
                                        pageNum = paginationInfo.current_page - 2 + i;
                                    }
                                    
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => {
                                                const params = new URLSearchParams(window.location.search);
                                                params.set('page', String(pageNum));
                                                params.set('tab', 'listado');
                                                const targetUrl = window.location.pathname;
                                                window.location.href = `${targetUrl}?${params.toString()}`;
                                            }}
                                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                                pageNum === paginationInfo.current_page
                                                    ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                                    : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                            }`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}
                                
                                {paginationInfo.current_page < paginationInfo.last_page && (
                                    <button
                                        onClick={() => {
                                            const params = new URLSearchParams(window.location.search);
                                            params.set('page', String(paginationInfo.current_page + 1));
                                            params.set('tab', 'listado');
                                            const targetUrl = window.location.pathname;
                                            window.location.href = `${targetUrl}?${params.toString()}`;
                                        }}
                                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                                    >
                                        <span className="sr-only">Siguiente</span>
                                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                )}
                            </nav>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
