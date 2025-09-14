import React, { useState, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import { PageProps } from '@/types';

// Componente SelectInput inline
const SelectInput = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
    ({ className = '', children, ...props }, ref) => {
        return (
            <select
                {...props}
                className={
                    'border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm ' +
                    className
                }
                ref={ref}
            >
                {children}
            </select>
        );
    }
);

interface QrCode {
    id: number;
    code: string;
    group_name: string;
    type: number;
    zone?: string;
    status: string;
    event_id?: number;
    invitation_id?: number;
    guest_id?: number;
    image_path?: string;
    download_count: number;
    used_at?: string;
    last_download_at?: string;
    created_at: string;
    updated_at: string;
    event?: {
        id: number;
        name: string;
    };
    invitation?: {
        id: number;
        email: string;
    };
    guest?: {
        id: number;
        name: string;
    };
}

interface Event {
    id: number;
    name: string;
}

interface QrCodesPageProps extends PageProps {
    qrCodes: {
        data: QrCode[];
        links: any;
        meta: any;
    };
    events: Event[];
    filters: {
        search?: string;
        status?: string;
        type?: string;
        event_id?: string;
    };
}

const QR_TYPES = {
    0: 'Genérico',
    1: 'Acceso Total',
    2: 'Gala + Foyer',
    3: 'Solo Gala'
};

const QR_STATUSES = {
    available: 'Disponible',
    assigned: 'Asignado',
    used: 'Usado'
};

