import React, { useState, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import AuthenticatedHeader from '@/Components/AuthenticatedHeader';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import Toast from '@/Components/Toast';

interface LegacyTicket {
    id: number;
    name: string;
    email: string;
    copy_email?: string;
    booking_status: number;
    status_text: string;
    status_color: string;
    download_count: number;
    seat?: string;
    row?: string;
    chair?: string;
    type: number;
    cargo?: string;
    empresa?: string;
    sector?: string;
    gestion?: string;
    responsable?: string;
    zone_id?: string | number;
    seat_id?: string | number;
    ticket_type_id?: string | number;
    ticket_type?: {
        id: number;
        name: string;
    };
    created_at?: string;
}

interface EventSession {
    id: number;
    session_date: string;
    start_time: string;
    end_time: string;
}

interface Event {
    id: number;
    name: string;
    venue?: string;
    sessions: EventSession[];
}

interface Gallery {
    id: number;
    name: string;
    email: string;
    copy_email?: string;
    hash: string;
    type: number;
    send_count: number;
    send_download_count: number;
    total_tickets: number;
    confirmed_tickets: number;
    downloaded_tickets: number;
    send?: number;
    send_download?: number;
    event_id?: number;
    cargo?: string;
    empresa?: string;
    sector?: string;
    gestion?: string;
    responsable?: string;
    event?: {
        id: number;
        name: string;
        venue?: string;
    };
    sessions?: {
        id: number;
        date: string;
        time: string;
    }[];
    tickets: LegacyTicket[];
    legacy_tickets?: LegacyTicket[];
}

interface LegacyInvitationsProps extends PageProps {
    galleries?: Gallery[];
    events?: Event[];
}

export default function LegacyInvitations({ auth, url, galleries: initialGalleries, events }: LegacyInvitationsProps) {
    const userRole = auth.user.role;
    const [galleries, setGalleries] = useState<Gallery[]>(initialGalleries || []);
    const [searchTerm, setSearchTerm] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDualEditModal, setShowDualEditModal] = useState(false);
    const [showAddTicketModal, setShowAddTicketModal] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState<LegacyTicket | null>(null);
    const [selectedGallery, setSelectedGallery] = useState<Gallery | null>(null);
    const [editingGallery, setEditingGallery] = useState<Gallery | null>(null);
    const [editingTicket, setEditingTicket] = useState<LegacyTicket | null>(null);
    const [editingSessionIds, setEditingSessionIds] = useState<number[]>([]);
    const [newTicket, setNewTicket] = useState({
        name: '',
        email: '',
        seat: '',
        row: '',
        chair: '',
        type: 0,
        booking_status: 0,
        zone_id: '',
        seat_id: '',
        ticket_type_id: ''
    });
    const [newTicketSessionIds, setNewTicketSessionIds] = useState<number[]>([]);
    const [newEntities, setNewEntities] = useState([{ name: '', email: '' }]);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' | 'warning' }>({ show: false, message: '', type: 'success' });
    const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
    const [selectedSessionIds, setSelectedSessionIds] = useState<number[]>([]);
    
    // Estados para zonas dinámicas
    const [availableZones, setAvailableZones] = useState<any[]>([]);
    const [availableRows, setAvailableRows] = useState<string[]>([]);
    const [availableSeats, setAvailableSeats] = useState<any[]>([]);
    const [loadingZones, setLoadingZones] = useState(false);
    const [loadingRows, setLoadingRows] = useState(false);
    const [loadingSeats, setLoadingSeats] = useState(false);
    
    // Estados para tipos de acceso
    const [availableTicketTypes, setAvailableTicketTypes] = useState<any[]>([]);
    const [loadingTicketTypes, setLoadingTicketTypes] = useState(false);

    // Búsqueda en tiempo real
    useEffect(() => {
        if (searchTerm) {
            const timeoutId = setTimeout(() => {
                handleSearch();
            }, 300);
            return () => clearTimeout(timeoutId);
        } else {
            setGalleries(initialGalleries || []);
        }
    }, [searchTerm, initialGalleries]);

    // Cargar zonas y tipos de acceso cuando se abre el modal
    useEffect(() => {
        if (showAddTicketModal && selectedGallery) {
            loadVenueZones();
            loadTicketTypes();
        }
    }, [showAddTicketModal, selectedGallery]);

    // Cargar zonas y tipos de acceso cuando se abre el modal de edición
    useEffect(() => {
        console.log('Edit modal useEffect triggered:', { showDualEditModal, editingGallery });
        if (showDualEditModal && editingGallery) {
            console.log('Loading zones and ticket types for editing gallery:', editingGallery.id);
            loadVenueZones();
            loadTicketTypes();
        }
    }, [showDualEditModal, editingGallery]);

    // Cargar filas cuando se selecciona una zona
    useEffect(() => {
        if (newTicket.zone_id && selectedGallery) {
            loadZoneRows(newTicket.zone_id);
        } else {
            setAvailableRows([]);
            setAvailableSeats([]);
        }
    }, [newTicket.zone_id, selectedGallery]);

    // Cargar filas cuando se selecciona una zona en modal de edición
    useEffect(() => {
        if (editingTicket?.zone_id && editingGallery) {
            loadZoneRows(editingTicket.zone_id.toString());
        }
    }, [editingTicket?.zone_id, editingGallery]);

    // Cargar asientos cuando se selecciona una fila
    useEffect(() => {
        if (newTicket.zone_id && newTicket.row && selectedGallery) {
            loadAvailableSeats(newTicket.zone_id, newTicket.row);
        } else if (newTicket.zone_id && !newTicket.row && selectedGallery) {
            // Si no hay fila seleccionada, cargar todos los asientos de la zona
            loadAvailableSeats(newTicket.zone_id);
        } else {
            setAvailableSeats([]);
        }
    }, [newTicket.zone_id, newTicket.row, selectedGallery]);

    // Cargar asientos cuando se selecciona una fila en modal de edición
    useEffect(() => {
        if (editingTicket?.zone_id && editingTicket?.row && editingGallery) {
            loadAvailableSeats(editingTicket.zone_id.toString(), editingTicket.row);
        } else if (editingTicket?.zone_id && !editingTicket?.row && editingGallery) {
            // Si no hay fila seleccionada, cargar todos los asientos de la zona
            loadAvailableSeats(editingTicket.zone_id.toString());
        }
    }, [editingTicket?.zone_id, editingTicket?.row, editingGallery]);

    const handleSearch = async () => {
        try {
            const response = await fetch(`/legacy-invitations/search?search=${encodeURIComponent(searchTerm)}`);
            const data = await response.json();
            setGalleries(data.galleries);
        } catch (error) {
            console.error('Error searching:', error);
        }
    };

    // Cargar zonas del recinto
    const loadVenueZones = async () => {
        const gallery = selectedGallery || editingGallery;
        if (!gallery) return;
        
        console.log('loadVenueZones called for gallery:', gallery.id);
        setLoadingZones(true);
        try {
            const response = await fetch(`/legacy-invitations/${gallery.id}/venue-zones`);
            console.log('Venue zones response:', response.status);
            const data = await response.json();
            console.log('Venue zones data:', data);
            
            if (data.success) {
                setAvailableZones(data.zones);
            } else {
                setAvailableZones([]);
                console.warn('No hay zonas disponibles:', data.message);
            }
        } catch (error) {
            console.error('Error loading zones:', error);
            setAvailableZones([]);
        } finally {
            setLoadingZones(false);
        }
    };

    // Cargar filas de una zona
    const loadZoneRows = async (zoneId: string) => {
        const gallery = selectedGallery || editingGallery;
        if (!gallery || !zoneId) return;
        
        setLoadingRows(true);
        try {
            const response = await fetch(`/legacy-invitations/${gallery.id}/zone-rows/${zoneId}`);
            const data = await response.json();
            
            if (data.success) {
                setAvailableRows(data.rows);
            } else {
                setAvailableRows([]);
            }
        } catch (error) {
            console.error('Error loading rows:', error);
            setAvailableRows([]);
        } finally {
            setLoadingRows(false);
        }
    };

    // Cargar asientos disponibles
    const loadAvailableSeats = async (zoneId: string, row?: string) => {
        const gallery = selectedGallery || editingGallery;
        if (!gallery || !zoneId) return;
        
        setLoadingSeats(true);
        try {
            const url = row 
                ? `/legacy-invitations/${gallery.id}/available-seats/${zoneId}/${row}`
                : `/legacy-invitations/${gallery.id}/available-seats/${zoneId}`;
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (data.success) {
                setAvailableSeats(data.seats);
            } else {
                setAvailableSeats([]);
            }
        } catch (error) {
            console.error('Error loading seats:', error);
            setAvailableSeats([]);
        } finally {
            setLoadingSeats(false);
        }
    };

    // Cargar tipos de acceso
    const loadTicketTypes = async () => {
        setLoadingTicketTypes(true);
        try {
            const response = await fetch('/legacy-invitations/ticket-types');
            const data = await response.json();
            
            if (data.ticket_types) {
                setAvailableTicketTypes(data.ticket_types);
            } else {
                setAvailableTicketTypes([]);
            }
        } catch (error) {
            console.error('Error loading ticket types:', error);
            setAvailableTicketTypes([]);
        } finally {
            setLoadingTicketTypes(false);
        }
    };

    const handleCreateEntities = async () => {
        setLoading(true);
        try {
            const response = await fetch('/legacy-invitations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({ 
                    entities: newEntities,
                    event_id: selectedEventId,
                    session_ids: selectedSessionIds
                }),
            });

            const data = await response.json();
            
            if (data.success) {
                // Actualizar la lista de galleries con los nuevos datos
                if (data.galleries && Array.isArray(data.galleries)) {
                    setGalleries(prevGalleries => [...prevGalleries, ...data.galleries]);
                }
                
                // Resetear el formulario
                setShowCreateModal(false);
                setNewEntities([{ name: '', email: '' }]);
                setSelectedEventId(null);
                setSelectedSessionIds([]);
            } else {
                setToast({ show: true, message: data.message || 'Error al crear invitados', type: 'error' });
            }
        } catch (error) {
            console.error('Error creating entities:', error);
            setToast({ show: true, message: 'Error al crear las entidades', type: 'error' });
        }
        setLoading(false);
    };

    const addNewEntityField = () => {
        setNewEntities([...newEntities, { name: '', email: '' }]);
    };

    const removeEntityField = (index: number) => {
        setNewEntities(newEntities.filter((_, i) => i !== index));
    };

    const updateEntityField = (index: number, field: 'name' | 'email', value: string) => {
        const updated = [...newEntities];
        updated[index][field] = value;
        setNewEntities(updated);
    };

    const getStatusBadge = (ticket: LegacyTicket) => {
        const colors = {
            orange: 'bg-orange-100 text-orange-800',
            green: 'bg-green-100 text-green-800',
            red: 'bg-red-100 text-red-800',
        };
        
        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[ticket.status_color as keyof typeof colors] || 'bg-gray-100 text-gray-800'}`}>
                <div className={`w-2 h-2 rounded-full mr-1.5 bg-${ticket.status_color}-400`}></div>
                {ticket.status_text}
            </span>
        );
    };

    const handleEditTicket = (ticket: LegacyTicket) => {
        setSelectedTicket(ticket);
        setShowEditModal(true);
    };

    const handleTicketClick = (ticket: LegacyTicket, gallery: Gallery) => {
        console.log('handleTicketClick called with:', { ticket: ticket.id, gallery: gallery.id });
        setEditingTicket({ ...ticket });
        setEditingGallery({ ...gallery });
        setEditingSessionIds(gallery.sessions?.map(s => s.id) || []);
        console.log('Setting showDualEditModal to true');
        setShowDualEditModal(true);
    };

    const handleUpdateTicket = async () => {
        if (!selectedTicket) return;
        
        setLoading(true);
        try {
            const response = await fetch(`/legacy-invitations/update-ticket/${selectedTicket.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify(selectedTicket),
            });

            const data = await response.json();
            
            if (data.success) {
                // Actualizar el ticket en la lista
                setGalleries(prevGalleries => 
                    prevGalleries.map(gallery => ({
                        ...gallery,
                        tickets: gallery.tickets.map(ticket => 
                            ticket.id === selectedTicket.id ? { ...selectedTicket, ...data.ticket } : ticket
                        )
                    }))
                );
                
                setShowEditModal(false);
                setSelectedTicket(null);
            } else {
                setToast({ show: true, message: data.message || 'Error al actualizar ticket', type: 'error' });
            }
        } catch (error) {
            console.error('Error updating ticket:', error);
            setToast({ show: true, message: 'Error al actualizar el ticket', type: 'error' });
        }
        setLoading(false);
    };

    const handleUpdateGalleryAndTicket = async () => {
        if (!editingGallery || !editingTicket) return;
        
        setLoading(true);
        try {
            const response = await fetch(`/legacy-invitations/update-gallery-ticket/${editingGallery.id}/${editingTicket.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    gallery: editingGallery,
                    ticket: editingTicket,
                    session_ids: editingSessionIds
                }),
            });

            const data = await response.json();
            
            if (data.success) {
                // Actualizar tanto gallery como ticket en la lista
                setGalleries(prevGalleries => 
                    prevGalleries.map(gallery => 
                        gallery.id === editingGallery.id 
                            ? { 
                                ...gallery, 
                                ...data.gallery,
                                tickets: gallery.tickets.map(ticket => 
                                    ticket.id === editingTicket.id ? { ...ticket, ...data.ticket } : ticket
                                )
                            }
                            : gallery
                    )
                );
                
                setShowDualEditModal(false);
                setEditingGallery(null);
                setEditingTicket(null);
                setEditingSessionIds([]);
            } else {
                setToast({ show: true, message: data.message || 'Error al actualizar', type: 'error' });
            }
        } catch (error) {
            console.error('Error updating gallery and ticket:', error);
            setToast({ show: true, message: 'Error al actualizar', type: 'error' });
        }
        setLoading(false);
    };

    const handleAddTicket = async () => {
        if (!newTicket.name) {
            setToast({ show: true, message: 'Nombre es obligatorio', type: 'warning' });
            return;
        }

        if (!selectedGallery) {
            setToast({ show: true, message: 'No hay galería seleccionada', type: 'warning' });
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`/legacy-invitations/add-ticket/${selectedGallery.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    ...newTicket,
                    session_ids: newTicketSessionIds
                }),
            });

            const data = await response.json();
            if (data.success) {
                // Update the galleries state with the new ticket
                setGalleries(prev => prev.map(gallery => 
                    gallery.id === selectedGallery!.id 
                        ? { ...gallery, tickets: [...gallery.tickets, data.ticket] }
                        : gallery
                ));
                setShowAddTicketModal(false);
                setNewTicket({
                    name: '',
                    email: '',
                    seat: '',
                    row: '',
                    chair: '',
                    type: 0,
                    booking_status: 0,
                    zone_id: '',
                    seat_id: '',
                    ticket_type_id: ''
                });
                setNewTicketSessionIds([]);
                setToast({ show: true, message: 'Invitado agregado exitosamente', type: 'success' });
            } else {
                setToast({ show: true, message: 'Error al agregar invitado', type: 'error' });
            }
        } catch (error) {
            console.error('Error:', error);
            setToast({ show: true, message: 'Error al agregar invitado', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleSendEmail = async (gallery: any, emailType: 'reservation' | 'download') => {
        setLoading(true);
        try {
            const response = await fetch(`/legacy-invitations/send-email/${gallery.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({ email_type: emailType }),
            });

            const data = await response.json();
            if (data.success) {
                // Update the gallery counters
                setGalleries(prev => prev.map(g => 
                    g.id === gallery.id 
                        ? { ...g, send: data.gallery.send, send_download: data.gallery.send_download }
                        : g
                ));
                setToast({ show: true, message: data.message, type: 'success' });
            } else {
                setToast({ show: true, message: data.message || 'Error al enviar email', type: 'error' });
            }
        } catch (error) {
            console.error('Error:', error);
            setToast({ show: true, message: 'Error al enviar email', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthenticatedLayout
            header={<AuthenticatedHeader path={url.path} />}
        >
            <Head title="Invitaciones Legacy" />

            <div className="py-12" style={{width: '97%', margin: '0 auto'}}>
                <div className="px-4">
                    {/* Header con controles */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mb-6">
                        <div className="p-6">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900">
                                        Gestión de Invitados Paraguas
                                    </h3>
                                    <p className="text-sm text-gray-600 mt-1">
                                        {galleries.length} invitados paraguas registrados
                                    </p>
                                </div>
                                
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <div className="relative">
                                        <TextInput
                                            type="text"
                                            placeholder="Buscar por nombre o email..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full sm:w-64"
                                        />
                                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                            <i className="fas fa-search text-gray-400"></i>
                                        </div>
                                    </div>
                                    
                                    <PrimaryButton onClick={() => setShowCreateModal(true)}>
                                        <i className="fas fa-plus mr-2"></i>
                                        Crear Invitados
                                    </PrimaryButton>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Resumen global */}
                    {galleries.length > 0 && (
                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg mb-6">
                            <div className="p-4 bg-gray-50 border-b">
                                <h4 className="text-sm font-medium text-gray-900">
                                    Resumen global: {galleries.reduce((total, gallery) => total + gallery.tickets.filter(t => t.booking_status === 1).length, 0)} confirmaciones de {galleries.reduce((total, gallery) => total + gallery.tickets.length, 0)} invitaciones generadas
                                </h4>
                            </div>
                        </div>
                    )}

                    {/* Tabla principal */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="overflow-x-auto">
                            <table className="w-full table-fixed divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">Estado</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Fecha</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-40">Nombre</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-36">Email</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28">En copia</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">Zona</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">Fila</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">Asiento</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">Acceso</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Cargo</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28">Empresa</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">Sector</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">Gestión</th>
                                        <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28">Responsable</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {galleries.map((gallery) => (
                                        <React.Fragment key={gallery.id}>
                                            {/* Header del grupo (Gallery) */}
                                            <tr className="bg-blue-50 border-t-2 border-blue-200">
                                                <td colSpan={14} className="px-3 py-4">
                                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                                        <div className="flex items-center space-x-4">
                                                            <div>
                                                                <h4 className="text-sm font-medium text-gray-900 flex items-center">
                                                                    <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs mr-2">
                                                                        #{gallery.id}
                                                                    </span>
                                                                    <i className="fas fa-user mr-2 text-blue-600"></i>
                                                                    {gallery.name}
                                                                    <span className="ml-2 text-blue-600">
                                                                        <i className="fas fa-envelope mr-1"></i>
                                                                        {gallery.email}
                                                                    </span>
                                                                </h4>
                                                                {gallery.event && (
                                                                    <p className="text-xs text-blue-600 mt-1">
                                                                        <i className="fas fa-calendar mr-1"></i>
                                                                        {gallery.event.name}
                                                                    </p>
                                                                )}
                                                                {gallery.sessions && gallery.sessions.length > 0 && (
                                                                    <div className="flex flex-wrap gap-1 mt-1">
                                                                        {gallery.sessions.map((session) => (
                                                                            <span key={session.id} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                                                                                {session.date} {session.time}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="flex items-center space-x-2">
                                                            <div className="text-xs text-gray-600">
                                                                Confirmadas: <span className="font-medium text-green-600">{gallery.tickets.filter(t => t.booking_status === 1).length}</span>/{gallery.tickets.length}
                                                                {' - '}
                                                                Descargadas: <span className="font-medium text-blue-600">{gallery.tickets.filter(t => t.download_count > 0).length}</span>/{gallery.tickets.length}
                                                            </div>
                                                            
                                                            <SecondaryButton 
                                                                className="text-xs px-2 py-1"
                                                                onClick={() => {
                                                                    setSelectedGallery(gallery);
                                                                    setShowAddTicketModal(true);
                                                                }}
                                                            >
                                                                <i className="fas fa-plus mr-1"></i>
                                                                Agregar
                                                            </SecondaryButton>
                                                            <SecondaryButton 
                                                                className="text-xs px-2 py-1"
                                                                onClick={() => handleSendEmail(gallery, 'reservation')}
                                                                disabled={loading}
                                                            >
                                                                <i className="fas fa-paper-plane mr-1"></i>
                                                                Reserva ({gallery.send || 0})
                                                            </SecondaryButton>
                                                            <SecondaryButton 
                                                                className="text-xs px-2 py-1"
                                                                onClick={() => handleSendEmail(gallery, 'download')}
                                                                disabled={loading}
                                                            >
                                                                <i className="fas fa-download mr-1"></i>
                                                                Descarga ({gallery.send_download || 0})
                                                            </SecondaryButton>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                            
                                            {/* Tickets del gallery */}
                                            {gallery.tickets.map((ticket, ticketIndex) => (
                                                <tr 
                                                    key={ticket.id} 
                                                    className="hover:bg-gray-50 cursor-pointer"
                                                    onClick={() => handleTicketClick(ticket, gallery)}
                                                >
                                                    <td className="px-2 py-2">
                                                        <div className="flex items-center">
                                                            <div className={`w-2 h-2 rounded-full mr-1 ${
                                                                ticket.booking_status === 1 ? 'bg-green-400' : 
                                                                ticket.booking_status === 2 ? 'bg-red-400' : 'bg-orange-400'
                                                            }`}></div>
                                                            <span className="text-xs truncate">
                                                                {ticket.booking_status === 1 ? 'Conf.' : 
                                                                 ticket.booking_status === 2 ? 'Rech.' : 'Pend.'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-900 truncate">
                                                        <div className="truncate" title={gallery.tickets && gallery.tickets.length > 0 && gallery.tickets[0].created_at ? 
                                                            new Date(gallery.tickets[0].created_at).toLocaleString('es-ES', {
                                                                year: 'numeric',
                                                                month: '2-digit',
                                                                day: '2-digit',
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            }) : '-'}>
                                                            {gallery.tickets && gallery.tickets.length > 0 && gallery.tickets[0].created_at ? 
                                                                new Date(gallery.tickets[0].created_at).toLocaleString('es-ES', {
                                                                    year: 'numeric',
                                                                    month: '2-digit',
                                                                    day: '2-digit',
                                                                    hour: '2-digit',
                                                                    minute: '2-digit'
                                                                }) : '-'
                                                            }
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-900 font-medium truncate">
                                                        <div className="truncate" title={ticket.name}>
                                                            {ticket.name}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-600 truncate">
                                                        <div className="truncate" title={ticket.email}>
                                                            {ticket.email}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-600 truncate">
                                                        <div className="truncate" title={ticket.copy_email || gallery.copy_email || '-'}>
                                                            {ticket.copy_email || gallery.copy_email || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-900 truncate">
                                                        <div className="truncate" title={ticket.seat || '-'}>
                                                            {ticket.seat || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-900 truncate">
                                                        <div className="truncate" title={ticket.row || '-'}>
                                                            {ticket.row || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-900 truncate">
                                                        <div className="truncate" title={ticket.chair || '-'}>
                                                            {ticket.chair || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-900 truncate">
                                                        <div className="truncate" title={ticket.ticket_type?.name || '-'}>
                                                            {ticket.ticket_type?.name || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-900 truncate">
                                                        <div className="truncate" title={ticket.cargo || gallery.cargo || '-'}>
                                                            {ticket.cargo || gallery.cargo || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-900 truncate">
                                                        <div className="truncate" title={ticket.empresa || gallery.empresa || '-'}>
                                                            {ticket.empresa || gallery.empresa || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-900 truncate">
                                                        <div className="truncate" title={ticket.sector || gallery.sector || '-'}>
                                                            {ticket.sector || gallery.sector || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-900 truncate">
                                                        <div className="truncate" title={ticket.gestion || gallery.gestion || '-'}>
                                                            {ticket.gestion || gallery.gestion || '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 py-2 text-xs text-gray-900 truncate">
                                                        <div className="truncate" title={ticket.responsable || gallery.responsable || '-'}>
                                                            {ticket.responsable || gallery.responsable || '-'}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </React.Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {galleries.length === 0 && (
                        <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-12 text-center">
                                <i className="fas fa-users text-4xl text-gray-300 mb-4"></i>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    No hay invitados paraguas
                                </h3>
                                <p className="text-gray-600 mb-6">
                                    {searchTerm ? 'No se encontraron resultados para tu búsqueda.' : 'Comienza creando tu primer invitado paraguas.'}
                                </p>
                                {!searchTerm && (
                                    <PrimaryButton onClick={() => setShowCreateModal(true)}>
                                        <i className="fas fa-plus mr-2"></i>
                                        Crear Primer Invitado
                                    </PrimaryButton>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal para crear entidades */}
            <Modal show={showCreateModal} onClose={() => setShowCreateModal(false)} maxWidth="2xl">
                <div className="p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Crear Invitados Paraguas
                    </h3>
                    
                    <div className="space-y-6 mb-6">
                        {/* Selección de Evento */}
                        <div>
                            <InputLabel htmlFor="event-select" value="Evento (opcional)" />
                            <select
                                id="event-select"
                                value={selectedEventId || ''}
                                onChange={(e) => {
                                    const eventId = e.target.value ? parseInt(e.target.value) : null;
                                    setSelectedEventId(eventId);
                                    setSelectedSessionIds([]); // Reset sessions when event changes
                                }}
                                className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                            >
                                <option value="">Seleccionar evento...</option>
                                {events?.map((event) => (
                                    <option key={event.id} value={event.id}>
                                        {event.name} {event.venue && `- ${event.venue}`}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Selección de Sesiones */}
                        {selectedEventId && (
                            <div>
                                <InputLabel value="Sesiones (opcional - selecciona una o varias)" />
                                {events?.find(e => e.id === selectedEventId)?.sessions && events.find(e => e.id === selectedEventId)!.sessions.length > 0 ? (
                                    <div className="mt-2 space-y-2 max-h-32 overflow-y-auto border border-gray-300 rounded-md p-3">
                                        {events?.find(e => e.id === selectedEventId)?.sessions.map((session) => (
                                            <label key={session.id} className="flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedSessionIds.includes(session.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedSessionIds([...selectedSessionIds, session.id]);
                                                        } else {
                                                            setSelectedSessionIds(selectedSessionIds.filter(id => id !== session.id));
                                                        }
                                                    }}
                                                    className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                                />
                                                <span className="ml-2 text-sm text-gray-700">
                                                    {session.session_date} - {session.start_time} a {session.end_time}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="mt-2 p-3 bg-gray-50 border border-gray-300 rounded-md">
                                        <p className="text-sm text-gray-600">
                                            Este evento no tiene sesiones configuradas.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Entidades */}
                        <div>
                            <div className="space-y-4 mt-2">
                                {newEntities.map((entity, index) => (
                                    <div key={index} className="flex items-end space-x-3">
                                        <div className="flex-1">
                                            <InputLabel htmlFor={`name-${index}`} value="Empresa" />
                                            <TextInput
                                                id={`name-${index}`}
                                                type="text"
                                                value={entity.name}
                                                onChange={(e) => updateEntityField(index, 'name', e.target.value)}
                                                className="w-full"
                                                placeholder="Nombre del invitado paraguas"
                                            />
                                        </div>
                                        
                                        <div className="flex-1">
                                            <InputLabel htmlFor={`email-${index}`} value="Email" />
                                            <TextInput
                                                id={`email-${index}`}
                                                type="email"
                                                value={entity.email}
                                                onChange={(e) => updateEntityField(index, 'email', e.target.value)}
                                                className="w-full"
                                                placeholder="email@ejemplo.com"
                                            />
                                        </div>
                                        
                                        {newEntities.length > 1 && (
                                            <button
                                                onClick={() => removeEntityField(index)}
                                                className="text-red-600 hover:text-red-700"
                                            >
                                                <i className="fas fa-trash"></i>
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                        <SecondaryButton onClick={addNewEntityField}>
                            <i className="fas fa-plus mr-2"></i>
                            Agregar Otro
                        </SecondaryButton>
                        
                        <div className="flex space-x-3">
                            <SecondaryButton onClick={() => setShowCreateModal(false)}>
                                Cancelar
                            </SecondaryButton>
                            <PrimaryButton onClick={handleCreateEntities} disabled={loading}>
                                {loading ? 'Creando...' : 'Crear Invitados'}
                            </PrimaryButton>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* Modal para editar ticket */}
            <Modal show={showEditModal} onClose={() => setShowEditModal(false)} maxWidth="2xl">
                <div className="p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Editar Ticket
                    </h3>
                    
                    {selectedTicket && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <InputLabel htmlFor="edit-name" value="Nombre" />
                                    <TextInput
                                        id="edit-name"
                                        type="text"
                                        value={selectedTicket.name}
                                        onChange={(e) => setSelectedTicket({...selectedTicket, name: e.target.value})}
                                        className="w-full"
                                    />
                                </div>
                                
                                <div>
                                    <InputLabel htmlFor="edit-email" value="Email" />
                                    <TextInput
                                        id="edit-email"
                                        type="email"
                                        value={selectedTicket.email}
                                        onChange={(e) => setSelectedTicket({...selectedTicket, email: e.target.value})}
                                        className="w-full"
                                    />
                                </div>
                            </div>

                            <div>
                                <InputLabel htmlFor="edit-copy-email" value="Email Copia (opcional)" />
                                <TextInput
                                    id="edit-copy-email"
                                    type="email"
                                    value={selectedTicket.copy_email || ''}
                                    onChange={(e) => setSelectedTicket({...selectedTicket, copy_email: e.target.value})}
                                    className="w-full"
                                />
                            </div>

                            <div>
                                <InputLabel htmlFor="edit-status" value="Estado" />
                                <select
                                    id="edit-status"
                                    value={selectedTicket.booking_status}
                                    onChange={(e) => setSelectedTicket({...selectedTicket, booking_status: parseInt(e.target.value)})}
                                    className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                >
                                    <option value={0}>Pendiente</option>
                                    <option value={1}>Confirmado</option>
                                    <option value={2}>Rechazado</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <InputLabel htmlFor="edit-cargo" value="Cargo (opcional)" />
                                    <TextInput
                                        id="edit-cargo"
                                        type="text"
                                        value={selectedTicket.cargo || ''}
                                        onChange={(e) => setSelectedTicket({...selectedTicket, cargo: e.target.value})}
                                        className="w-full"
                                    />
                                </div>
                                
                                <div>
                                    <InputLabel htmlFor="edit-empresa" value="Empresa (opcional)" />
                                    <TextInput
                                        id="edit-empresa"
                                        type="text"
                                        value={selectedTicket.empresa || ''}
                                        onChange={(e) => setSelectedTicket({...selectedTicket, empresa: e.target.value})}
                                        className="w-full"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <InputLabel htmlFor="edit-sector" value="Sector (opcional)" />
                                    <TextInput
                                        id="edit-sector"
                                        type="text"
                                        value={selectedTicket.sector || ''}
                                        onChange={(e) => setSelectedTicket({...selectedTicket, sector: e.target.value})}
                                        className="w-full"
                                    />
                                </div>
                                
                                <div>
                                    <InputLabel htmlFor="edit-responsable" value="Responsable (opcional)" />
                                    <TextInput
                                        id="edit-responsable"
                                        type="text"
                                        value={selectedTicket.responsable || ''}
                                        onChange={(e) => setSelectedTicket({...selectedTicket, responsable: e.target.value})}
                                        className="w-full"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    
                    <div className="flex justify-end space-x-3 mt-6">
                        <SecondaryButton onClick={() => setShowEditModal(false)}>
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton onClick={handleUpdateTicket} disabled={loading}>
                            {loading ? 'Guardando...' : 'Guardar Cambios'}
                        </PrimaryButton>
                    </div>
                </div>
            </Modal>

            {/* Modal para agregar ticket a gallery */}
            <Modal show={showAddTicketModal} onClose={() => setShowAddTicketModal(false)} maxWidth="2xl">
                <div className="p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Agregar Invitado a {selectedGallery?.name}
                    </h3>
                    
                    <div className="space-y-2">
                        <div>
                            <InputLabel htmlFor="add-name" value="Nombre invitación *" />
                            <TextInput
                                id="add-name"
                                type="text"
                                value={newTicket.name}
                                onChange={(e) => setNewTicket({...newTicket, name: e.target.value})}
                                className="w-full"
                                placeholder="Nombre del invitado"
                            />
                        </div>
                        
                        <div>
                            <InputLabel htmlFor="add-email" value="Email" />
                            <TextInput
                                id="add-email"
                                type="email"
                                value={newTicket.email}
                                onChange={(e) => setNewTicket({...newTicket, email: e.target.value})}
                                className="w-full"
                                placeholder="email@ejemplo.com"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <InputLabel htmlFor="add-zona" value="Zona" />
                                <select
                                    id="add-zona"
                                    value={newTicket.zone_id || ''}
                                    onChange={(e) => {
                                        setNewTicket({
                                            ...newTicket, 
                                            zone_id: e.target.value,
                                            row: '', // Reset row when zone changes
                                            seat_id: '', // Reset seat when zone changes
                                            chair: ''
                                        });
                                    }}
                                    className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                    disabled={loadingZones}
                                >
                                    <option value="">Seleccionar zona</option>
                                    {availableZones.map((zone) => (
                                        <option key={zone.id} value={zone.id}>
                                            {zone.name} {zone.capacity && `(${zone.capacity} butacas)`}
                                        </option>
                                    ))}
                                </select>
                                {loadingZones && <p className="text-xs text-gray-500 mt-1">Cargando zonas...</p>}
                            </div>
                            
                            <div>
                                <InputLabel htmlFor="add-fila" value="Fila" />
                                <select
                                    id="add-fila"
                                    value={newTicket.row || ''}
                                    onChange={(e) => {
                                        setNewTicket({
                                            ...newTicket, 
                                            row: e.target.value,
                                            seat_id: '', // Reset seat when row changes
                                            chair: ''
                                        });
                                    }}
                                    className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                    disabled={!newTicket.zone_id || loadingRows}
                                >
                                    <option value="">Todas las filas</option>
                                    {availableRows.map((row) => (
                                        <option key={row} value={row}>
                                            Fila {row}
                                        </option>
                                    ))}
                                </select>
                                {loadingRows && <p className="text-xs text-gray-500 mt-1">Cargando filas...</p>}
                            </div>

                            <div>
                                <InputLabel htmlFor="add-asiento" value="Asiento/Butaca" />
                                <select
                                    id="add-asiento"
                                    value={newTicket.seat_id || ''}
                                    onChange={(e) => {
                                        const selectedSeat = availableSeats.find(seat => seat.id.toString() === e.target.value);
                                        setNewTicket({
                                            ...newTicket, 
                                            seat_id: e.target.value,
                                            chair: selectedSeat ? selectedSeat.identifier : '',
                                            row: selectedSeat ? selectedSeat.row : newTicket.row
                                        });
                                    }}
                                    className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                    disabled={!newTicket.zone_id || loadingSeats}
                                >
                                    <option value="">Seleccionar butaca</option>
                                    {availableSeats.map((seat) => (
                                        <option key={seat.id} value={seat.id}>
                                            {seat.identifier}
                                        </option>
                                    ))}
                                </select>
                                {loadingSeats && <p className="text-xs text-gray-500 mt-1">Cargando asientos...</p>}
                                {!newTicket.zone_id && <p className="text-xs text-gray-500 mt-1">Selecciona una zona primero</p>}
                            </div>
                        </div>
                        
                        <div>
                            <InputLabel htmlFor="add-tipo-acceso" value="Tipo acceso" />
                            <select
                                id="add-tipo-acceso"
                                value={newTicket.ticket_type_id || ''}
                                onChange={(e) => setNewTicket({...newTicket, ticket_type_id: e.target.value})}
                                className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                disabled={loadingTicketTypes}
                            >
                                <option value="">Sin tipo</option>
                                {availableTicketTypes.map((ticketType) => (
                                    <option key={ticketType.id} value={ticketType.id}>
                                        {ticketType.name}
                                    </option>
                                ))}
                            </select>
                            {loadingTicketTypes && <p className="text-xs text-gray-500 mt-1">Cargando tipos de acceso...</p>}
                        </div>

                        <div>
                            <InputLabel htmlFor="add-estado" value="Estado" />
                            <select
                                id="add-estado"
                                value={newTicket.booking_status || 0}
                                onChange={(e) => setNewTicket({...newTicket, booking_status: parseInt(e.target.value)})}
                                className="w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                            >
                                <option value={0}>Pendiente</option>
                                <option value={1}>Confirmado</option>
                                <option value={2}>Rechazado</option>
                            </select>
                        </div>

                        {/* Selección de Sesiones */}
                        {selectedGallery?.event_id && (
                            <div>
                                <InputLabel value="Sesiones del Evento" />
                                {events?.find(e => e.id === selectedGallery.event_id)?.sessions && events.find(e => e.id === selectedGallery.event_id)!.sessions.length > 0 ? (
                                    <div className="mt-2 space-y-2 max-h-32 overflow-y-auto border border-gray-300 rounded-md p-3">
                                        {events?.find(e => e.id === selectedGallery.event_id)?.sessions.map((session) => (
                                            <label key={session.id} className="flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={newTicketSessionIds.includes(session.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setNewTicketSessionIds([...newTicketSessionIds, session.id]);
                                                        } else {
                                                            setNewTicketSessionIds(newTicketSessionIds.filter(id => id !== session.id));
                                                        }
                                                    }}
                                                    className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                                />
                                                <span className="ml-2 text-sm text-gray-700">
                                                    {session.session_date} - {session.start_time} a {session.end_time}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="mt-2 p-3 bg-gray-50 border border-gray-300 rounded-md">
                                        <p className="text-sm text-gray-600">
                                            Este evento no tiene sesiones configuradas.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    
                    <div className="flex justify-end space-x-3 mt-6">
                        <SecondaryButton onClick={() => {
                            setShowAddTicketModal(false);
                            setNewTicket({
                                name: '',
                                email: '',
                                seat: '',
                                row: '',
                                chair: '',
                                type: 0,
                                booking_status: 0,
                                zone_id: '',
                                seat_id: '',
                                ticket_type_id: ''
                            });
                            setNewTicketSessionIds([]);
                            // Limpiar estados de zonas dinámicas
                            setAvailableZones([]);
                            setAvailableRows([]);
                            setAvailableSeats([]);
                        }}>
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton 
                            onClick={handleAddTicket} 
                            disabled={loading || !newTicket.name}
                        >
                            {loading ? 'Agregando...' : 'Agregar Invitado'}
                        </PrimaryButton>
                    </div>
                </div>
            </Modal>

            {/* Modal dual para editar gallery y ticket */}
            <Modal show={showDualEditModal} onClose={() => setShowDualEditModal(false)} maxWidth="xl">
                <div className="p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-3">
                        Editar Invitado y Entrada
                    </h3>
                    
                    {editingGallery && editingTicket && (
                        <>
                            <div className="grid grid-cols-2 gap-6">
                                {/* Columna Izquierda - Datos del Invitado Principal */}
                                <div className="space-y-2">
                                    <div>
                                        <InputLabel htmlFor="gallery-name" value="Nombre 'paraguas'" className="text-blue-600 text-sm font-medium block" />
                                        <TextInput
                                            id="gallery-name"
                                            type="text"
                                            value={editingGallery.name}
                                            onChange={(e) => setEditingGallery({...editingGallery, name: e.target.value})}
                                            className="w-full"
                                        />
                                    </div>
                                    
                                    <div>
                                        <InputLabel htmlFor="gallery-email" value="Email" className="text-blue-600 text-sm font-medium block" />
                                        <TextInput
                                            id="gallery-email"
                                            type="email"
                                            value={editingGallery.email}
                                            onChange={(e) => setEditingGallery({...editingGallery, email: e.target.value})}
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="gallery-copy-email" value="Emails adjuntos" className="text-blue-600 text-sm font-medium block" />
                                        <TextInput
                                            id="gallery-copy-email"
                                            type="email"
                                            value={editingGallery.copy_email || ''}
                                            onChange={(e) => setEditingGallery({...editingGallery, copy_email: e.target.value})}
                                            className="w-full"
                                            placeholder="email1@ejemplo.com, email2@ejemplo.com"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="gallery-cargo" value="Cargo" className="text-blue-600 text-sm font-medium block" />
                                        <TextInput
                                            id="gallery-cargo"
                                            type="text"
                                            value={editingGallery.cargo || ''}
                                            onChange={(e) => setEditingGallery({...editingGallery, cargo: e.target.value})}
                                            className="w-full"
                                        />
                                    </div>
                                    
                                    <div>
                                        <InputLabel htmlFor="gallery-empresa" value="Empresa" className="text-blue-600 text-sm font-medium block" />
                                        <TextInput
                                            id="gallery-empresa"
                                            type="text"
                                            value={editingGallery.empresa || ''}
                                            onChange={(e) => setEditingGallery({...editingGallery, empresa: e.target.value})}
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="gallery-sector" value="Sector" className="text-blue-600 text-sm font-medium block" />
                                        <TextInput
                                            id="gallery-sector"
                                            type="text"
                                            value={editingGallery.sector || ''}
                                            onChange={(e) => setEditingGallery({...editingGallery, sector: e.target.value})}
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="gallery-gestion" value="Gestión" className="text-blue-600 text-sm font-medium block" />
                                        <TextInput
                                            id="gallery-gestion"
                                            type="text"
                                            value={editingGallery.gestion || ''}
                                            onChange={(e) => setEditingGallery({...editingGallery, gestion: e.target.value})}
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="gallery-responsable" value="Responsable" className="text-blue-600 text-sm font-medium block" />
                                        <TextInput
                                            id="gallery-responsable"
                                            type="text"
                                            value={editingGallery.responsable || ''}
                                            onChange={(e) => setEditingGallery({...editingGallery, responsable: e.target.value})}
                                            className="w-full"
                                        />
                                    </div>
                                </div>

                                {/* Columna Derecha - Datos de la Entrada */}
                                <div className="space-y-4">
                                    <div>
                                        <InputLabel htmlFor="ticket-name" value="Nombre invitación" className="text-blue-600 text-sm font-medium block" />
                                        <TextInput
                                            id="ticket-name"
                                            type="text"
                                            value={editingTicket.name}
                                            onChange={(e) => setEditingTicket({...editingTicket, name: e.target.value})}
                                            className="w-full"
                                        />
                                    </div>
                                    
                                    <div>
                                        <InputLabel htmlFor="ticket-email" value="Email" className="text-blue-600 text-sm font-medium block" />
                                        <TextInput
                                            id="ticket-email"
                                            type="email"
                                            value={editingTicket.email}
                                            onChange={(e) => setEditingTicket({...editingTicket, email: e.target.value})}
                                            className="w-full"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="ticket-zona" value="Zona" className="text-blue-600 text-sm font-medium block" />
                                        <select
                                            id="ticket-zona"
                                            value={editingTicket.zone_id || ''}
                                            onChange={async (e) => {
                                                setEditingTicket({
                                                    ...editingTicket, 
                                                    zone_id: e.target.value,
                                                    seat: availableZones.find(z => z.id.toString() === e.target.value)?.name || '',
                                                    row: '',
                                                    chair: ''
                                                });
                                                setAvailableRows([]);
                                                setAvailableSeats([]);
                                                
                                                if (e.target.value && editingGallery) {
                                                    setLoadingRows(true);
                                                    try {
                                                        const response = await fetch(`/legacy-invitations/${editingGallery.id}/zone-rows/${e.target.value}`);
                                                        const data = await response.json();
                                                        if (data.success) {
                                                            setAvailableRows(data.rows);
                                                        }
                                                    } catch (error) {
                                                        console.error('Error loading rows:', error);
                                                    } finally {
                                                        setLoadingRows(false);
                                                    }
                                                }
                                            }}
                                            className="w-full border-gray-300 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 rounded-md shadow-sm"
                                        >
                                            <option value="">Seleccionar zona</option>
                                            {availableZones.map((zone) => (
                                                <option key={zone.id} value={zone.id}>
                                                    {zone.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="ticket-fila" value="Fila" className="text-blue-600 text-sm font-medium block" />
                                        <select
                                            id="ticket-fila"
                                            value={editingTicket.row || ''}
                                            onChange={async (e) => {
                                                setEditingTicket({...editingTicket, row: e.target.value, chair: ''});
                                                if (e.target.value && editingTicket.zone_id && editingGallery) {
                                                    setLoadingSeats(true);
                                                    try {
                                                        const response = await fetch(`/legacy-invitations/${editingGallery.id}/available-seats/${editingTicket.zone_id}/${e.target.value}`);
                                                        const data = await response.json();
                                                        if (data.success) {
                                                            setAvailableSeats(data.seats);
                                                        }
                                                    } catch (error) {
                                                        console.error('Error loading seats:', error);
                                                    } finally {
                                                        setLoadingSeats(false);
                                                    }
                                                }
                                            }}
                                            className="w-full border-gray-300 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 rounded-md shadow-sm"
                                            disabled={!editingTicket.zone_id || loadingRows}
                                        >
                                            <option value="">Seleccionar fila</option>
                                            {availableRows.map((row) => (
                                                <option key={row} value={row}>
                                                    Fila {row}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="ticket-asiento" value="Asiento" className="text-blue-600 text-sm font-medium block" />
                                        <select
                                            id="ticket-asiento"
                                            value={editingTicket.seat_id || ''}
                                            onChange={(e) => {
                                                const selectedSeat = availableSeats.find(s => s.id.toString() === e.target.value);
                                                setEditingTicket({
                                                    ...editingTicket, 
                                                    seat_id: e.target.value ? parseInt(e.target.value) : undefined,
                                                    chair: selectedSeat?.identifier || ''
                                                });
                                            }}
                                            className="w-full border-gray-300 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 rounded-md shadow-sm"
                                            disabled={!editingTicket.zone_id || !editingTicket.row || loadingSeats}
                                        >
                                            <option value="">Seleccionar asiento</option>
                                            {availableSeats.map((seat) => (
                                                <option key={seat.id} value={seat.id}>
                                                    {seat.identifier}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="ticket-tipo-acceso" value="Tipo acceso" className="text-blue-600 text-sm font-medium block" />
                                        <select
                                            value={editingTicket.ticket_type_id || ''}
                                            onChange={(e) => setEditingTicket({...editingTicket, ticket_type_id: e.target.value ? parseInt(e.target.value) : undefined})}
                                            className="w-full border-gray-300 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 rounded-md shadow-sm"
                                            disabled={loadingTicketTypes}
                                        >
                                            <option value="">Sin tipo</option>
                                            {availableTicketTypes.map((ticketType) => (
                                                <option key={ticketType.id} value={ticketType.id}>
                                                    {ticketType.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="ticket-estado" value="Estado" className="text-blue-600 text-sm font-medium block mb-2" />
                                        <select
                                            id="ticket-estado"
                                            value={editingTicket.booking_status}
                                            onChange={(e) => setEditingTicket({...editingTicket, booking_status: parseInt(e.target.value)})}
                                            className="w-full border-gray-300 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 rounded-md shadow-sm"
                                        >
                                            <option value={0}>Pendiente</option>
                                            <option value={1}>Confirmado</option>
                                            <option value={2}>Rechazado</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Selección de Sesiones - Ancho completo debajo */}
                            {editingGallery.event_id && (
                                <div className="col-span-2 mt-2">
                                    <h4 className="text-lg font-medium text-gray-900 mb-2">
                                        Sesiones del Evento
                                    </h4>
                                    {events?.find(e => e.id === editingGallery.event_id)?.sessions && events.find(e => e.id === editingGallery.event_id)!.sessions.length > 0 ? (
                                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                                            <table className="min-w-full bg-white">
                                                <thead className="bg-gray-50 sticky top-0">
                                                    <tr>
                                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                                                            <input
                                                                type="checkbox"
                                                                checked={editingSessionIds.length === events?.find(e => e.id === editingGallery.event_id)?.sessions.length}
                                                                onChange={(e) => {
                                                                    const allSessionIds = events?.find(e => e.id === editingGallery.event_id)?.sessions.map(s => s.id) || [];
                                                                    if (e.target.checked) {
                                                                        setEditingSessionIds(allSessionIds);
                                                                    } else {
                                                                        setEditingSessionIds([]);
                                                                    }
                                                                }}
                                                                className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                                            />
                                                        </th>
                                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                                                            Fecha
                                                        </th>
                                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                                                            Hora Inicio
                                                        </th>
                                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                                                            Hora Fin
                                                        </th>
                                                    </tr>
                                                </thead>
                                            </table>
                                            <div className="max-h-24 overflow-y-auto">
                                                <table className="min-w-full bg-white">
                                                    <tbody className="divide-y divide-gray-200">
                                                        {events?.find(e => e.id === editingGallery.event_id)?.sessions.map((session) => (
                                                            <tr key={session.id} className="hover:bg-gray-50">
                                                                <td className="px-4 py-2 whitespace-nowrap" style={{width: '60px'}}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={editingSessionIds.includes(session.id)}
                                                                        onChange={(e) => {
                                                                            if (e.target.checked) {
                                                                                setEditingSessionIds([...editingSessionIds, session.id]);
                                                                            } else {
                                                                                setEditingSessionIds(editingSessionIds.filter(id => id !== session.id));
                                                                            }
                                                                        }}
                                                                        className="rounded border-gray-300 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                                                    />
                                                                </td>
                                                                <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                                                                    {session.session_date}
                                                                </td>
                                                                <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                                                                    {session.start_time}
                                                                </td>
                                                                <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                                                                    {session.end_time}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-4 bg-gray-50 border border-gray-300 rounded-md">
                                            <p className="text-sm text-gray-600 text-center">
                                                Este evento no tiene sesiones configuradas.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                    
                    <div className="flex justify-end space-x-3 mt-4 pt-4 border-t">
                        <SecondaryButton onClick={() => setShowDualEditModal(false)}>
                            Cerrar
                        </SecondaryButton>
                        <PrimaryButton 
                            onClick={handleUpdateGalleryAndTicket} 
                            disabled={loading}
                        >
                            {loading ? 'Guardando...' : 'Guardar'}
                        </PrimaryButton>
                    </div>
                </div>
            </Modal>

            {/* Toast Notification */}
            <Toast
                message={toast.message}
                type={toast.type}
                show={toast.show}
                onClose={() => setToast({ ...toast, show: false })}
            />
        </AuthenticatedLayout>
    );
}
