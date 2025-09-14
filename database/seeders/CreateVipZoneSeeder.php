<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CreateVipZoneSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Crear zona VIP en venue 3 con 50 butacas
        $venue = \App\Models\Venue::find(3);
        
        if ($venue) {
            $vipZone = $venue->zones()->create([
                'name' => 'Vip',
                'capacity' => 50,
                'description' => 'Zona VIP'
            ]);
            
            // Crear 50 butacas VIP (5 filas x 10 butacas)
            for ($rowLetter = 'A'; $rowLetter <= 'E'; $rowLetter++) {
                for ($seatNum = 1; $seatNum <= 10; $seatNum++) {
                    $vipZone->seats()->create([
                        'row' => $rowLetter,
                        'number' => $seatNum,
                        'is_active' => true,
                        'is_reserved' => false,
                    ]);
                }
            }
            
            echo "VIP zone created in venue 1 with 50 seats!" . PHP_EOL;
        } else {
            echo "Venue 1 not found" . PHP_EOL;
        }
    }
}
