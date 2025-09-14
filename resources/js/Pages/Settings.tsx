import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { PageProps, UrlData } from '@/types'; 
import AuthenticatedHeader from '@/Components/AuthenticatedHeader';

export default function Events({ auth, url }: PageProps) {
    return (
        <AuthenticatedLayout
            header={<AuthenticatedHeader path={url.path} />}
        >
            <Head title="Settings" />

            {/* <p className='mx-auto text-center text-slate-200'>{url.path}</p> */}

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg dark:bg-gray-800">
                        <div className="p-6 text-gray-900 dark:text-gray-100">
                            Has iniciado sesión. Bienvenid@, {auth.user.name}! 
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
