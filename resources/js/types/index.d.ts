export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    role: 'super_admin' | 'client' | 'umbrella_guest' | 'guest';
    company_name?: string;
    is_active?: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface UrlData {
    path?: string;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    },
    url: UrlData;
    stats: {
        tickets: number;
        events: number;
        guests: number;
        invitations: number;
        users: number;
    };
};
