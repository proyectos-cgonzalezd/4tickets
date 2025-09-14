<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Primero ejecutar nuestro seeder personalizado
        $this->call([
            InitialData::class,
        ]);

        // Si quieres crear usuarios de prueba adicionales
        // User::factory(10)->create();

        // Opcional: crear un usuario de prueba adicional
        User::factory()->create([
            'name' => 'Usuario de Prueba',
            'email' => 'test@example.com',
        ]);
    }
}
