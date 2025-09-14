-- TicketsForce Database Setup
-- Crear todas las tablas necesarias para el sistema multi-tenant

USE 4tickets;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    email_verified_at TIMESTAMP NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'client', 'umbrella_guest', 'guest') NOT NULL DEFAULT 'guest',
    company_name VARCHAR(255) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    remember_token VARCHAR(100) NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

-- Tabla de eventos
CREATE TABLE IF NOT EXISTS events (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NULL,
    event_date DATE NOT NULL,
    event_time TIME NOT NULL,
    venue VARCHAR(255) NOT NULL,
    capacity INT NOT NULL DEFAULT 0,
    zones TEXT NULL,
    seasons TEXT NULL,
    rates TEXT NULL,
    status ENUM('draft', 'published', 'cancelled') DEFAULT 'draft',
    client_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabla de invitaciones
CREATE TABLE IF NOT EXISTS invitations (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT UNSIGNED NOT NULL,
    guest_id BIGINT UNSIGNED NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
    sent_at TIMESTAMP NULL,
    confirmed_at TIMESTAMP NULL,
    cancelled_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Tabla de invitados
CREATE TABLE IF NOT EXISTS guests (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    invitation_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NULL,
    additional_guests INT DEFAULT 0,
    is_umbrella_guest BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE CASCADE
);

-- Tabla de tickets
CREATE TABLE IF NOT EXISTS tickets (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    invitation_id BIGINT UNSIGNED NOT NULL,
    ticket_code VARCHAR(255) UNIQUE NOT NULL,
    qr_code TEXT NULL,
    status ENUM('active', 'used', 'cancelled') DEFAULT 'active',
    used_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE CASCADE
);

-- Tabla de sesiones (para Laravel)
CREATE TABLE IF NOT EXISTS sessions (
    id VARCHAR(255) PRIMARY KEY,
    user_id BIGINT UNSIGNED NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    payload LONGTEXT NOT NULL,
    last_activity INT NOT NULL,
    INDEX sessions_user_id_index (user_id),
    INDEX sessions_last_activity_index (last_activity)
);

-- Tabla de cache (para Laravel)
CREATE TABLE IF NOT EXISTS cache (
    `key` VARCHAR(255) PRIMARY KEY,
    value MEDIUMTEXT NOT NULL,
    expiration INT NOT NULL
);

CREATE TABLE IF NOT EXISTS cache_locks (
    `key` VARCHAR(255) PRIMARY KEY,
    owner VARCHAR(255) NOT NULL,
    expiration INT NOT NULL
);

-- Insertar datos de prueba
INSERT INTO users (name, email, password, role, company_name, is_active, email_verified_at, created_at, updated_at) VALUES
('Super Administrador', 'admin@ticketsforce.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'super_admin', 'TicketsForce', TRUE, NOW(), NOW(), NOW()),
('Cliente Uno', 'client1@example.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client', 'Empresa Uno S.L.', TRUE, NOW(), NOW(), NOW()),
('Cliente Dos', 'client2@example.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client', 'Empresa Dos S.A.', TRUE, NOW(), NOW(), NOW());

-- Insertar eventos de prueba
INSERT INTO events (name, description, event_date, event_time, venue, capacity, zones, seasons, rates, status, client_id, created_at, updated_at) VALUES
('Concierto de Rock 2025', 'Gran concierto de rock con bandas internacionales', '2025-03-15', '20:00:00', 'Estadio Municipal', 5000, 'VIP,General,Palco', 'Primavera', 'VIP:150,General:75,Palco:200', 'published', 2, NOW(), NOW()),
('Festival de Jazz', 'Festival de jazz con artistas reconocidos', '2025-04-20', '19:30:00', 'Teatro Principal', 1200, 'Platea,Anfiteatro', 'Primavera', 'Platea:100,Anfiteatro:60', 'published', 2, NOW(), NOW()),
('Conferencia Tech 2025', 'Conferencia sobre tecnología e innovación', '2025-05-10', '09:00:00', 'Centro de Convenciones', 800, 'Premium,Standard', 'Primavera', 'Premium:200,Standard:100', 'draft', 3, NOW(), NOW());

-- Insertar invitaciones de prueba
INSERT INTO invitations (event_id, guest_id, status, sent_at, created_at, updated_at) VALUES
(1, 1, 'confirmed', NOW(), NOW(), NOW()),
(1, 2, 'pending', NOW(), NOW(), NOW()),
(2, 3, 'confirmed', NOW(), NOW(), NOW());

-- Insertar invitados de prueba
INSERT INTO guests (invitation_id, name, email, phone, additional_guests, is_umbrella_guest, created_at, updated_at) VALUES
(1, 'Juan Pérez', 'juan.perez@email.com', '+34666123456', 2, FALSE, NOW(), NOW()),
(2, 'María García', 'maria.garcia@email.com', '+34666789012', 0, FALSE, NOW(), NOW()),
(3, 'Carlos López', 'carlos.lopez@email.com', '+34666345678', 4, TRUE, NOW(), NOW());

-- Insertar tickets de prueba
INSERT INTO tickets (invitation_id, ticket_code, qr_code, status, created_at, updated_at) VALUES
(1, 'TF-2025-001', 'QR_CODE_DATA_1', 'active', NOW(), NOW()),
(2, 'TF-2025-002', 'QR_CODE_DATA_2', 'active', NOW(), NOW()),
(3, 'TF-2025-003', 'QR_CODE_DATA_3', 'active', NOW(), NOW());

SELECT 'Base de datos configurada correctamente!' as mensaje;
