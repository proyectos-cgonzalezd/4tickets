import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';

interface Zone {
    id?: number;
    name: string;
    description?: string;
    capacity: number;
    price?: number;
    is_active?: boolean;
}

interface Venue {
    id: number;
    name: string;
    capacity: number;
}

interface ZoneFormProps {
    venue: Venue;
    zone?: Zone;
    onCancel: () => void;
    onClose: () => void;
}

export default function ZoneForm({ venue, zone, onCancel, onClose }: ZoneFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: zone?.name || '',
        description: zone?.description || '',
        capacity: zone?.capacity || 0,
        price: zone?.price || 0,
        is_active: zone?.is_active ?? true,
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

        if (zone?.id) {
            put(route('zones.update', zone.id), {
                onSuccess,
                onError,
            });
        } else {
            post(route('zones.store', venue.id), {
                onSuccess,
                onError,
            });
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                    {zone?.id ? 'Editar Zona' : 'Nueva Zona'}
                </h2>
                <p className="text-gray-600 mt-1">
                    Recinto: <span className="font-medium">{venue.name}</span>
                </p>
                <p className="text-sm text-gray-500 mt-1">
                    {zone?.id ? 'Modifica los datos de la zona' : 'Completa la información de la nueva zona'}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Nombre */}
                <div>
                    <InputLabel htmlFor="name" value="Nombre de la Zona *" />
                    <TextInput
                        id="name"
                        type="text"
                        className="mt-1 block w-full"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                        placeholder="Ej: Platea, Balcón, Palcos VIP..."
                    />
                    <InputError message={errors.name} className="mt-2" />
                </div>

                {/* Capacidad */}
                <div>
                    <InputLabel htmlFor="capacity" value="Capacidad de la Zona *" />
                    <TextInput
                        id="capacity"
                        type="number"
                        min="1"
                        max={venue.capacity}
                        className="mt-1 block w-full"
                        value={data.capacity.toString()}
                        onChange={(e) => setData('capacity', parseInt(e.target.value) || 0)}
                        required
                        placeholder="Número de butacas en esta zona"
                    />
                    <InputError message={errors.capacity} className="mt-2" />
                    <p className="text-sm text-gray-500 mt-1">
                        Máximo permitido: {venue.capacity.toLocaleString()} (capacidad del recinto)
                    </p>
                </div>

                {/* Precio */}
                <div>
                    <InputLabel htmlFor="price" value="Precio por Entrada (S/)" />
                    <TextInput
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        className="mt-1 block w-full"
                        value={data.price.toString()}
                        onChange={(e) => setData('price', parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                    />
                    <InputError message={errors.price} className="mt-2" />
                    <p className="text-sm text-gray-500 mt-1">
                        Precio base para entradas en esta zona (opcional)
                    </p>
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
                        placeholder="Descripción de la zona, características especiales, vista, etc."
                    />
                    <InputError message={errors.description} className="mt-2" />
                </div>

                {/* Estado activo (solo en edición) */}
                {zone?.id && (
                    <div className="flex items-center">
                        <input
                            id="is_active"
                            type="checkbox"
                            className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                        />
                        <InputLabel htmlFor="is_active" value="Zona activa" className="ml-2" />
                    </div>
                )}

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
                        className="min-w-[120px]"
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
                            zone?.id ? 'Actualizar Zona' : 'Crear Zona'
                        )}
                    </PrimaryButton>
                </div>
            </form>
        </div>
    );
}
