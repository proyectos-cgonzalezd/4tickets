import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import ConfirmationModal from '@/Components/UI/ConfirmationModal';

interface Venue {
    id: number;
    name: string;
    address: string;
    capacity: number;
    description?: string;
    user_id: number;
}

interface EventFormProps {
    event?: any;
    clients?: Array<{ id: number; name: string; company_name?: string }>;
    venues?: Venue[];
    userRole?: string;
    onCancel?: () => void;
    onClose?: () => void;
}

export default function EventForm({ event, clients, venues = [], userRole, onCancel, onClose }: EventFormProps) {
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<any>({});
    const [filteredVenues, setFilteredVenues] = useState<Venue[]>(venues);
    const [sessions, setSessions] = useState<{session_date: string, start_time: string, end_time: string}[]>([]);
    const [selectedDays, setSelectedDays] = useState<string[]>([]);
    const [originalVenueId, setOriginalVenueId] = useState<string | null>(event?.venue_id?.toString() || null);
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        sessionIndex: -1
    });

    // Debug venues data
    console.log('EventForm - Venues data:', venues);
    console.log('EventForm - Venues count:', venues.length);
    console.log('EventForm - Event data:', event);
    console.log('EventForm - Event sessions:', event?.sessions);
    console.log('EventForm - Sessions state:', sessions);

    const [formData, setFormData] = useState({
        name: event?.name || '',
        venue_id: event?.venue_id?.toString() || '',
        description: event?.description || '',
        client_id: event?.client_id?.toString() || '',
    });

    // Filter venues when client changes
    const handleClientChange = (clientId: string) => {
        const isOriginalClient = event && clientId === event.client_id?.toString();
        const newVenueId = isOriginalClient ? originalVenueId || '' : '';

        setFormData({...formData, client_id: clientId, venue_id: newVenueId});

        if (clientId) {
            const clientVenues = venues.filter(venue => venue.user_id?.toString() === clientId);
            setFilteredVenues(clientVenues);
        } else {
            setFilteredVenues([]);
        }
    };

    // Initialize filtered venues on component mount
    useEffect(() => {
        // Set initial filtered venues based on the event's client
        if (event?.client_id) {
            const initialClientVenues = venues.filter(venue => venue.user_id?.toString() === event.client_id.toString());
            setFilteredVenues(initialClientVenues);
        } else if (userRole === 'client') {
            // For clients with no specific event client, show all their venues
            setFilteredVenues(venues);
        } else if (userRole === 'super_admin') {
            // For super admin creating new event, start with empty venues until client is selected
            setFilteredVenues([]);
        }
    }, [event?.client_id, userRole, venues]);

    // Separate useEffect for sessions initialization
    useEffect(() => {
        // Initialize sessions if editing an event
        if (event?.sessions && event.sessions.length > 0) {
            console.log('EventForm - Processing sessions:', event.sessions);
            const eventSessions = event.sessions.map((s: any) => {
                console.log('EventForm - Processing session:', s);
                
                // Extract date from session_date (handle both ISO string and date formats)
                let sessionDate = '';
                if (s.session_date) {
                    if (typeof s.session_date === 'string') {
                        sessionDate = s.session_date.split('T')[0]; // Extract YYYY-MM-DD from ISO string
                    } else {
                        sessionDate = s.session_date;
                    }
                }
                
                return {
                    session_date: sessionDate,
                    start_time: s.start_time ? s.start_time.substring(0, 5) : '',
                    end_time: s.end_time ? s.end_time.substring(0, 5) : ''
                };
            });
            console.log('EventForm - Setting sessions:', eventSessions);
            setSessions(eventSessions);
        } else {
            console.log('EventForm - No sessions found or empty sessions array');
            // Reset sessions if no event or no sessions
            setSessions([]);
        }
    }, [event?.id, event?.sessions]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});
        
        // Only validate sessions if there are any
        if (sessions.length > 0) {
            const invalidSessions = sessions.filter(session => !session.session_date || !session.start_time || !session.end_time);
            if (invalidSessions.length > 0) {
                setErrors({
                    sessions: 'Todas las sesiones deben tener fecha, hora de inicio y fin configuradas.'
                });
                setProcessing(false);
                return;
            }
        }
        
        const eventData = {
            ...formData,
            sessions: sessions,
            client_id: userRole === 'super_admin' && formData.client_id ? parseInt(formData.client_id) : null,
        };

        try {
            if (event) {
                console.log('Actualizando evento:', event.id, eventData);
                router.put(`/events/${event.id}`, eventData, {
                    onSuccess: (page: any) => {
                        console.log('Evento actualizado exitosamente:', page);
                        setProcessing(false);
                        if (onCancel) onCancel();
                        if (onClose) onClose();
                    },
                    onError: (errors: any) => {
                        console.error('Error al actualizar evento:', errors);
                        setErrors(errors);
                        setProcessing(false);
                    }
                });
            } else {
                console.log('Enviando datos para crear evento:', eventData);
                router.post('/events', eventData, {
                    onSuccess: (page: any) => {
                        console.log('Evento creado exitosamente:', page);
                        setProcessing(false);
                        if (onCancel) onCancel();
                        if (onClose) onClose();
                    },
                    onError: (errors: any) => {
                        console.error('Error al crear evento:', errors);
                        setErrors(errors);
                        setProcessing(false);
                    }
                });
            }
        } catch (error) {
            console.error('Error:', error);
            setProcessing(false);
        }
    };

    // Days of the week for sessions
    const daysOfWeek = [
        { value: '1', label: 'Lunes' },
        { value: '2', label: 'Martes' },
        { value: '3', label: 'Miércoles' },
        { value: '4', label: 'Jueves' },
        { value: '5', label: 'Viernes' },
        { value: '6', label: 'Sábado' },
        { value: '0', label: 'Domingo' }
    ];

    const addNewSession = () => {
        const newSession = {
            session_date: '',
            start_time: '',
            end_time: ''
        };
        setSessions([...sessions, newSession]);
    };

    const updateSession = (index: number, field: 'session_date' | 'start_time' | 'end_time', value: string) => {
        const updatedSessions = [...sessions];
        updatedSessions[index][field] = value;
        setSessions(updatedSessions);
    };

    const duplicateSession = (index: number) => {
        const originalSession = sessions[index];
        if (!originalSession.session_date) {
            setErrors({ sessions: 'La sesión debe tener una fecha para poder duplicarla.' });
            return;
        }
        
        const originalDate = new Date(originalSession.session_date);
        const newDate = new Date(originalDate);
        newDate.setDate(newDate.getDate() + 7); // Agregar una semana
        
        const duplicatedSession = {
            session_date: newDate.toISOString().split('T')[0],
            start_time: originalSession.start_time,
            end_time: originalSession.end_time
        };
        
        setSessions([...sessions, duplicatedSession]);
        setErrors({}); // Limpiar errores
    };

    const handleRemoveSession = (index: number) => {
        setConfirmModal({
            isOpen: true,
            title: 'Eliminar Sesión',
            message: '¿Estás seguro de que deseas eliminar esta sesión? Esta acción no se puede deshacer.',
            sessionIndex: index
        });
    };

    const confirmRemoveSession = () => {
        if (confirmModal.sessionIndex >= 0) {
            setSessions(sessions.filter((_, i) => i !== confirmModal.sessionIndex));
        }
        setConfirmModal({
            isOpen: false,
            title: '',
            message: '',
            sessionIndex: -1
        });
    };

    const cancelRemoveSession = () => {
        setConfirmModal({
            isOpen: false,
            title: '',
            message: '',
            sessionIndex: -1
        });
    };

    return (
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-8 border border-gray-100 dark:border-gray-700">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                        {event ? 'Editar Evento' : 'Crear Nuevo Evento'}
                    </h2>

                    {/* Información básica */}
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className={userRole === 'super_admin' && clients ? "md:col-span-1" : "md:col-span-2"}>
                                <InputLabel htmlFor="name" value="Nombre del Evento *" />
                                <TextInput
                                    id="name"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    required
                                />
                                <InputError message={errors.name} className="mt-2" />
                            </div>

                            {userRole === 'super_admin' && clients && (
                                <div>
                                    <InputLabel htmlFor="client_id" value="Cliente *" />
                                    <select
                                        id="client_id"
                                        className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                        value={formData.client_id}
                                        onChange={(e) => handleClientChange(e.target.value)}
                                        required
                                    >
                                        <option value="">Seleccionar cliente...</option>
                                        {clients.map((client) => (
                                            <option key={client.id} value={client.id}>
                                                {client.company_name || client.name}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.client_id} className="mt-2" />
                                </div>
                            )}

                            <div>
                                <InputLabel htmlFor="venue_id" value="Recinto *" />
                                <select
                                    id="venue_id"
                                    className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                    value={formData.venue_id}
                                    onChange={(e) => setFormData({...formData, venue_id: e.target.value})}
                                    required
                                >
                                    <option value="">Seleccionar recinto...</option>
                                    {filteredVenues.map((venue) => (
                                        <option key={venue.id} value={venue.id}>
                                            {venue.name} - {venue.address} (Cap: {venue.capacity.toLocaleString()})
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.venue_id} className="mt-2" />
                            </div>
                        </div>
                    </div>

                    {/* Descripción */}
                    <div className="mt-8">
                        <InputLabel htmlFor="description" value="Descripción" />
                        <textarea
                            id="description"
                            className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                            rows={4}
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            placeholder="Descripción del evento..."
                        />
                        <InputError message={errors.description} className="mt-2" />
                    </div>

                    {/* Sesiones del Evento */}
                    <div className="mt-8">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                Sesiones del Evento *
                            </h3>
                            <SecondaryButton type="button" onClick={addNewSession}>
                                + Agregar Sesión
                            </SecondaryButton>
                        </div>

                        {/* Errores de validación */}
                        {errors.sessions && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg mb-4">
                                <p className="text-sm text-red-600">{errors.sessions}</p>
                            </div>
                        )}

                        {/* Tabla de sesiones */}
                        {sessions.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Fecha
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Hora Inicio
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Hora Fin
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Acciones
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {sessions.map((session, index) => (
                                            <tr key={index}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <input
                                                        type="date"
                                                        value={session.session_date}
                                                        onChange={(e) => updateSession(index, 'session_date', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <input
                                                        type="time"
                                                        value={session.start_time}
                                                        onChange={(e) => updateSession(index, 'start_time', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <input
                                                        type="time"
                                                        value={session.end_time}
                                                        onChange={(e) => updateSession(index, 'end_time', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => duplicateSession(index)}
                                                            className="inline-flex items-center justify-center w-8 h-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors duration-200"
                                                            title="Duplicar sesión"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                                            </svg>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveSession(index)}
                                                            className="inline-flex items-center justify-center w-8 h-8 text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors duration-200"
                                                            title="Eliminar sesión"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                <p>No hay sesiones programadas.</p>
                                <p className="text-sm mt-1">Haz clic en "+ Agregar Sesión" para crear la primera sesión.</p>
                            </div>
                        )}
                    </div>




                    {/* Botones de acción */}
                    <div className="mt-10 flex justify-end gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                        {(onCancel || onClose) && (
                            <SecondaryButton type="button" onClick={onCancel || onClose}>
                                Cancelar
                            </SecondaryButton>
                        )}
                        
                        <PrimaryButton disabled={processing}>
                            {processing ? 'Guardando...' : (event ? 'Actualizar Evento' : 'Crear Evento')}
                        </PrimaryButton>
                    </div>
                </div>
            </form>

            {/* Modal de confirmación para eliminar sesión */}
            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                type="danger"
                confirmText="Eliminar"
                cancelText="Cancelar"
                onConfirm={confirmRemoveSession}
                onClose={cancelRemoveSession}
                isLoading={false}
            />
        </div>
    );
}
