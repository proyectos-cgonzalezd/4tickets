import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';

interface UserFormProps {
    user?: any;
    onCancel?: () => void;
    tenants?: Array<{ id: number; name: string }>;
}

const ROLES = [
    { value: 'super_admin', label: 'Super Administrador' },
    { value: 'client', label: 'Cliente / Productor de Eventos' },
    { value: 'umbrella_guest', label: 'Invitado Paraguas' },
    { value: 'guest', label: 'Invitado' },
];

export default function UserForm({ user, onCancel, tenants = [] }: UserFormProps) {
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        company_name: user?.company_name || '',
        role: user?.role || 'client',
        is_active: user?.is_active ?? true,
    });
    
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<any>({});
    const [touched, setTouched] = useState<any>({});
    const [showSuccess, setShowSuccess] = useState(false);
    const [validationErrors, setValidationErrors] = useState<any>({});

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validar todos los campos antes de enviar
        validateAllFields();
        
        // Si hay errores de validación, no enviar
        if (Object.keys(validationErrors).length > 0) {
            return;
        }
        
        setProcessing(true);
        setErrors({});

        try {
            if (user) {
                // Actualizar usuario existente
                router.put(`/users/${user.id}`, formData, {
                    onSuccess: () => {
                        setShowSuccess(true);
                        setTimeout(() => {
                            const urlParams = new URLSearchParams(window.location.search);
                            const params: any = {};
                            
                            if (urlParams.get('search')) params.search = urlParams.get('search');
                            if (urlParams.get('role')) params.role = urlParams.get('role');
                            if (urlParams.get('page')) params.page = urlParams.get('page');
                            
                            router.get('/users', params, { preserveState: false });
                            if (onCancel) onCancel();
                        }, 1500);
                    },
                    onError: (errors) => {
                        setErrors(errors);
                        setProcessing(false);
                    }
                });
            } else {
                // Crear nuevo usuario
                router.post('/users', formData, {
                    onSuccess: () => {
                        setShowSuccess(true);
                        setTimeout(() => {
                            const urlParams = new URLSearchParams(window.location.search);
                            const params: any = {};
                            
                            if (urlParams.get('search')) params.search = urlParams.get('search');
                            if (urlParams.get('role')) params.role = urlParams.get('role');
                            if (urlParams.get('page')) params.page = urlParams.get('page');
                            
                            router.get('/users', params, { preserveState: false });
                            if (onCancel) onCancel();
                        }, 1500);
                    },
                    onError: (errors) => {
                        setErrors(errors);
                        setProcessing(false);
                    }
                });
            }
        } catch (error) {
            console.error('Error:', error);
            setErrors({ general: 'Error al procesar la solicitud' });
            setProcessing(false);
        }
    };

    const handleInputChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        
        // Marcar campo como tocado
        setTouched((prev: any) => ({ ...prev, [field]: true }));
        
        // Validación en tiempo real
        validateField(field, value);
    };

    const validateField = (field: string, value: any) => {
        const newErrors = { ...validationErrors };
        
        switch (field) {
            case 'name':
                if (!value || value.trim().length < 2) {
                    newErrors.name = 'El nombre debe tener al menos 2 caracteres';
                } else {
                    delete newErrors.name;
                }
                break;
            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!value) {
                    newErrors.email = 'El email es obligatorio';
                } else if (!emailRegex.test(value)) {
                    newErrors.email = 'Formato de email inválido';
                } else {
                    delete newErrors.email;
                }
                break;
            case 'role':
                if (!value) {
                    newErrors.role = 'Debe seleccionar un rol';
                } else {
                    delete newErrors.role;
                }
                break;
        }
        
        setValidationErrors(newErrors);
    };

    const validateAllFields = () => {
        validateField('name', formData.name);
        validateField('email', formData.email);
        validateField('role', formData.role);
        
        setTouched({
            name: true,
            email: true,
            role: true
        });
    };

    return (
        <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg p-4 sm:p-6 relative">
                    {/* Mensaje de éxito */}
                    {showSuccess && (
                        <div className="absolute top-4 right-4 z-10 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg shadow-lg animate-pulse">
                            <div className="flex items-center">
                                <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                <span className="font-medium">
                                    {user ? '¡Usuario actualizado exitosamente!' : '¡Usuario creado exitosamente!'}
                                </span>
                            </div>
                        </div>
                    )}
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
                        {user ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
                    </h2>

                    {/* Información básica */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                        <div className="lg:col-span-1">
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Nombre Completo <span className="text-red-500 text-lg">*</span>
                            </label>
                            <div className="relative mt-1">
                                <input
                                    id="name"
                                    type="text"
                                    className={`block w-full rounded-md shadow-sm transition-colors duration-200 ${
                                        touched.name && validationErrors.name
                                            ? 'border-red-300 dark:border-red-700 focus:border-red-500 focus:ring-red-500'
                                            : touched.name && !validationErrors.name
                                            ? 'border-green-300 dark:border-green-700 focus:border-green-500 focus:ring-green-500'
                                            : 'border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-indigo-500'
                                    } dark:bg-gray-900 dark:text-gray-300`}
                                    value={formData.name}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                    onBlur={() => setTouched((prev: any) => ({ ...prev, name: true }))}
                                    required
                                    placeholder="Nombre completo del usuario"
                                />
                                {touched.name && !validationErrors.name && formData.name && (
                                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                        <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                )}
                            </div>
                            {touched.name && validationErrors.name && (
                                <div className="mt-1 text-sm text-red-600 flex items-center">
                                    <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                    {validationErrors.name}
                                </div>
                            )}
                            {errors.name && <div className="mt-1 text-sm text-red-600">{errors.name[0]}</div>}
                        </div>

                        <div className="lg:col-span-1">
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Email <span className="text-red-500 text-lg">*</span>
                            </label>
                            <div className="relative mt-1">
                                <input
                                    id="email"
                                    type="email"
                                    className={`block w-full rounded-md shadow-sm transition-colors duration-200 ${
                                        touched.email && validationErrors.email
                                            ? 'border-red-300 dark:border-red-700 focus:border-red-500 focus:ring-red-500'
                                            : touched.email && !validationErrors.email
                                            ? 'border-green-300 dark:border-green-700 focus:border-green-500 focus:ring-green-500'
                                            : 'border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-indigo-500'
                                    } dark:bg-gray-900 dark:text-gray-300`}
                                    value={formData.email}
                                    onChange={(e) => handleInputChange('email', e.target.value)}
                                    onBlur={() => setTouched((prev: any) => ({ ...prev, email: true }))}
                                    required
                                    placeholder="email@ejemplo.com"
                                    autoComplete="email"
                                />
                                {touched.email && !validationErrors.email && formData.email && (
                                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                        <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                )}
                            </div>
                            {touched.email && validationErrors.email && (
                                <div className="mt-1 text-sm text-red-600 flex items-center">
                                    <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                    {validationErrors.email}
                                </div>
                            )}
                            {errors.email && <div className="mt-1 text-sm text-red-600">{errors.email[0]}</div>}
                            {!user && (
                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Se enviará una contraseña temporal a este email
                                </p>
                            )}
                        </div>

                        <div className="lg:col-span-1">
                            <label htmlFor="company_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Seleccione Tenant <span className="text-gray-400 text-sm"></span>
                            </label>
                            <select
                                id="company_name"
                                className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm transition-colors duration-200"
                                value={formData.company_name}
                                onChange={(e) => handleInputChange('company_name', e.target.value)}
                                autoComplete="organization"
                            >
                                <option value="">Seleccione una empresa...</option>
                                {tenants.map((tenant) => (
                                    <option key={tenant.id} value={tenant.name}>{tenant.name}</option>
                                ))}
                            </select>
                            {errors.company_name && <div className="mt-1 text-sm text-red-600">{errors.company_name[0]}</div>}
                            
                        </div>

                        <div className="lg:col-span-1">
                            <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Rol del Usuario <span className="text-red-500 text-lg">*</span>
                            </label>
                            <select
                                id="role"
                                className={`mt-1 block w-full rounded-md shadow-sm transition-colors duration-200 ${
                                    touched.role && validationErrors.role
                                        ? 'border-red-300 dark:border-red-700 focus:border-red-500 focus:ring-red-500'
                                        : touched.role && !validationErrors.role
                                        ? 'border-green-300 dark:border-green-700 focus:border-green-500 focus:ring-green-500'
                                        : 'border-gray-300 dark:border-gray-700 focus:border-indigo-500 focus:ring-indigo-500'
                                } dark:bg-gray-900 dark:text-gray-300`}
                                value={formData.role}
                                onChange={(e) => handleInputChange('role', e.target.value)}
                                onBlur={() => setTouched((prev: any) => ({ ...prev, role: true }))}
                                required
                            >
                                {ROLES.map((role) => (
                                    <option key={role.value} value={role.value}>
                                        {role.label}
                                    </option>
                                ))}
                            </select>
                            {touched.role && validationErrors.role && (
                                <div className="mt-1 text-sm text-red-600 flex items-center">
                                    <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                    {validationErrors.role}
                                </div>
                            )}
                            {errors.role && <div className="mt-1 text-sm text-red-600">{errors.role[0]}</div>}
                        </div>

                        <div className="lg:col-span-2">
                            <div className="flex items-center">
                                <input
                                    id="is_active"
                                    type="checkbox"
                                    className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                                    checked={formData.is_active}
                                    onChange={(e) => handleInputChange('is_active', e.target.checked)}
                                />
                                <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                                    Usuario Activo
                                </label>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 ml-6 mt-1">
                                Los usuarios inactivos no pueden iniciar sesión en el sistema
                            </p>
                        </div>
                    </div>

                    {/* Información sobre roles - Colapsible en móvil */}
                    <div className="mt-4 lg:mt-6">
                        <details className="group">
                            <summary className="cursor-pointer p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                                    📋 Descripción de Roles (click para ver)
                                </span>
                            </summary>
                            <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <ul className="text-xs sm:text-sm text-blue-800 dark:text-blue-200 space-y-1">
                                    <li><strong>Super Administrador:</strong> Acceso completo al sistema, gestión de todos los usuarios y eventos</li>
                                    <li><strong>Cliente:</strong> Puede crear y gestionar sus propios eventos e invitaciones</li>
                                    <li><strong>Invitado Paraguas:</strong> Puede confirmar invitaciones en nombre de un grupo</li>
                                    <li><strong>Invitado:</strong> Acceso limitado para confirmar su propia invitación</li>
                                </ul>
                            </div>
                        </details>
                    </div>

                    {!user && (
                        <div className="mt-4">
                            <details className="group">
                                <summary className="cursor-pointer p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                                    <span className="text-sm font-medium text-yellow-900 dark:text-yellow-100">
                                        ℹ️ ¿Qué sucede después de crear el usuario? (click para ver)
                                    </span>
                                </summary>
                                <div className="mt-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                                    <ul className="text-xs sm:text-sm text-yellow-800 dark:text-yellow-200 space-y-1">
                                        <li>• Se generará una contraseña temporal automáticamente</li>
                                        <li>• Se enviará un email con las credenciales de acceso</li>
                                        <li>• El usuario podrá cambiar su contraseña en el primer inicio de sesión</li>
                                        <li>• El acceso estará limitado según el rol asignado</li>
                                    </ul>
                                </div>
                            </details>
                        </div>
                    )}

                </div>
                
                {/* Botones de acción - Siempre visibles */}
                <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg p-4 sm:p-6 sticky bottom-4">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end space-y-3 sm:space-y-0 sm:space-x-3">
                        {onCancel && (
                            <button
                                type="button"
                                onClick={onCancel}
                                className="inline-flex items-center justify-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-500 rounded-md font-semibold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-widest shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-25 transition ease-in-out duration-150"
                            >
                                Cancelar
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={processing || Object.keys(validationErrors).length > 0}
                            className={`inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md font-semibold text-xs uppercase tracking-widest transition ease-in-out duration-150 ${
                                processing || Object.keys(validationErrors).length > 0
                                    ? 'bg-gray-400 text-gray-700 cursor-not-allowed opacity-50'
                                    : 'bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 hover:bg-gray-700 dark:hover:bg-white focus:bg-gray-700 dark:focus:bg-white active:bg-gray-900 dark:active:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800'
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
                                user ? 'Actualizar Usuario' : 'Crear Usuario'
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
