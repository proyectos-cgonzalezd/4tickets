import React, { useState, useEffect } from 'react';
import { useForm, router } from '@inertiajs/react';
import SeatSelector from '../Seats/SeatSelector';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import Checkbox from '@/Components/Checkbox';

interface Event {
    id: number;
    name: string;
    date: string;
    location: string;
    description?: string;
    status: string;
    venue_id?: number;
}

interface TicketType {
    id: number;
    name: string;
    description: string;
    price: number;
    max_quantity: number;
    current_quantity: number;
    is_active: boolean;
    zone_restrictions: string[] | null;
    available_quantity: number;
}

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

interface Guest {
    name: string;
    email: string;
    phone?: string;
    zone?: string;
    seat_number?: string;
    row_number?: string;
}

interface InvitationFormProps {
    events?: Event[];
    selectedEventId?: number | null;
    onCancel?: () => void;
    userRole?: string;
}

export default function InvitationForm({ events = [], selectedEventId, onCancel, userRole }: InvitationFormProps) {
    const eventId = selectedEventId || events[0]?.id;
    const [additionalGuests, setAdditionalGuests] = useState<Guest[]>([]);
    const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
    const [loadingTicketTypes, setLoadingTicketTypes] = useState(false);
    const [selectedTicketType, setSelectedTicketType] = useState<TicketType | null>(null);
    const [showSeatSelector, setShowSeatSelector] = useState(false);
    const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        guest_name: '',
        guest_email: '',
        guest_phone: '',
        guest_zone: '',
        guest_row: '',
        guest_seat: '',
        ticket_type_id: '',
        additional_guests: [] as any[],
    });

    // Cargar tipos de entrada cuando cambie el evento
    useEffect(() => {
        if (eventId) {
            fetchTicketTypes();
        }
    }, [eventId]);

    const fetchTicketTypes = async () => {
        setLoadingTicketTypes(true);
        try {
            const response = await fetch(`/events/${eventId}/ticket-types/available`);
            if (response.ok) {
                const types = await response.json();
                setTicketTypes(types);
            }
        } catch (error) {
            console.error('Error loading ticket types:', error);
        } finally {
            setLoadingTicketTypes(false);
        }
    };

    const addAdditionalGuest = () => {
        const newGuest: Guest = { name: '', email: '', phone: '', zone: '', seat_number: '', row_number: '' };
        const updatedGuests = [...additionalGuests, newGuest];
        setAdditionalGuests(updatedGuests);
        setData('additional_guests', updatedGuests);
    };

    const removeAdditionalGuest = (index: number) => {
        const updatedGuests = additionalGuests.filter((_, i) => i !== index);
        setAdditionalGuests(updatedGuests);
        setData('additional_guests', updatedGuests);
    };

    const updateAdditionalGuest = (index: number, field: keyof Guest, value: string) => {
        const updatedGuests = additionalGuests.map((guest, i) => 
            i === index ? { ...guest, [field]: value } : guest
        );
        setAdditionalGuests(updatedGuests);
        setData('additional_guests', updatedGuests);
    };

    const handleTicketTypeSelect = (ticketTypeId: string, ticketType: TicketType) => {
        setData('ticket_type_id', ticketTypeId);
        setSelectedTicketType(ticketType);
        
        // Si el evento tiene venue, mostrar selector de butacas
        const selectedEvent = events.find(e => e.id === eventId);
        if (selectedEvent?.venue_id && ticketType) {
            setShowSeatSelector(true);
        }
    };

    const handleSeatSelected = (seat: Seat) => {
        setSelectedSeat(seat);
        setData({
            ...data,
            guest_zone: seat.zone.name,
            guest_row: seat.row,
            guest_seat: seat.number.toString()
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!eventId) {
            console.error('No event ID provided');
            return;
        }

        try {
            const response = await fetch(`/api/events/${eventId}/invitations`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                reset();
                setAdditionalGuests([]);
                if (onCancel) onCancel();
                
                // Reload the page to show the new invitation
                window.location.reload();
            } else {
                console.error('Error creating invitation:', result.error || 'Unknown error');
                // Handle validation errors if needed
                if (result.errors) {
                    // You could set form errors here if needed
                    console.error('Validation errors:', result.errors);
                }
            }
        } catch (error) {
            console.error('Error creating invitation:', error);
        }
    };

    return (
        <div className="w-full px-4">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                        Crear Nueva Invitación
                    </h2>

                    {/* Selección de tipo de entrada */}
                    <div className="mb-8">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Tipo de Entrada</h3>
                        {loadingTicketTypes ? (
                            <div className="flex items-center space-x-2 text-gray-500">
                                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Cargando tipos de entrada...</span>
                            </div>
                        ) : ticketTypes.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {ticketTypes.map((type) => (
                                    <div
                                        key={type.id}
                                        className={`border rounded-lg p-4 cursor-pointer transition-all ${
                                            data.ticket_type_id === type.id.toString()
                                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                                : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                                        }`}
                                        onClick={() => handleTicketTypeSelect(type.id.toString(), type)}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <h4 className="font-medium text-gray-900 dark:text-gray-100">
                                                    {type.name}
                                                </h4>
                                                {type.description && (
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                                        {type.description}
                                                    </p>
                                                )}
                                                <div className="mt-2 flex items-center justify-between">
                                                    <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                                        €{type.price.toFixed(2)}
                                                    </span>
                                                    <span className="text-sm text-gray-500">
                                                        {type.available_quantity} disponibles
                                                    </span>
                                                </div>
                                                {type.zone_restrictions && type.zone_restrictions.length > 0 && (
                                                    <div className="mt-2">
                                                        <span className="text-xs text-blue-600 dark:text-blue-400">
                                                            Zonas: {type.zone_restrictions.join(', ')}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="ml-3">
                                                <input
                                                    type="radio"
                                                    name="ticket_type"
                                                    value={type.id}
                                                    checked={data.ticket_type_id === type.id.toString()}
                                                    onChange={() => setData('ticket_type_id', type.id.toString())}
                                                    className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                <svg className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="text-sm font-medium">No hay tipos de entrada disponibles</p>
                                <p className="text-xs mt-1">Configure tipos de entrada para este evento primero</p>
                            </div>
                        )}
                        <InputError message={errors.ticket_type_id} className="mt-2" />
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
                                    value={data.guest_name}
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
                                    value={data.guest_email}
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
                                    value={data.guest_phone}
                                    onChange={(e) => setData('guest_phone', e.target.value)}
                                    placeholder="+34 600 123 456"
                                />
                                <InputError message={errors.guest_phone} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="guest_zone" value="Zona (Opcional)" />
                                <TextInput
                                    id="guest_zone"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={data.guest_zone}
                                    onChange={(e) => setData('guest_zone', e.target.value)}
                                    placeholder="VIP, General, Palco..."
                                />
                                <InputError message={errors.guest_zone} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="guest_row" value="Fila (Opcional)" />
                                <TextInput
                                    id="guest_row"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={data.guest_row}
                                    onChange={(e) => setData('guest_row', e.target.value)}
                                    placeholder="A, B, 1, 2..."
                                />
                                <InputError message={errors.guest_row} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="guest_seat" value="Butaca (Opcional)" />
                                <TextInput
                                    id="guest_seat"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={data.guest_seat}
                                    onChange={(e) => setData('guest_seat', e.target.value)}
                                    placeholder="12, 25, A1..."
                                />
                                <InputError message={errors.guest_seat} className="mt-1" />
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

                    {/* Información adicional - Span completo */}
                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                            ¿Qué sucede después?
                        </h3>
                        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                            <li>• Se generará un código QR único para esta invitación</li>
                            <li>• Se enviará un email automático al invitado principal con el enlace de confirmación</li>
                            {additionalGuests.length > 0 && (
                                <li>• El invitado principal será automáticamente el "paraguas" y podrá confirmar por todo el grupo</li>
                            )}
                            <li>• Una vez confirmada, se generará automáticamente el ticket en PDF</li>
                        </ul>
                    </div>

                    {/* Selector de butacas */}
                    {showSeatSelector && selectedTicketType && (
                        <div className="mt-6">
                            <SeatSelector
                                eventId={eventId}
                                ticketTypeId={selectedTicketType.id}
                                onSeatSelected={handleSeatSelected}
                                selectedSeatId={selectedSeat?.id}
                            />
                        </div>
                    )}

                    {/* Botones de acción */}
                    <div className="mt-8 flex justify-end space-x-3">
                        {onCancel && (
                            <SecondaryButton type="button" onClick={onCancel}>
                                Cancelar
                            </SecondaryButton>
                        )}
                        <PrimaryButton type="submit" disabled={processing}>
                            {processing ? 'Creando...' : 'Crear Invitación'}
                        </PrimaryButton>
                    </div>
                </div>
            </form>
        </div>
    );
}
