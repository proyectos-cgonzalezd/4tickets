import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import Checkbox from '@/Components/Checkbox';

interface Seat {
    id: number;
    zone_id: number;
    row: string;
    number: number;
    is_reserved: boolean;
    is_active: boolean;
}

interface Zone {
    id: number;
    name: string;
    description?: string;
    capacity: number;
    color: string;
    is_active: boolean;
    venue: {
        id: number;
        name: string;
    };
}

interface SeatFormProps {
    seat?: Seat;
    zone: Zone;
    onCancel?: () => void;
    onClose?: () => void;
}

export default function SeatForm({ seat, zone, onCancel, onClose }: SeatFormProps) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        row: seat?.row || '',
        number: seat?.number || '',
        is_reserved: seat?.is_reserved || false,
        is_active: seat?.is_active ?? true,
    });

    const [errorMessage, setErrorMessage] = useState<string>('');
    const [successMessage, setSuccessMessage] = useState<string>('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (seat) {
            // Update existing seat
            put(`/seats/${seat.id}`, {
                onSuccess: () => {
                    setSuccessMessage('Butaca actualizada exitosamente');
                    setErrorMessage('');
                    reset();
                    setTimeout(() => {
                        if (onClose) onClose();
                    }, 1500);
                },
                onError: (errors) => {
                    console.error('Error updating seat:', errors);
                    setErrorMessage('Error al actualizar la butaca. Verifica los datos.');
                    setSuccessMessage('');
                }
            });
        } else {
            // Create new seat
            post(`/zones/${zone.id}/seats`, {
                onSuccess: () => {
                    setSuccessMessage('Butaca creada exitosamente');
                    setErrorMessage('');
                    reset();
                    setTimeout(() => {
                        if (onClose) onClose();
                    }, 1500);
                },
                onError: (errors) => {
                    console.error('Error creating seat:', errors);
                    // Mostrar mensaje específico según el error
                    if (errors.capacity) {
                        setErrorMessage(errors.capacity);
                    } else if (errors.message && errors.message.includes('capacidad máxima')) {
                        setErrorMessage('La zona ha alcanzado su capacidad máxima de butacas activas.');
                    } else if (errors.message && errors.message.includes('existe una butaca')) {
                        setErrorMessage('Ya existe una butaca con esa fila y número.');
                    } else {
                        setErrorMessage('Error al crear la butaca. Verifica los datos e inténtalo de nuevo.');
                    }
                    setSuccessMessage('');
                }
            });
        }
    };

    const handleCancel = () => {
        reset();
        if (onCancel) onCancel();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Success Message */}
            {successMessage && (
                <div className="bg-green-50 border border-green-200 rounded-md p-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-green-800">{successMessage}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Error Message */}
            {errorMessage && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-red-800">{errorMessage}</p>
                        </div>
                    </div>
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Row */}
                <div>
                    <InputLabel htmlFor="row" value="Fila" />
                    <TextInput
                        id="row"
                        type="text"
                        className="mt-1 block w-full"
                        value={data.row}
                        onChange={(e) => setData('row', e.target.value)}
                        placeholder="A, B, C o 1, 2, 3..."
                        autoComplete="off"
                    />
                    <InputError message={errors.row} className="mt-2" />
                    <p className="mt-1 text-sm text-gray-500">
                        Opcional. Puede ser letra (A, B, C) o número (1, 2, 3)
                    </p>
                </div>

                {/* Number */}
                <div>
                    <InputLabel htmlFor="number" value="Número de Butaca *" />
                    <TextInput
                        id="number"
                        type="number"
                        className="mt-1 block w-full"
                        value={data.number}
                        onChange={(e) => setData('number', parseInt(e.target.value) || '')}
                        placeholder="1, 2, 3..."
                        min="1"
                        required
                        autoComplete="off"
                    />
                    <InputError message={errors.number} className="mt-2" />
                </div>
            </div>

            {/* Status checkboxes */}
            <div className="space-y-4">
                <div className="flex items-center">
                    <Checkbox
                        id="is_active"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.target.checked)}
                    />
                    <InputLabel htmlFor="is_active" value="Butaca activa" className="ml-2" />
                </div>
                <p className="text-sm text-gray-500 ml-6">
                    Las butacas inactivas no estarán disponibles para reservas
                </p>

                <div className="flex items-center">
                    <Checkbox
                        id="is_reserved"
                        checked={data.is_reserved}
                        onChange={(e) => setData('is_reserved', e.target.checked)}
                    />
                    <InputLabel htmlFor="is_reserved" value="Butaca reservada" className="ml-2" />
                </div>
                <p className="text-sm text-gray-500 ml-6">
                    Las butacas reservadas no estarán disponibles para nuevas asignaciones
                </p>
            </div>

            {/* Zone info */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
                    Información de la Zona
                </h4>
                <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    <p><strong>Zona:</strong> {zone.name}</p>
                    <p><strong>Recinto:</strong> {zone.venue.name}</p>
                    <p><strong>Capacidad máxima:</strong> {zone.capacity} butacas</p>
                </div>
            </div>

            {/* Action buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-600">
                <SecondaryButton type="button" onClick={handleCancel}>
                    Cancelar
                </SecondaryButton>
                <PrimaryButton type="submit" disabled={processing}>
                    {processing 
                        ? (seat ? 'Actualizando...' : 'Creando...') 
                        : (seat ? 'Actualizar Butaca' : 'Crear Butaca')
                    }
                </PrimaryButton>
            </div>
        </form>
    );
}
