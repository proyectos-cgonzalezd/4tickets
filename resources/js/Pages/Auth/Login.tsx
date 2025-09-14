import InputError from '@/Components/InputError';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function Login({
    status,
}: {
    status?: string;
    canResetPassword?: boolean;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <Head title="TicketsForce - Iniciar Sesión" />
            
            <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">TicketsForce</h1>
                    <p className="text-gray-600">Sistema de Gestión de Eventos</p>
                </div>

                {status && (
                    <div className="mb-4 text-sm font-medium text-green-600 bg-green-100 border border-green-400 px-4 py-3 rounded">
                        {status}
                    </div>
                )}

                {(errors.email || errors.password) && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        Credenciales incorrectas. Por favor, verifica tu email y contraseña.
                    </div>
                )}

                <form onSubmit={submit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            autoComplete="username"
                            autoFocus
                        />
                        <InputError message={errors.email} className="mt-2" />
                    </div>
                    
                    <div className="mb-6">
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Contraseña
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            autoComplete="current-password"
                        />
                        <InputError message={errors.password} className="mt-2" />
                    </div>
                    
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {processing ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                    </button>
                </form>
                
                <div className="mt-6 text-sm text-gray-600">
                    <p className="font-semibold">Usuarios de prueba:</p>
                    <ul className="mt-2 space-y-1">
                        <li><strong>Super Admin:</strong> admin@ticketsforce.com</li>
                        <li><strong>Productor 1:</strong> productor1@eventos.com</li>
                        <li><strong>Productor 2:</strong> productor2@conciertos.com</li>
                        <li><strong>Contraseña:</strong> admin123 / cliente123</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
