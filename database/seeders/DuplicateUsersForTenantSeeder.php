<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use App\Models\User;

class DuplicateUsersForTenantSeeder extends Seeder
{
    public function run()
    {
        $newTenantId = '102fe5ca-c533-41b6-b803-5fe90d26a1be';
        $users = User::all();

        foreach ($users as $user) {
            $newUser = $user->replicate();
            $newUser->tenant_id = $newTenantId;
            // Generar email único
            $newUser->email = $user->email . '_t' . Str::random(6) . '@example.com';
            // Generar username único si existe
            if (isset($newUser->username)) {
                $newUser->username = $user->username . '_t' . Str::random(6);
            }
            // Asignar password fijo
            $newUser->password = bcrypt('abc1234');
            $newUser->save();
        }
    }
}
