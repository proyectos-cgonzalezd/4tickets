<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class VenueZoneSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Crear zonas y butacas para el venue 1 (Local de recepciones - el Huascaran)
        $venue = \App\Models\Venue::find(1);
        
        if ($venue) {
            // Crear zonas
            $zones = [
                ['name' => 'Azul', 'capacity' => 450, 'description' => 'Zona Azul'],
                ['name' => 'Roja', 'capacity' => 300, 'description' => 'Zona Roja'],
                ['name' => 'Verde', 'capacity' => 200, 'description' => 'Zona Verde'],
            ];

            foreach ($zones as $zoneData) {
                $zone = $venue->zones()->create($zoneData);
                
                // Crear butacas para cada zona
                if ($zone->name === 'Azul') {
                    // Zona Azul: 10 filas (A-J) x 45 butacas = 450 butacas
                    for ($rowLetter = 'A'; $rowLetter <= 'J'; $rowLetter++) {
                        for ($seatNum = 1; $seatNum <= 45; $seatNum++) {
                            $zone->seats()->create([
                                'row' => $rowLetter,
                                'number' => $seatNum,
                                'is_active' => true,
                                'is_reserved' => false,
                            ]);
                        }
                    }
                } elseif ($zone->name === 'Roja') {
                    // Zona Roja: 6 filas (A-F) x 50 butacas = 300 butacas
                    for ($rowLetter = 'A'; $rowLetter <= 'F'; $rowLetter++) {
                        for ($seatNum = 1; $seatNum <= 50; $seatNum++) {
                            $zone->seats()->create([
                                'row' => $rowLetter,
                                'number' => $seatNum,
                                'is_active' => true,
                                'is_reserved' => false,
                            ]);
                        }
                    }
                } elseif ($zone->name === 'Verde') {
                    // Zona Verde: 4 filas (A-D) x 50 butacas = 200 butacas
                    for ($rowLetter = 'A'; $rowLetter <= 'D'; $rowLetter++) {
                        for ($seatNum = 1; $seatNum <= 50; $seatNum++) {
                            $zone->seats()->create([
                                'row' => $rowLetter,
                                'number' => $seatNum,
                                'is_active' => true,
                                'is_reserved' => false,
                            ]);
                        }
                    }
                }
            }
        }
    }
}
