import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';

interface TicketType {
    id?: number;
    name: string;
    description?: string;
    price: number;
    max_quantity?: number;
    zone_restrictions?: number[];
    is_active?: boolean;
}

interface Zone {
    id: number;
    name: string;
    capacity: number;
}

interface Event {
    id: number;
    name: string;
    venue?: {
        name: string;
        capacity: number;
    };
}

interface TicketTypeFormProps {
    event: Event;
    zones: Zone[];
    ticketType?: TicketType;
    onCancel: () => void;
    onClose: () => void;
}

export default function TicketTypeForm({ event, zones, ticketType, onCancel, onClose }: TicketTypeFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: ticketType?.name || '',
        description: ticketType?.description || '',
        price: ticketType?.price || 0,
        max_quantity: ticketType?.max_quantity || '',
        zone_restrictions: ticketType?.zone_restrictions || [],
        is_active: ticketType?.is_active ?? true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const onSuccess = () => {
            setIsSubmitting(false);
            reset();
            onClose();
        };

        const onError = () => {
            setIsSubmitting(false);
        };

        if (ticketType?.id) {
            put(route('ticket-types.update', ticketType.id), {
                onSuccess,
                onError,
            });
        } else {
            post(route('ticket-types.store', event.id), {
                onSuccess,
                onError,
            });
        }
    };

    const handleZoneToggle = (zoneId: number) => {
        const currentRestrictions = data.zone_restrictions || [];
        const newRestrictions = currentRestrictions.includes(zoneId)
            ? currentRestrictions.filter(id => id !== zoneId)
            : [...currentRestrictions, zoneId];
        
        setData('zone_restrictions', newRestrictions);
    };

    return (
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-3xl mx-auto">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                    {ticketType?.id ? 'Editar Tipo de Entrada' : 'Nuevo Tipo de Entrada'}
                </h2>
                <p className="text-gray-600 mt-1">
                    Evento: <span className="font-medium">{event.name}</span>
                </p>
                <p className="text-sm text-gray-500 mt-1">
                    {ticketType?.id ? 'Modifica los datos del tipo de entrada' : 'Configura un nuevo tipo de entrada para este evento'}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Nombre */}
                    <div>
                        <InputLabel htmlFor="name" value="Nombre del Tipo *" />
                        <TextInput
                            id="name"
                            type="text"
                            className="mt-1 block w-full"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                            placeholder="Ej: General, VIP, Estudiante..."
                        />
                        <InputError message={errors.name} className="mt-2" />
                    </div>

                    {/* Precio */}
                    <div>
                        <InputLabel htmlFor="price" value="Precio (S/) *" />
                        <TextInput
                            id="price"
                            type="number"
                            min="0"
                            step="0.01"
                            className="mt-1 block w-full"
                            value={data.price.toString()}
                            onChange={(e) => setData('price', parseFloat(e.target.value) || 0)}
                            required
                            placeholder="0.00"
                        />
                        <InputError message={errors.price} className="mt-2" />
                    </div>
                </div>

                {/* Descripción */}
                <div>
                    <InputLabel htmlFor="description" value="Descripción" />
                    <textarea
                        id="description"
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        rows={3}
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        placeholder="Descripción del tipo de entrada, beneficios incluidos, etc."
                    />
                    <InputError message={errors.description} className="mt-2" />
                </div>

                {/* Cantidad máxima */}
                <div>
                    <InputLabel htmlFor="max_quantity" value="Cantidad Máxima" />
                    <TextInput
                        id="max_quantity"
                        type="number"
                        min="1"
                        className="mt-1 block w-full"
                        value={data.max_quantity.toString()}
                        onChange={(e) => setData('max_quantity', parseInt(e.target.value) || '')}
                        placeholder="Dejar vacío para cantidad ilimitada"
                    />
                    <InputError message={errors.max_quantity} className="mt-2" />
                    <p className="text-sm text-gray-500 mt-1">
                        Si no se especifica, no habrá límite de cantidad para este tipo
                    </p>
                </div>

                {/* Restricciones por zona */}
                {zones.length > 0 && (
                    <div>
                        <InputLabel value="Zonas Permitidas" />
                        <p className="text-sm text-gray-500 mb-3">
                            Selecciona las zonas donde este tipo de entrada puede ser usado. Si no seleccionas ninguna, será válido para todas las zonas.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {zones.map((zone) => (
                                <div key={zone.id} className="flex items-center">
                                    <input
                                        id={`zone-${zone.id}`}
                                        type="checkbox"
                                        className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                                        checked={data.zone_restrictions?.includes(zone.id) || false}
                                        onChange={() => handleZoneToggle(zone.id)}
                                    />
                                    <label htmlFor={`zone-${zone.id}`} className="ml-2 text-sm text-gray-700">
                                        {zone.name} <span className="text-gray-500">({zone.capacity} butacas)</span>
                                    </label>
                                </div>
                            ))}
                        </div>
                        <InputError message={errors.zone_restrictions} className="mt-2" />
                    </div>
                )}

                {/* Estado activo (solo en edición) */}
                {ticketType?.id && (
                    <div className="flex items-center">
                        <input
                            id="is_active"
                            type="checkbox"
                            className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                        />
                        <InputLabel htmlFor="is_active" value="Tipo de entrada activo" className="ml-2" />
                    </div>
                )}

                {/* Información adicional */}
                <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-blue-900 mb-2">Información del Evento</h3>
                    <div className="text-sm text-blue-800 space-y-1">
                        <p><span className="font-medium">Evento:</span> {event.name}</p>
                        {event.venue && (
                            <>
                                <p><span className="font-medium">Recinto:</span> {event.venue.name}</p>
                                <p><span className="font-medium">Capacidad total:</span> {event.venue.capacity.toLocaleString()}</p>
                            </>
                        )}
                        {zones.length > 0 && (
                            <p><span className="font-medium">Zonas disponibles:</span> {zones.length}</p>
                        )}
                    </div>
                </div>

                {/* Botones */}
                <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                    <SecondaryButton
                        type="button"
                        onClick={onCancel}
                        disabled={processing || isSubmitting}
                    >
                        Cancelar
                    </SecondaryButton>
                    <PrimaryButton
                        type="submit"
                        disabled={processing || isSubmitting}
                        className="min-w-[140px]"
                    >
                        {processing || isSubmitting ? (
                            <div className="flex items-center">
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Guardando...
                            </div>
                        ) : (
                            ticketType?.id ? 'Actualizar Tipo' : 'Crear Tipo'
                        )}
                    </PrimaryButton>
                </div>
            </form>
        </div>
    );
}
