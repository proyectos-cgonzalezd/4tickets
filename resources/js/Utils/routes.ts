// Definición de tipo para las rutas
type RouteDefinition = {
  title: string;
  name: string;
  path: string;
};

// Mapa de rutas con sus respectivos títulos
type AppRoutes = {
  [key: string]: RouteDefinition;
};

export const appRoutes: AppRoutes = {
  dashboard: {
    title: 'Dashboard',
    name: 'dashboard',
    path: '/dashboard'
  },
  events: {
    title: 'Eventos',
    name: 'events',
    path: '/events'
  },
  venues: {
    title: 'Recintos',
    name: 'venues',
    path: '/venues'
  },
  invitations: {
    title: 'Invitaciones',
    name: 'invitations',
    path: '/invitations'
  },
  qrCodes: {
    title: 'Códigos QR',
    name: 'qr-codes',
    path: '/qr-codes'
  },
  users: {
    title: 'Usuarios',
    name: 'users',
    path: '/users'
  },

  Tenant: {
    title: 'Tenant',
    name: 'tenant',
    path: '/tenants'
  },

  settings: {
    title: 'Configuración',
    name: 'settings',
    path: '/settings'
  }
} as const;

// Tipo para las claves de las rutas
export type RouteKey = keyof typeof appRoutes;

// Función para obtener rutas como un objeto simple { [key: string]: string }
export const getRoutesAsObject = (): Record<string, string> => {
  const result: Record<string, string> = {};
  
  Object.values(appRoutes).forEach(({ title, path }) => {
    result[title] = path;
  });
  
  return result;
};

// Uso en tus componentes:
// const routes = getRoutesAsObject();
// routes['Dashboard'] // '/dashboard'
