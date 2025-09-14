<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TicketTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $ticketTypes = [
            ['name' => 'Sin tipo', 'sort_order' => 0],
            ['name' => 'Protocolo 17h', 'sort_order' => 1],
            ['name' => 'Protocolo 19h', 'sort_order' => 2],
            ['name' => 'Premium', 'sort_order' => 3],
            ['name' => 'Patros', 'sort_order' => 4],
            ['name' => 'Red', 'sort_order' => 5],
            ['name' => 'Golden 17h', 'sort_order' => 6],
            ['name' => 'Golden 19h', 'sort_order' => 7],
            ['name' => 'General', 'sort_order' => 8],
            ['name' => 'Backstage', 'sort_order' => 9],
        ];

        foreach ($ticketTypes as $type) {
            \App\Models\TicketType::firstOrCreate(['name' => $type['name']], $type);
        }
    }
}
