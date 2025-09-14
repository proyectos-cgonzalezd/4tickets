<div class="px-4 py-6 sm:px-0">
    <div class="border-4 border-dashed border-gray-200 rounded-lg p-6">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">
            Bienvenido, <?= htmlspecialchars($current_user['name']) ?>!
        </h2>
        
        <!-- Estadísticas -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div class="bg-blue-50 p-6 rounded-lg">
                <div class="flex items-center">
                    <div class="flex-shrink-0">
                        <svg class="h-8 w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0h6m-6 0l-1 1m7-1l1 1m-6 0v6a2 2 0 002 2h2a2 2 0 002-2V8m-6 0H9a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2V8"></path>
                        </svg>
                    </div>
                    <div class="ml-5 w-0 flex-1">
                        <dl>
                            <dt class="text-sm font-medium text-gray-500 truncate">Total Eventos</dt>
                            <dd class="text-lg font-medium text-gray-900"><?= count($events) ?></dd>
                        </dl>
                    </div>
                </div>
            </div>
            
            <div class="bg-green-50 p-6 rounded-lg">
                <div class="flex items-center">
                    <div class="flex-shrink-0">
                        <svg class="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                        </svg>
                    </div>
                    <div class="ml-5 w-0 flex-1">
                        <dl>
                            <dt class="text-sm font-medium text-gray-500 truncate">Total Invitaciones</dt>
                            <dd class="text-lg font-medium text-gray-900"><?= count($invitations) ?></dd>
                        </dl>
                    </div>
                </div>
            </div>
            
            <div class="bg-purple-50 p-6 rounded-lg">
                <div class="flex items-center">
                    <div class="flex-shrink-0">
                        <svg class="h-8 w-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                        </svg>
                    </div>
                    <div class="ml-5 w-0 flex-1">
                        <dl>
                            <dt class="text-sm font-medium text-gray-500 truncate">Rol</dt>
                            <dd class="text-lg font-medium text-gray-900"><?= ucfirst(str_replace('_', ' ', $current_user['role'])) ?></dd>
                        </dl>
                    </div>
                </div>
            </div>
        </div>

        <!-- Eventos Recientes -->
        <div class="mb-8">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Eventos Recientes</h3>
            <?php if (empty($events)): ?>
                <p class="text-gray-500">No hay eventos disponibles.</p>
            <?php else: ?>
                <div class="bg-white shadow overflow-hidden sm:rounded-md">
                    <ul class="divide-y divide-gray-200">
                        <?php foreach (array_slice($events, 0, 5) as $event): ?>
                            <li class="px-6 py-4">
                                <div class="flex items-center justify-between">
                                    <div class="flex items-center">
                                        <div class="flex-shrink-0">
                                            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-<?= $event['status'] === 'published' ? 'green' : ($event['status'] === 'draft' ? 'yellow' : 'red') ?>-100 text-<?= $event['status'] === 'published' ? 'green' : ($event['status'] === 'draft' ? 'yellow' : 'red') ?>-800">
                                                <?= ucfirst($event['status']) ?>
                                            </span>
                                        </div>
                                        <div class="ml-4">
                                            <div class="text-sm font-medium text-gray-900"><?= htmlspecialchars($event['name']) ?></div>
                                            <div class="text-sm text-gray-500"><?= date('d/m/Y H:i', strtotime($event['event_date'] . ' ' . $event['event_time'])) ?> - <?= htmlspecialchars($event['venue']) ?></div>
                                        </div>
                                    </div>
                                    <div class="text-sm text-gray-500">
                                        Capacidad: <?= $event['capacity'] ?>
                                    </div>
                                </div>
                            </li>
                        <?php endforeach; ?>
                    </ul>
                </div>
            <?php endif; ?>
        </div>

        <!-- Acciones Rápidas -->
        <div>
            <h3 class="text-lg font-medium text-gray-900 mb-4">Acciones Rápidas</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <a href="/events" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded text-center">
                    Ver Eventos
                </a>
                <a href="/invitations" class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded text-center">
                    Gestionar Invitaciones
                </a>
                <?php if ($current_user['role'] === 'super_admin'): ?>
                    <a href="/users" class="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded text-center">
                        Gestionar Usuarios
                    </a>
                <?php endif; ?>
            </div>
        </div>
    </div>
</div>
