import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import AuthenticatedHeader from '@/Components/AuthenticatedHeader';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';

interface AdditionalGuest {
    id?: number;
    name: string;
    email: string;
    phone?: string;
    zone?: string;
    row_number?: string;
    seat_number?: string;
    is_umbrella_guest: boolean;
    parent_guest_id?: number;
    status: 'pendiente' | 'confirmada' | 'rechazada';
    created_at?: string;
    updated_at?: string;
}

interface Guest {
    id: number;
    name: string;
    email: string;
    phone?: string;
    additional_guests: number;
    is_umbrella_guest: boolean;
}

interface Invitation {
    id: number;
    qr_code: string;
    status: 'pendiente' | 'confirmada' | 'cancelada';
    confirmation_date?: string;
    guest: Guest;
    guests?: AdditionalGuest[];
    is_editable?: boolean;
    created_at: string;
    updated_at: string;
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

interface InvitationEditProps extends PageProps {
    invitation: Invitation;
    event: Event;
}

export default function InvitationEdit({ auth, invitation, event }: InvitationEditProps) {
    const [additionalGuests, setAdditionalGuests] = useState<AdditionalGuest[]>(
        invitation.guests?.filter(g => !g.is_umbrella_guest) || []
    );
    
    const { data, setData, put, processing, errors, reset } = useForm({
        guest_name: invitation.guests?.find(g => g.is_umbrella_guest)?.name || '',
        guest_email: invitation.guests?.find(g => g.is_umbrella_guest)?.email || '',
        guest_phone: invitation.guests?.find(g => g.is_umbrella_guest)?.phone || '',
        guest_zone: invitation.guests?.find(g => g.is_umbrella_guest)?.zone || '',
        guest_row: invitation.guests?.find(g => g.is_umbrella_guest)?.row_number || '',
        guest_seat: invitation.guests?.find(g => g.is_umbrella_guest)?.seat_number || '',
        additional_guests: additionalGuests as any[],
    });

    const addAdditionalGuest = () => {
        const newGuest: AdditionalGuest = { 
            name: '', 
            email: '', 
            phone: '', 
            zone: '', 
            row_number: '', 
            seat_number: '', 
            is_umbrella_guest: false, 
            status: 'pendiente' 
        };
        const updatedGuests = [...additionalGuests, newGuest];
        setAdditionalGuests(updatedGuests);
        setData('additional_guests', updatedGuests as any);
    };

    const removeAdditionalGuest = (index: number) => {
        const updatedGuests = additionalGuests.filter((_, i) => i !== index);
        setAdditionalGuests(updatedGuests);
        setData('additional_guests', updatedGuests as any);
    };

    const updateAdditionalGuest = (index: number, field: keyof AdditionalGuest, value: string) => {
        const updatedGuests = additionalGuests.map((guest, i) => 
            i === index ? { ...guest, [field]: value } : guest
        );
        setAdditionalGuests(updatedGuests);
        setData('additional_guests', updatedGuests as any);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        put(route('invitations.update', [event.id, invitation.id]), {
            onSuccess: () => {
                // Redirigir al listado de invitaciones del evento específico
                window.location.href = `/events/${event.id}/invitations`;
            },
            onError: (errors) => {
                console.error('Error updating invitation:', errors);
            }
        });
    };

    const handleCancel = () => {
        window.location.href = `/events/${event.id}/invitations`;
    };

    return (
        <AuthenticatedLayout
            header={<AuthenticatedHeader path={`events/${event.id}/invitations/${invitation.id}/edit`} />}
        >
            <Head title={`Editar Invitación - ${event.name}`} />

            <div className="py-12">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="w-full px-4">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                                        Editar Invitación
                                    </h2>
                                    <div className="flex items-center space-x-2">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
                                            {invitation.guests?.find(g => g.is_umbrella_guest)?.status || 'pendiente'}
                                        </span>
                                        <span className="text-sm text-gray-500 dark:text-gray-400">
                                            QR: {invitation.qr_code}
                                        </span>
                                    </div>
                                </div>

                                {/* Información del invitado principal en línea */}
                                <div className="mb-8">
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Invitado Paraguas</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <div>
                                            <InputLabel htmlFor="guest_name" value="Nombre del Invitado *" />
                                            <TextInput
                                                id="guest_name"
                                                type="text"
                                                className="mt-1 block w-full"
                                                value={data.guest_name as string}
                                                onChange={(e) => setData('guest_name', e.target.value)}
                                                required
                                                placeholder="Nombre completo del invitado"
                                            />
                                            <InputError message={errors.guest_name} className="mt-1" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="guest_email" value="Email del Invitado *" />
                                            <TextInput
                                                id="guest_email"
                                                type="email"
                                                className="mt-1 block w-full"
                                                value={data.guest_email as string}
                                                onChange={(e) => setData('guest_email', e.target.value)}
                                                required
                                                placeholder="email@ejemplo.com"
                                            />
                                            <InputError message={errors.guest_email} className="mt-1" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="guest_phone" value="Teléfono (Opcional)" />
                                            <TextInput
                                                id="guest_phone"
                                                type="tel"
                                                className="mt-1 block w-full"
                                                value={data.guest_phone as string}
                                                onChange={(e) => setData('guest_phone', e.target.value)}
                                                placeholder="+34 600 123 456"
                                            />
                                            <InputError message={errors.guest_phone} className="mt-1" />
                                        </div>
                                        
                                        {/* Campos de ubicación para invitado paraguas */}
                                        <div>
                                            <InputLabel htmlFor="guest_zone" value="Zona (Opcional)" />
                                            <TextInput
                                                id="guest_zone"
                                                type="text"
                                                className="mt-1 block w-full"
                                                value={data.guest_zone as string || ''}
                                                onChange={(e) => setData('guest_zone', e.target.value)}
                                                placeholder="VIP, General, Palco..."
                                            />
                                        </div>
                                        
                                        <div>
                                            <InputLabel htmlFor="guest_row" value="Fila (Opcional)" />
                                            <TextInput
                                                id="guest_row"
                                                type="text"
                                                className="mt-1 block w-full"
                                                value={data.guest_row as string || ''}
                                                onChange={(e) => setData('guest_row', e.target.value)}
                                                placeholder="A, B, 1, 2..."
                                            />
                                        </div>
                                        
                                        <div>
                                            <InputLabel htmlFor="guest_seat" value="Butaca (Opcional)" />
                                            <TextInput
                                                id="guest_seat"
                                                type="text"
                                                className="mt-1 block w-full"
                                                value={data.guest_seat as string || ''}
                                                onChange={(e) => setData('guest_seat', e.target.value)}
                                                placeholder="12, 25, A1..."
                                            />
                                        </div>
                                    </div>
                                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                        Se enviará la invitación a este email. {additionalGuests.length > 0 && 'Este invitado será automáticamente el paraguas del grupo.'}
                                    </p>
                                </div>

                                {/* Invitados adicionales - Ancho completo */}
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <InputLabel value="Invitados" className="text-lg font-semibold" />
                                        <PrimaryButton type="button" onClick={addAdditionalGuest} className="text-sm py-2 px-4">
                                            + Agregar Invitado
                                        </PrimaryButton>
                                    </div>
                                    <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                                        {additionalGuests.length > 0 
                                            ? `${additionalGuests.length} invitado(s) agregado(s)`
                                            : 'Agregue invitados que acompañarán al invitado paraguas'
                                        }
                                    </p>
                                    
                                    {/* Tabla de invitados adicionales */}
                                    <div className="border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                                        {additionalGuests.length > 0 ? (
                                            <div className="overflow-x-auto">
                                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
                                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                                        <tr>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                                #
                                                            </th>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                                Nombre *
                                                            </th>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                                Email *
                                                            </th>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                                Teléfono
                                                            </th>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                                Zona
                                                            </th>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                                Fila
                                                            </th>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                                Butaca
                                                            </th>
                                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                                Acciones
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                                                        {additionalGuests.map((guest, index) => (
                                                            <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                                                                    {index + 1}
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <TextInput
                                                                        type="text"
                                                                        className="w-full text-sm"
                                                                        value={guest.name || ''}
                                                                        onChange={(e) => updateAdditionalGuest(index, 'name', e.target.value)}
                                                                        placeholder="Nombre completo"
                                                                        required
                                                                    />
                                                                    <InputError message={(errors as any)[`additional_guests.${index}.name`]} className="mt-1" />
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <TextInput
                                                                        type="email"
                                                                        className="w-full text-sm"
                                                                        value={guest.email || ''}
                                                                        onChange={(e) => updateAdditionalGuest(index, 'email', e.target.value)}
                                                                        placeholder="email@ejemplo.com"
                                                                        required
                                                                    />
                                                                    <InputError message={(errors as any)[`additional_guests.${index}.email`]} className="mt-1" />
                                                                </td>
                                                                <td className="px-2 py-3">
                                                                    <TextInput
                                                                        type="tel"
                                                                        className="w-24 text-sm"
                                                                        value={guest.phone || ''}
                                                                        onChange={(e) => updateAdditionalGuest(index, 'phone', e.target.value)}
                                                                        placeholder="123456789"
                                                                    />
                                                                    <InputError message={(errors as any)[`additional_guests.${index}.phone`]} className="mt-1" />
                                                                </td>
                                                                <td className="px-2 py-3">
                                                                    <TextInput
                                                                        type="text"
                                                                        className="w-20 text-sm"
                                                                        value={guest.zone || ''}
                                                                        onChange={(e) => updateAdditionalGuest(index, 'zone', e.target.value)}
                                                                        placeholder="VIP"
                                                                    />
                                                                </td>
                                                                <td className="px-2 py-3">
                                                                    <TextInput
                                                                        type="text"
                                                                        className="w-16 text-sm"
                                                                        value={guest.row_number || ''}
                                                                        onChange={(e) => updateAdditionalGuest(index, 'row_number', e.target.value)}
                                                                        placeholder="A"
                                                                    />
                                                                </td>
                                                                <td className="px-2 py-3">
                                                                    <TextInput
                                                                        type="text"
                                                                        className="w-16 text-sm"
                                                                        value={guest.seat_number || ''}
                                                                        onChange={(e) => updateAdditionalGuest(index, 'seat_number', e.target.value)}
                                                                        placeholder="12"
                                                                    />
                                                                </td>
                                                                <td className="px-4 py-3 whitespace-nowrap">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => removeAdditionalGuest(index)}
                                                                        className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium"
                                                                        title="Eliminar invitado"
                                                                    >
                                                                        Eliminar
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                                                <div className="mb-2">
                                                    <svg className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                    </svg>
                                                </div>
                                                <p className="text-sm font-medium">No hay invitados adicionales</p>
                                                <p className="text-xs mt-1">Haga clic en "+ Agregar Invitado" para comenzar</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Información adicional */}
                                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                    <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                                        ¿Qué sucede después?
                                    </h3>
                                    <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                                        <li>• Los cambios se guardarán inmediatamente</li>
                                        <li>• Se mantendrá el mismo código QR único para esta invitación</li>
                                        {additionalGuests.length > 0 && (
                                            <li>• El invitado principal seguirá siendo el "paraguas" del grupo</li>
                                        )}
                                        <li>• La invitación seguirá siendo editable hasta que sea confirmada</li>
                                    </ul>
                                </div>

                                {/* Botones de acción */}
                                <div className="mt-8 flex justify-end gap-3">
                                    <SecondaryButton type="button" onClick={handleCancel}>
                                        Cancelar
                                    </SecondaryButton>
                                    
                                    <PrimaryButton disabled={processing}>
                                        {processing ? 'Guardando Cambios...' : 'Guardar Cambios'}
                                    </PrimaryButton>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
