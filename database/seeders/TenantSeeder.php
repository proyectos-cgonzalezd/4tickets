<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tenant;
use Illuminate\Support\Str;

class TenantSeeder extends Seeder
{
    public function run(): void
    {
        for ($i = 1; $i <= 10; $i++) {
            Tenant::create([
                'id' => Str::uuid(),
                'name' => "Comercio $i",
                'domain' => "comercio{$i}.example.com",
            ]);
        }
    }
}