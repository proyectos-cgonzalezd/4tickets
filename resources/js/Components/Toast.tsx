import React, { useEffect, useState } from 'react';

interface ToastProps {
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
    show: boolean;
    onClose: () => void;
    duration?: number;
}

export default function Toast({ message, type, show, onClose, duration = 4000 }: ToastProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (show) {
            setIsVisible(true);
            const timer = setTimeout(() => {
                setIsVisible(false);
                setTimeout(onClose, 300); // Wait for fade out animation
            }, duration);

            return () => clearTimeout(timer);
        }
    }, [show, duration, onClose]);

    if (!show && !isVisible) return null;

    const getToastStyles = () => {
        const baseStyles = "fixed top-4 right-4 z-50 max-w-sm w-full bg-white border-l-4 rounded-lg shadow-lg transform transition-all duration-300 ease-in-out";
        
        if (!isVisible) {
            return `${baseStyles} translate-x-full opacity-0`;
        }

        const typeStyles = {
            success: "border-green-500",
            error: "border-red-500", 
            info: "border-blue-500",
            warning: "border-yellow-500"
        };

        return `${baseStyles} translate-x-0 opacity-100 ${typeStyles[type]}`;
    };

    const getIconStyles = () => {
        const iconStyles = {
            success: "text-green-500 fas fa-check-circle",
            error: "text-red-500 fas fa-exclamation-circle",
            info: "text-blue-500 fas fa-info-circle", 
            warning: "text-yellow-500 fas fa-exclamation-triangle"
        };
        return iconStyles[type];
    };

    return (
        <div className={getToastStyles()}>
            <div className="flex items-center p-4">
                <div className="flex-shrink-0">
                    <i className={`${getIconStyles()} text-xl`}></i>
                </div>
                <div className="ml-3 flex-1">
                    <p className="text-sm font-medium text-gray-900">
                        {message}
                    </p>
                </div>
                <div className="ml-4 flex-shrink-0">
                    <button
                        onClick={() => {
                            setIsVisible(false);
                            setTimeout(onClose, 300);
                        }}
                        className="inline-flex text-gray-400 hover:text-gray-600 focus:outline-none"
                    >
                        <i className="fas fa-times text-sm"></i>
                    </button>
                </div>
            </div>
        </div>
    );
}
