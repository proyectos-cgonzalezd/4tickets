<?php
/**
 * Servidor PHP simple para TicketsForce
 * Este archivo permite probar la aplicación sin dependencias completas de Composer
 */

// Configuración básica
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Cargar configuración .env básica
function loadEnv($path) {
    if (!file_exists($path)) {
        die("Archivo .env no encontrado. Por favor copia .env.local.example a .env");
    }
    
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        
        list($name, $value) = explode('=', $line, 2);
        $name = trim($name);
        $value = trim($value, '"\'');
        
        if (!array_key_exists($name, $_ENV)) {
            $_ENV[$name] = $value;
        }
    }
}

loadEnv(__DIR__ . '/.env');

// Configuración de base de datos
$db_config = [
    'host' => $_ENV['DB_HOST'] ?? '127.0.0.1',
    'port' => $_ENV['DB_PORT'] ?? '3306',
    'database' => $_ENV['DB_DATABASE'] ?? '4tickets',
    'username' => $_ENV['DB_USERNAME'] ?? 'root',
    'password' => $_ENV['DB_PASSWORD'] ?? ''
];

// Conexión a base de datos
try {
    $pdo = new PDO(
        "mysql:host={$db_config['host']};port={$db_config['port']};dbname={$db_config['database']};charset=utf8mb4",
        $db_config['username'],
        $db_config['password'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    die("Error de conexión a base de datos: " . $e->getMessage());
}

// Función para obtener usuarios
function getUsers($pdo) {
    $stmt = $pdo->query("SELECT * FROM users ORDER BY created_at DESC");
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

// Función para obtener eventos
function getEvents($pdo, $client_id = null) {
    if ($client_id) {
        $stmt = $pdo->prepare("SELECT e.*, u.name as client_name FROM events e JOIN users u ON e.client_id = u.id WHERE e.client_id = ? ORDER BY e.date_time DESC");
        $stmt->execute([$client_id]);
    } else {
        $stmt = $pdo->query("SELECT e.*, u.name as client_name FROM events e JOIN users u ON e.client_id = u.id ORDER BY e.date_time DESC");
    }
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

// Función para obtener invitaciones
function getInvitations($pdo, $client_id = null) {
    if ($client_id) {
        $stmt = $pdo->prepare("
            SELECT i.*, e.name as event_name, g.name as guest_name, g.email as guest_email 
            FROM invitations i 
            JOIN events e ON i.event_id = e.id 
            JOIN guests g ON g.invitation_id = i.id 
            WHERE e.client_id = ? 
            ORDER BY i.created_at DESC
        ");
        $stmt->execute([$client_id]);
    } else {
        $stmt = $pdo->query("
            SELECT i.*, e.name as event_name, g.name as guest_name, g.email as guest_email 
            FROM invitations i 
            JOIN events e ON i.event_id = e.id 
            JOIN guests g ON g.invitation_id = i.id 
            ORDER BY i.created_at DESC
        ");
    }
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

// Manejo de rutas básico
$request_uri = $_SERVER['REQUEST_URI'];
$path = parse_url($request_uri, PHP_URL_PATH);

// Simulación de autenticación básica
session_start();
$current_user = null;

if (isset($_SESSION['user_id'])) {
    $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ?");
    $stmt->execute([$_SESSION['user_id']]);
    $current_user = $stmt->fetch(PDO::FETCH_ASSOC);
}

// Login básico
if ($path === '/login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = $_POST['email'] ?? '';
    $password = $_POST['password'] ?? '';
    
    // Usuarios de prueba (password: password123 para todos)
    $test_users = [
        'admin@ticketsforce.com' => 1,
        'client1@example.com' => 2,
        'client2@example.com' => 3
    ];
    
    if (isset($test_users[$email]) && $password === 'password123') {
        $_SESSION['user_id'] = $test_users[$email];
        header('Location: /dashboard');
        exit;
    } else {
        $login_error = "Credenciales incorrectas";
    }
}

// Logout
if ($path === '/logout') {
    session_destroy();
    header('Location: /');
    exit;
}

?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TicketsForce - Sistema Multi-tenant</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        .gradient-bg { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
    </style>
</head>
<body class="bg-gray-100">

<?php if (!$current_user): ?>
    <!-- Página de Login -->
    <div class="min-h-screen flex items-center justify-center gradient-bg">
        <div class="max-w-md w-full bg-white rounded-lg shadow-md p-6">
            <div class="text-center mb-6">
                <h1 class="text-3xl font-bold text-gray-900">TicketsForce</h1>
                <p class="text-gray-600 mt-2">Sistema Multi-tenant de Gestión de Eventos</p>
            </div>
            
            <?php if (isset($login_error)): ?>
                <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    <?= htmlspecialchars($login_error) ?>
                </div>
            <?php endif; ?>
            
            <form method="POST" action="/login">
                <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-bold mb-2">Email</label>
                    <input type="email" name="email" required 
                           class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                </div>
                
                <div class="mb-6">
                    <label class="block text-gray-700 text-sm font-bold mb-2">Contraseña</label>
                    <input type="password" name="password" required
                           class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                </div>
                
                <button type="submit" 
                        class="w-full bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                    Iniciar Sesión
                </button>
            </form>
            
            <div class="mt-6 text-sm text-gray-600">
                <p class="font-semibold">Usuarios de prueba:</p>
                <ul class="mt-2 space-y-1">
                    <li><strong>Super Admin:</strong> admin@ticketsforce.com</li>
                    <li><strong>Cliente 1:</strong> client1@example.com</li>
                    <li><strong>Cliente 2:</strong> client2@example.com</li>
                </ul>
                <p class="mt-2"><strong>Contraseña para todos:</strong> password123</p>
            </div>
        </div>
    </div>

<?php else: ?>
    <!-- Dashboard Principal -->
    <nav class="bg-white shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between h-16">
                <div class="flex items-center">
                    <h1 class="text-xl font-semibold text-gray-900">TicketsForce</h1>
                    <div class="ml-6 flex space-x-8">
                        <a href="/dashboard" class="text-gray-900 hover:text-gray-700 px-3 py-2 text-sm font-medium">Dashboard</a>
                        <a href="/events" class="text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium">Eventos</a>
                        <a href="/invitations" class="text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium">Invitaciones</a>
                        <?php if ($current_user['role'] === 'super_admin'): ?>
                            <a href="/users" class="text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium">Usuarios</a>
                        <?php endif; ?>
                    </div>
                </div>
                <div class="flex items-center space-x-4">
                    <span class="text-sm text-gray-700">
                        <?= htmlspecialchars($current_user['name']) ?> 
                        <span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            <?= ucfirst(str_replace('_', ' ', $current_user['role'])) ?>
                        </span>
                    </span>
                    <a href="/logout" class="text-gray-500 hover:text-gray-700 text-sm">Cerrar Sesión</a>
                </div>
            </div>
        </div>
    </nav>

    <main class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <?php
        // Obtener datos según la ruta
        $client_id = ($current_user['role'] === 'client') ? $current_user['id'] : null;
        
        switch ($path) {
            case '/events':
                $events = getEvents($pdo, $client_id);
                include 'views/events.php';
                break;
                
            case '/invitations':
                $invitations = getInvitations($pdo, $client_id);
                include 'views/invitations.php';
                break;
                
            case '/users':
                if ($current_user['role'] !== 'super_admin') {
                    echo '<div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">Acceso denegado</div>';
                } else {
                    $users = getUsers($pdo);
                    include 'views/users.php';
                }
                break;
                
            default: // Dashboard
                $events = getEvents($pdo, $client_id);
                $invitations = getInvitations($pdo, $client_id);
                include 'views/dashboard.php';
                break;
        }
        ?>
    </main>
<?php endif; ?>

</body>
</html>
