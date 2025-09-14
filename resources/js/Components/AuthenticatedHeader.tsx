import { UrlData } from "@/types";
import { Link } from "@inertiajs/react";
import React from "react";

export default function AuthenticatedHeader({ path }: UrlData) {
    const isActive = (route: string) => path?.startsWith(route);

    const baseClasses =
        "text-xl font-semibold leading-tight transition-colors duration-200";
    const activeClass = "text-blue-600 dark:text-blue-400";
    const inactiveClass = "text-gray-800 dark:text-gray-200 hover:text-blue-500";

    return (
        <div className="flex gap-6 items-center">
            <Link
                href="/dashboard"
                className={`${baseClasses} ${
                    isActive("/") && path === "/" ? activeClass : inactiveClass
                }`}
            >
                Dashboard
            </Link>
        </div>
    );
}
