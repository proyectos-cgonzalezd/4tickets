import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { User } from '@/types';
import { appRoutes } from '@/Utils/routes';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const user = usePage().props.auth.user as User;

    const filteredRoutes = Object.values(appRoutes).filter(({ name }) => {
        if (user.role === 'super_admin') {
            return true;
        } else if (user.role === 'client') {
            return ['dashboard', 'events', 'venues', 'invitations', 'qr-codes'].includes(name);
        }
        return false;
    });

    return (
        <>
            {/* Overlay para móvil */}
            {isOpen && (
                <div 
                    className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div className={`
                fixed top-16 bottom-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                lg:relative lg:top-0 lg:translate-x-0 lg:flex lg:flex-col lg:h-screen lg:pt-0
            `}>
                {/* Close button for mobile */}
                <div className="lg:hidden flex justify-end p-4">
                    <button
                        onClick={onClose}
                        className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Navigation Links */}
                <nav className="px-3">
                    <div className="space-y-1">
                        {filteredRoutes.map(({ title, path, name }) => {
                            const isActive = route().current(name as string);
                            // Menú especial para Tenant
                            if (title === 'Tenant') {
                                return (
                                    <Link
                                        key={name}
                                        href={path}
                                        onClick={() => window.innerWidth < 1024 && onClose()}
                                        className={`
                                            group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200
                                            ${isActive 
                                                ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-400' 
                                                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white'
                                            }
                                        `}
                                    >
                                        <div className="mr-3 flex-shrink-0">
                                            {/* Icono especial para Tenant */}
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 01-8 0m8 0a4 4 0 00-8 0m8 0V5a4 4 0 00-8 0v2m8 0v2a4 4 0 01-8 0V7" />
                                            </svg>
                                        </div>
                                        <span className="truncate">{title}</span>
                                        {isActive && (
                                            <div className="ml-auto">
                                                <div className="w-2 h-2 bg-blue-600 rounded-full dark:bg-blue-400"></div>
                                            </div>
                                        )}
                                    </Link>
                                );
                            }
                            // ...menús normales...
                            return (
                                <Link
                                    key={name}
                                    href={path}
                                    onClick={() => window.innerWidth < 1024 && onClose()}
                                    className={`
                                        group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200
                                        ${isActive 
                                            ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-400' 
                                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white'
                                        }
                                    `}
                                >
                                    <div className="mr-3 flex-shrink-0">
                                        {name === 'dashboard' && (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v6H8V5z" />
                                            </svg>
                                        )}
                                        {name === 'events' && (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 4v10m6-10v10m-6 4h6" />
                                            </svg>
                                        )}
                                        {name === 'invitations' && (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                                            </svg>
                                        )}
                                        {name === 'qr-codes' && (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                                            </svg>
                                        )}
                                        {name === 'users' && (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                            </svg>
                                        )}
                                        {!['dashboard', 'events', 'invitations', 'qr-codes', 'users'].includes(name) && (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        )}
                                    </div>
                                    <span className="truncate">{title}</span>
                                    {isActive && (
                                        <div className="ml-auto">
                                            <div className="w-2 h-2 bg-blue-600 rounded-full dark:bg-blue-400"></div>
                                        </div>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                </nav>

                {/* User info en el sidebar (solo móvil) */}
                <div className="lg:hidden absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                <span className="text-white text-sm font-medium">
                                    {user.name.charAt(0).toUpperCase()}
                                </span>
                            </div>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                {user.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {user.email}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
