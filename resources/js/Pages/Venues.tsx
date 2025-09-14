import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import VenueList from '@/Components/Venues/VenueList';
import VenueForm from '@/Components/Venues/VenueForm';
import VenueDetail from '@/Components/Venues/VenueDetail';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import Modal from '@/Components/Modal';

interface Venue {
    id: number;
    name: string;
    address?: string;
    description?: string;
    capacity: number;
    is_active: boolean;
    zones_count?: number;
    total_seats?: number;
    zones?: any[];
    created_at: string;
    updated_at: string;
}

interface VenuesProps {
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
            role: string;
            company_name?: string;
            is_active: boolean;
        };
    };
    venues: {
        data: Venue[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: any[];
    };
    filters: {
        search?: string;
    };
}

export default function Venues({ auth, venues, filters }: VenuesProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
    const [searchTerm, setSearchTerm] = useState(filters.search || '');

    const handleCreateVenue = () => {
        setSelectedVenue(null);
        setShowCreateModal(true);
    };

    const handleEditVenue = (venue: Venue) => {
        setSelectedVenue(venue);
        setShowEditModal(true);
    };

    const handleViewVenue = async (venue: Venue) => {
        try {
            console.log('=== FETCHING VENUE DATA ===');
            console.log('Venue ID:', venue.id);
            
            // Hacer petición al backend para obtener datos actualizados
            const response = await fetch(`/venues/${venue.id}`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
                }
            });
            
            console.log('Response status:', response.status);
            console.log('Response headers:', response.headers);
            
            if (response.ok) {
                const data = await response.json();
                console.log('=== RECEIVED DATA ===');
                console.log('Venue data:', data.venue);
                console.log('Total seats:', data.venue.total_seats);
                console.log('Available seats:', data.venue.available_seats);
                
                setSelectedVenue(data.venue);
                setShowDetailModal(true);
            } else {
                const errorText = await response.text();
                console.error('Error response:', errorText);
                console.error('Error al obtener datos del recinto');
                
                // Fallback: usar datos originales
                setSelectedVenue(venue);
                setShowDetailModal(true);
            }
        } catch (error) {
            console.error('Fetch error:', error);
            
            // Fallback: usar datos originales
            setSelectedVenue(venue);
            setShowDetailModal(true);
        }
    };

    const handleCloseModals = () => {
        setShowCreateModal(false);
        setShowEditModal(false);
        setShowDetailModal(false);
        setSelectedVenue(null);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const url = new URL(window.location.href);
        if (searchTerm) {
            url.searchParams.set('search', searchTerm);
        } else {
            url.searchParams.delete('search');
        }
        window.location.href = url.toString();
    };

    const clearSearch = () => {
        setSearchTerm('');
        const url = new URL(window.location.href);
        url.searchParams.delete('search');
        window.location.href = url.toString();
    };

    const handleManageZones = () => {
        if (selectedVenue) {
            // Navigate to zones management for this venue
            window.location.href = `/venues/${selectedVenue.id}/zones`;
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                        Gestión de Recintos
                    </h2>
                    <PrimaryButton onClick={handleCreateVenue}>
                        Nuevo Recinto
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Recintos" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Search and Filters */}
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                        <form onSubmit={handleSearch} className="flex items-center space-x-4">
                            <div className="flex-1">
                                <TextInput
                                    type="text"
                                    placeholder="Buscar recintos por nombre o dirección..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full"
                                />
                            </div>
                            <PrimaryButton type="submit">
                                Buscar
                            </PrimaryButton>
                            {filters.search && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    Limpiar
                                </button>
                            )}
                        </form>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-indigo-500 rounded-md flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H3m2 0h3M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {venues.total}
                                    </div>
                                    <div className="text-sm text-gray-500">Total Recintos</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {venues.data.filter(v => v.is_active).length}
                                    </div>
                                    <div className="text-sm text-gray-500">Activos</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {venues.data.reduce((sum, v) => sum + (v.zones_count || 0), 0)}
                                    </div>
                                    <div className="text-sm text-gray-500">Total Zonas</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <div className="text-2xl font-bold text-gray-900">
                                        {venues.data.reduce((sum, v) => sum + v.capacity, 0).toLocaleString()}
                                    </div>
                                    <div className="text-sm text-gray-500">Capacidad Total</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Venues List */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <VenueList
                            venues={venues.data}
                            onEdit={handleEditVenue}
                            onView={handleViewVenue}
                        />

                        {/* Pagination */}
                        {venues.last_page > 1 && (
                            <div className="mt-6 flex items-center justify-between">
                                <div className="text-sm text-gray-700">
                                    Mostrando {((venues.current_page - 1) * venues.per_page) + 1} a{' '}
                                    {Math.min(venues.current_page * venues.per_page, venues.total)} de{' '}
                                    {venues.total} resultados
                                </div>
                                <div className="flex space-x-2">
                                    {venues.links.map((link, index) => (
                                        <a
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-3 py-2 text-sm rounded-md ${
                                                link.active
                                                    ? 'bg-indigo-500 text-white'
                                                    : link.url
                                                    ? 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Create Modal */}
            <Modal show={showCreateModal} onClose={handleCloseModals} maxWidth="2xl">
                <VenueForm
                    onCancel={handleCloseModals}
                    onClose={handleCloseModals}
                />
            </Modal>

            {/* Edit Modal */}
            <Modal show={showEditModal} onClose={handleCloseModals} maxWidth="2xl">
                {selectedVenue && (
                    <VenueForm
                        venue={selectedVenue}
                        onCancel={handleCloseModals}
                        onClose={handleCloseModals}
                    />
                )}
            </Modal>

            {/* Detail Modal */}
            <Modal show={showDetailModal} onClose={handleCloseModals} maxWidth="2xl">
                {selectedVenue && (
                    <VenueDetail
                        venue={selectedVenue}
                        onEdit={() => {
                            setShowDetailModal(false);
                            setShowEditModal(true);
                        }}
                        onClose={handleCloseModals}
                        onManageZones={handleManageZones}
                    />
                )}
            </Modal>
        </AuthenticatedLayout>
    );
}
