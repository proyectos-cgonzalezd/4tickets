
import React, { useState } from 'react';

interface TenantFormProps {
    tenant?: any;
    onCancel?: () => void;
}

export default function TenantForm({ tenant, onCancel }: TenantFormProps) {
    const [formData, setFormData] = useState({
        name: tenant?.name || '',
        logo: tenant?.logo || '',
        color: tenant?.color || '#409CFC',
    });
    const [processing, setProcessing] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleInputChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        setShowSuccess(true);
        setTimeout(() => {
            setShowSuccess(false);
            setProcessing(false);
            if (onCancel) onCancel();
        }, 1500);
    };

    return (
        <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg p-4 sm:p-6 relative">
                    {showSuccess && (
                        <div className="absolute top-4 right-4 z-10 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg shadow-lg animate-pulse">
                            <div className="flex items-center">
                                <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                <span className="font-medium">
                                    {tenant ? '¡Tenant actualizado exitosamente!' : '¡Tenant creado exitosamente!'}
                                </span>
                            </div>
                        </div>
                    )}
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                        {tenant ? 'Editar Tenant' : 'Crear Nuevo Tenant'}
                    </h2>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                        <div className="lg:col-span-1 flex flex-col justify-end">
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Nombre <span className="text-red-500 text-lg">*</span>
                            </label>
                            <input
                                id="name"
                                type="text"
                                className="block w-full rounded-md shadow-sm border-gray-300 dark:border-gray-700 focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-900 dark:text-gray-300"
                                value={formData.name}
                                onChange={(e) => handleInputChange('name', e.target.value)}
                                required
                                placeholder="Nombre del tenant"
                            />
                        </div>
                        <div className="lg:col-span-1 flex flex-col justify-end">
                            <label htmlFor="logo" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Logo
                            </label>
                            <input
                                id="logo"
                                type="text"
                                className="block w-full rounded-md shadow-sm border-gray-300 dark:border-gray-700 focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-900 dark:text-gray-300"
                                value={formData.logo}
                                onChange={(e) => handleInputChange('logo', e.target.value)}
                                placeholder="URL del logo"
                            />
                        </div>
                        <div className="lg:col-span-2">
                            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 flex flex-col sm:flex-row items-center gap-4 mt-2 border border-gray-200 dark:border-gray-700 shadow-sm">
                                <div className="flex flex-col items-center">
                                    <span className="text-xs text-gray-500 dark:text-gray-400 mb-1">Selecciona color</span>
                                    <input
                                        id="color"
                                        type="color"
                                        className="w-12 h-12 rounded-full border-2 border-gray-300 dark:border-gray-700 shadow focus:outline-none cursor-pointer"
                                        value={formData.color}
                                        onChange={e => handleInputChange('color', e.target.value)}
                                    />
                                </div>
                                <div className="flex flex-col items-center">
                                    <span className="text-xs text-gray-500 dark:text-gray-400 mb-1">Código Hex</span>
                                    <input
                                        type="text"
                                        className="block w-28 rounded-md border-gray-300 dark:border-gray-700 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-900 dark:text-gray-300 text-center"
                                        value={formData.color}
                                        onChange={e => handleInputChange('color', e.target.value)}
                                        placeholder="#FFFFFF"
                                    />
                                </div>
                                <div className="flex flex-col items-center">
                                    <span className="text-xs text-gray-500 dark:text-gray-400 mb-1">Previsualización</span>
                                    <div
                                        className="w-12 h-12 rounded-full border-2 border-gray-300 dark:border-gray-700 shadow-md"
                                        style={{ backgroundColor: formData.color }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Botones de acción - Siempre visibles */}
                    <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg p-4 sm:p-6 sticky bottom-4 mt-6">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end space-y-3 sm:space-y-0 sm:space-x-3">
                            {onCancel && (
                                <button
                                    type="button"
                                    onClick={onCancel}
                                    className="inline-flex items-center justify-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-500 rounded-md font-semibold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-widest shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-25 transition ease-in-out duration-150"
                                >
                                    Cancelar
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={processing}
                                className={`inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md font-semibold text-xs uppercase tracking-widest transition ease-in-out duration-150 ${
                                    processing
                                        ? 'bg-gray-400 text-gray-700 cursor-not-allowed opacity-50'
                                        : 'bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 hover:bg-gray-700 dark:hover:bg-white focus:bg-gray-700 dark:focus:bg-white active:bg-gray-900 dark:active:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
                                }`}
                            >
                                {processing ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Guardando...
                                    </>
                                ) : (
                                    tenant ? 'Actualizar Tenant' : 'Crear Tenant'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}
