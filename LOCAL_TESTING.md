# 🧪 Guía de Pruebas Locales - TicketsForce

## 📋 Configuración Inicial

### 1. Requisitos Previos
- PHP 8.4+ (XAMPP configurado)
- Composer instalado
- Node.js 20.19.0+
- MySQL/MariaDB corriendo

### 2. Configuración de Base de Datos
```bash
# Crear base de datos
CREATE DATABASE ticketsforce_local;
```

### 3. Configuración del Entorno
```bash
# Copiar archivo de configuración
copy .env.example .env

# Editar .env con estos valores:
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ticketsforce_local
DB_USERNAME=root
DB_PASSWORD=

# Generar clave de aplicación
php artisan key:generate

# Ejecutar migraciones y seeders
php artisan migrate --seed
```

## 🚀 Iniciar el Sistema

### Backend (Laravel)
```bash
# Desde el directorio 4tickets
php artisan serve --port=8000
```

### Frontend (React - si está configurado)
```bash
npm run dev
```

## 👥 Usuarios de Prueba

### Super Administrador
- **Email**: admin@ticketsforce.com
- **Contraseña**: admin123
- **Permisos**: Gestión completa del sistema, todos los usuarios y eventos

### Productores de Eventos (Clientes)

#### Cliente 1: María García
- **Email**: productor1@eventos.com
- **Contraseña**: cliente123
- **Empresa**: Eventos García S.L.
- **Evento**: Concierto de Música Clásica
- **Acceso**: Solo a sus propios eventos e invitaciones

#### Cliente 2: Carlos Rodríguez
- **Email**: productor2@conciertos.com
- **Contraseña**: cliente123
- **Empresa**: Conciertos Premium
- **Evento**: Festival de Rock
- **Acceso**: Solo a sus propios eventos e invitaciones

## 🎟️ Datos de Prueba

### Eventos Creados
1. **Concierto de Música Clásica** (Cliente 1)
   - Fecha: +2 semanas desde hoy
   - Ubicación: Teatro Principal, Madrid
   - Capacidad: 200 personas
   - Zonas: VIP, General, Palco

2. **Festival de Rock** (Cliente 2)
   - Fecha: +3 semanas desde hoy
   - Ubicación: Estadio Municipal, Barcelona
   - Capacidad: 5000 personas
   - Zonas: Pista, Grada, VIP

### Invitaciones de Prueba
- **QR-CLASICA001**: Juan Pérez (Concierto Clásica)
- **QR-ROCK001**: Ana López (Festival Rock)

## 🔗 Endpoints API Principales

### Autenticación
```
POST /api/login
```

### Gestión de Usuarios (Solo Super Admin)
```
GET    /api/users
POST   /api/users
GET    /api/users/{id}
PUT    /api/users/{id}
DELETE /api/users/{id}
```

### Gestión de Eventos (Clientes y Super Admin)
```
GET    /api/events
POST   /api/events
GET    /api/events/{id}
PUT    /api/events/{id}
DELETE /api/events/{id}
POST   /api/events/{id}/publish
```

### Gestión de Invitaciones
```
GET    /api/events/{event}/invitations
POST   /api/events/{event}/invitations
GET    /api/events/{event}/invitations/{invitation}
```

### Confirmación Pública de Invitaciones
```
POST   /api/invitations/{qrCode}/confirm
```

### Descarga de Tickets
```
GET    /api/tickets/{ticketCode}/download
```

### Validación de Tickets
```
POST   /api/tickets/validate
POST   /api/tickets/bulk-validate
```

## 🧪 Casos de Prueba

### 1. Prueba Multi-Tenant
1. Inicia sesión como `productor1@eventos.com`
2. Verifica que solo veas el "Concierto de Música Clásica"
3. Inicia sesión como `productor2@conciertos.com`
4. Verifica que solo veas el "Festival de Rock"
5. Inicia sesión como Super Admin y verifica que veas todos los eventos

### 2. Prueba de Invitaciones
1. Como cliente, crea una nueva invitación
2. Confirma la invitación usando el endpoint público
3. Descarga el PDF del ticket generado

### 3. Prueba de Validación QR
1. Usa el endpoint de validación con códigos QR de prueba
2. Verifica que `QR-CLASICA001` y `QR-ROCK001` sean válidos

### 4. Prueba de Roles y Permisos
1. Intenta acceder a endpoints de Super Admin con cuenta de cliente
2. Verifica que se devuelva error 403 (No autorizado)

## 🐛 Debugging

### Logs de Laravel
```bash
tail -f storage/logs/laravel.log
```

### Verificar Base de Datos
```sql
-- Verificar usuarios creados
SELECT id, name, email, role, company_name FROM users;

-- Verificar eventos por cliente
SELECT e.name, e.client_id, u.name as client_name 
FROM events e 
JOIN users u ON e.client_id = u.id;

-- Verificar invitaciones
SELECT i.qr_code, i.status, g.name, e.name as event_name
FROM invitations i
JOIN guests g ON i.id = g.invitation_id
JOIN events e ON i.event_id = e.id;
```

## 📝 Notas Importantes

- **Sistema Multi-Tenant**: Cada cliente solo puede ver y gestionar sus propios eventos
- **Roles Implementados**: Super Admin, Cliente, Invitado Paraguas, Invitado
- **Seguridad**: Middleware de roles implementado en todas las rutas protegidas
- **QR Codes**: Únicos por invitación, usados para validación y descarga de tickets
- **PDF Generation**: Tickets se generan automáticamente al confirmar invitación

## 🔧 Comandos Útiles

```bash
# Limpiar caché
php artisan cache:clear
php artisan config:clear
php artisan route:clear

# Recrear base de datos
php artisan migrate:fresh --seed

# Ver rutas disponibles
php artisan route:list

# Generar nuevo seeder
php artisan make:seeder NombreSeeder
```
