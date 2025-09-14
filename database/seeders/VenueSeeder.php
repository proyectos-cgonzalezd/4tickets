<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Venue;
use App\Models\Zone;
use App\Models\Seat;
use App\Models\User;

class VenueSeeder extends Seeder
{
    /**
     * Run the database seeder.
     */
    public function run(): void
    {
        // Obtener usuarios para asignar recintos
        $superAdmin = User::where('role', 'super_admin')->first();
        $clients = User::where('role', 'client')->get();

        // Crear recintos de ejemplo
        $venues = [
            [
                'name' => 'Teatro Nacional',
                'address' => 'Av. Javier Prado Este 2225, San Borja, Lima',
                'description' => 'Teatro principal con capacidad para grandes eventos culturales y corporativos.',
                'capacity' => 1200,
                'user_id' => $clients->first()?->id ?? $superAdmin->id,
            ],
            [
                'name' => 'Centro de Convenciones Lima',
                'address' => 'Av. Andrés Aramburú 1345, San Isidro, Lima',
                'description' => 'Moderno centro de convenciones con múltiples salas y tecnología de punta.',
                'capacity' => 800,
                'user_id' => $clients->skip(1)->first()?->id ?? $superAdmin->id,
            ],
            [
                'name' => 'Auditorio Municipal',
                'address' => 'Plaza de Armas s/n, Cercado de Lima',
                'description' => 'Auditorio histórico ideal para eventos institucionales y culturales.',
                'capacity' => 500,
                'user_id' => $superAdmin->id,
            ]
        ];

        foreach ($venues as $venueData) {
            $venue = Venue::create($venueData);

            // Crear zonas para cada recinto
            $zones = [
                [
                    'name' => 'Platea',
                    'description' => 'Zona principal con mejor vista al escenario',
                    'capacity' => (int)($venue->capacity * 0.6),
                    'price' => 150.00,
                ],
                [
                    'name' => 'Balcón',
                    'description' => 'Zona elevada con vista panorámica',
                    'capacity' => (int)($venue->capacity * 0.3),
                    'price' => 100.00,
                ],
                [
                    'name' => 'Palcos',
                    'description' => 'Zona VIP con servicios exclusivos',
                    'capacity' => (int)($venue->capacity * 0.1),
                    'price' => 250.00,
                ]
            ];

            foreach ($zones as $zoneData) {
                $zoneData['venue_id'] = $venue->id;
                $zone = Zone::create($zoneData);

                // Crear butacas para cada zona
                $rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
                $seatsPerRow = (int)ceil($zone->capacity / count($rows));

                foreach ($rows as $rowIndex => $rowLetter) {
                    $seatsInThisRow = min($seatsPerRow, $zone->capacity - ($rowIndex * $seatsPerRow));
                    
                    if ($seatsInThisRow <= 0) break;

                    for ($seatNumber = 1; $seatNumber <= $seatsInThisRow; $seatNumber++) {
                        Seat::create([
                            'zone_id' => $zone->id,
                            'row' => $rowLetter,
                            'number' => $seatNumber,
                            'is_reserved' => false,
                            'is_active' => true,
                        ]);
                    }
                }
            }
        }
    }
}