export default function QrCodes({ auth, qrCodes, events, filters }: QrCodesPageProps) {
    const [showGenerateModal, setShowGenerateModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedQrCode, setSelectedQrCode] = useState<QrCode | null>(null);

    const { data: generateData, setData: setGenerateData, post: postGenerate, processing: generatingProcessing, errors: generateErrors, reset: resetGenerate } = useForm({
        event_id: '',
        group_name: '',
        quantity: 1,
        type: 0,
        zone: ''
    });

    const { data: importData, setData: setImportData, post: postImport, processing: importProcessing, errors: importErrors, reset: resetImport } = useForm({
        event_id: '',
        csv_file: null as File | null
    });

    const { data: assignData, setData: setAssignData, post: postAssign, processing: assignProcessing, errors: assignErrors, reset: resetAssign } = useForm({
        invitation_id: '',
        guest_id: ''
    });

    const { data: filterData, setData: setFilterData, get } = useForm({
        search: filters.search || '',
        status: filters.status || '',
        type: filters.type || '',
        event_id: filters.event_id || ''
    });

    const handleGenerate = (e: React.FormEvent) => {
        e.preventDefault();
        postGenerate(route('qr-codes.generate'), {
            onSuccess: () => {
                setShowGenerateModal(false);
                resetGenerate();
            }
        });
    };

    const handleImport = (e: React.FormEvent) => {
        e.preventDefault();
        postImport(route('qr-codes.import'), {
            onSuccess: () => {
                setShowImportModal(false);
                resetImport();
            }
        });
    };

    const handleAssign = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedQrCode) {
            postAssign(route('qr-codes.assign', selectedQrCode.id), {
                onSuccess: () => {
                    setShowAssignModal(false);
                    setSelectedQrCode(null);
                    resetAssign();
                }
            });
        }
    };

    const handleFilter = () => {
        get(route('qr-codes.index'), {
            preserveState: true,
            replace: true
        });
    };

    const handleRelease = (qrCode: QrCode) => {
        if (confirm('¿Estás seguro de que quieres liberar este código QR?')) {
            router.post(route('qr-codes.release', qrCode.id));
        }
    };

    const handleMarkAsUsed = (qrCode: QrCode) => {
        if (confirm('¿Estás seguro de que quieres marcar este código QR como usado?')) {
            router.post(route('qr-codes.mark-used', qrCode.id));
        }
    };

    const handleDelete = (qrCode: QrCode) => {
        if (confirm('¿Estás seguro de que quieres eliminar este código QR? Esta acción no se puede deshacer.')) {
            router.delete(route('qr-codes.destroy', qrCode.id));
        }
    };

    const handleDownload = (qrCode: QrCode) => {
        window.open(route('qr-codes.download', qrCode.id), '_blank');
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">Códigos QR</h2>}
        >
            <Head title="Códigos QR" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900 dark:text-gray-100">
                            {/* Filtros y acciones */}
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 space-y-4 md:space-y-0">
                                <div className="flex flex-wrap gap-4">
                                    <TextInput
                                        placeholder="Buscar por código..."
                                        value={filterData.search}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilterData('search', e.target.value)}
                                        className="w-48"
                                    />
                                    <SelectInput
                                        value={filterData.status}
                                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterData('status', e.target.value)}
                                        className="w-40"
                                    >
                                        <option value="">Todos los estados</option>
                                        {Object.entries(QR_STATUSES).map(([value, label]) => (
                                            <option key={value} value={value}>{label}</option>
                                        ))}
                                    </SelectInput>
                                    <SelectInput
                                        value={filterData.type}
                                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterData('type', e.target.value)}
                                        className="w-40"
                                    >
                                        <option value="">Todos los tipos</option>
                                        {Object.entries(QR_TYPES).map(([value, label]) => (
                                            <option key={value} value={value}>{label}</option>
                                        ))}
                                    </SelectInput>
                                    <SelectInput
                                        value={filterData.event_id}
                                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFilterData('event_id', e.target.value)}
                                        className="w-48"
                                    >
                                        <option value="">Todos los eventos</option>
                                        {events.map((event) => (
                                            <option key={event.id} value={event.id}>{event.name}</option>
                                        ))}
                                    </SelectInput>
                                    <SecondaryButton onClick={handleFilter}>
                                        Filtrar
                                    </SecondaryButton>
                                </div>
                                <div className="flex gap-2">
                                    <PrimaryButton onClick={() => setShowGenerateModal(true)}>
                                        Generar QR
                                    </PrimaryButton>
                                    <SecondaryButton onClick={() => setShowImportModal(true)}>
                                        Importar CSV
                                    </SecondaryButton>
                                </div>
                            </div>

                            {/* Tabla de códigos QR */}
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Código
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Grupo
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Tipo
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Estado
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Evento
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Asignado a
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Descargas
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Acciones
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {qrCodes.data.map((qrCode) => (
                                            <tr key={qrCode.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                                                    {qrCode.code}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                    {qrCode.group_name}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                    {QR_TYPES[qrCode.type as keyof typeof QR_TYPES]}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                        qrCode.status === 'available' ? 'bg-green-100 text-green-800' :
                                                        qrCode.status === 'assigned' ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-red-100 text-red-800'
                                                    }`}>
                                                        {QR_STATUSES[qrCode.status as keyof typeof QR_STATUSES]}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                    {qrCode.event?.name || '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                    {qrCode.guest?.name || qrCode.invitation?.email || '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                    {qrCode.download_count}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                    <button
                                                        onClick={() => handleDownload(qrCode)}
                                                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                                                    >
                                                        Descargar
                                                    </button>
                                                    {qrCode.status === 'available' && (
                                                        <button
                                                            onClick={() => {
                                                                setSelectedQrCode(qrCode);
                                                                setShowAssignModal(true);
                                                            }}
                                                            className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                                                        >
                                                            Asignar
                                                        </button>
                                                    )}
                                                    {qrCode.status === 'assigned' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleRelease(qrCode)}
                                                                className="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-300"
                                                            >
                                                                Liberar
                                                            </button>
                                                            <button
                                                                onClick={() => handleMarkAsUsed(qrCode)}
                                                                className="text-purple-600 hover:text-purple-900 dark:text-purple-400 dark:hover:text-purple-300"
                                                            >
                                                                Marcar Usado
                                                            </button>
                                                        </>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(qrCode)}
                                                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                                    >
                                                        Eliminar
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Paginación */}
                            {qrCodes.links && (
                                <div className="mt-6 flex justify-center">
                                    <div className="flex space-x-1">
                                        {qrCodes.links.map((link: any, index: number) => (
                                            <button
                                                key={index}
                                                onClick={() => link.url && router.get(link.url)}
                                                disabled={!link.url}
                                                className={`px-3 py-2 text-sm rounded ${
                                                    link.active
                                                        ? 'bg-blue-500 text-white'
                                                        : link.url
                                                        ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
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
            </div>

            {/* Modal para generar QR */}
            <Modal show={showGenerateModal} onClose={() => setShowGenerateModal(false)}>
                <form onSubmit={handleGenerate} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">
                        Generar Códigos QR
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <InputLabel htmlFor="event_id" value="Evento" />
                            <SelectInput
                                id="event_id"
                                value={generateData.event_id}
                                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setGenerateData('event_id', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            >
                                <option value="">Seleccionar evento</option>
                                {events.map((event) => (
                                    <option key={event.id} value={event.id}>{event.name}</option>
                                ))}
                            </SelectInput>
                            <InputError message={generateErrors.event_id} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="group_name" value="Nombre del grupo" />
                            <TextInput
                                id="group_name"
                                value={generateData.group_name}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGenerateData('group_name', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={generateErrors.group_name} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="quantity" value="Cantidad" />
                            <TextInput
                                id="quantity"
                                type="number"
                                min="1"
                                max="1000"
                                value={generateData.quantity}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGenerateData('quantity', parseInt(e.target.value))}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={generateErrors.quantity} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="type" value="Tipo de acceso" />
                            <SelectInput
                                id="type"
                                value={generateData.type}
                                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setGenerateData('type', parseInt(e.target.value))}
                                className="mt-1 block w-full"
                            >
                                {Object.entries(QR_TYPES).map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </SelectInput>
                            <InputError message={generateErrors.type} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="zone" value="Zona (opcional)" />
                            <TextInput
                                id="zone"
                                value={generateData.zone}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGenerateData('zone', e.target.value)}
                                className="mt-1 block w-full"
                            />
                            <InputError message={generateErrors.zone} className="mt-2" />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end space-x-3">
                        <SecondaryButton onClick={() => setShowGenerateModal(false)}>
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton disabled={generatingProcessing}>
                            {generatingProcessing ? 'Generando...' : 'Generar'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal para importar CSV */}
            <Modal show={showImportModal} onClose={() => setShowImportModal(false)}>
                <form onSubmit={handleImport} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">
                        Importar Códigos QR desde CSV
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <InputLabel htmlFor="import_event_id" value="Evento" />
                            <SelectInput
                                id="import_event_id"
                                value={importData.event_id}
                                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setImportData('event_id', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            >
                                <option value="">Seleccionar evento</option>
                                {events.map((event) => (
                                    <option key={event.id} value={event.id}>{event.name}</option>
                                ))}
                            </SelectInput>
                            <InputError message={importErrors.event_id} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="csv_file" value="Archivo CSV" />
                            <input
                                id="csv_file"
                                type="file"
                                accept=".csv"
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setImportData('csv_file', e.target.files?.[0] || null)}
                                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                required
                            />
                            <InputError message={importErrors.csv_file} className="mt-2" />
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                El CSV debe contener las columnas: qr_code, invitation_id, guest_name, seat_info, access_type
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end space-x-3">
                        <SecondaryButton onClick={() => setShowImportModal(false)}>
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton disabled={importProcessing}>
                            {importProcessing ? 'Importando...' : 'Importar'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal para asignar QR */}
            <Modal show={showAssignModal} onClose={() => setShowAssignModal(false)}>
                <form onSubmit={handleAssign} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-6">
                        Asignar Código QR: {selectedQrCode?.code}
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <InputLabel htmlFor="invitation_id" value="ID de Invitación (opcional)" />
                            <TextInput
                                id="invitation_id"
                                type="number"
                                value={assignData.invitation_id}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAssignData('invitation_id', e.target.value)}
                                className="mt-1 block w-full"
                            />
                            <InputError message={assignErrors.invitation_id} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="guest_id" value="ID de Invitado (opcional)" />
                            <TextInput
                                id="guest_id"
                                type="number"
                                value={assignData.guest_id}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAssignData('guest_id', e.target.value)}
                                className="mt-1 block w-full"
                            />
                            <InputError message={assignErrors.guest_id} className="mt-2" />
                        </div>

                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Puedes asignar el código QR a una invitación, un invitado, o ambos.
                        </p>
                    </div>

                    <div className="mt-6 flex justify-end space-x-3">
                        <SecondaryButton onClick={() => setShowAssignModal(false)}>
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton disabled={assignProcessing}>
                            {assignProcessing ? 'Asignando...' : 'Asignar'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
