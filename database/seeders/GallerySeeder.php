<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class GallerySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Crear galerías de prueba para el evento ALFREDO
        $event = \App\Models\Event::where('name', 'ALFREDO')->first();
        
        if ($event) {
            $galleries = [
                [
                    'name' => 'ALFREDO',
                    'email' => 'fruitfullwapapez.7872@yopmail.com',
                    'copy_email' => 'abc@gmail.com,acd@gmail.com',
                    'hash' => 'DBS1',
                    'type' => 0,
                    'send_count' => 0,
                    'send_download_count' => 0,
                    'event_id' => $event->id,
                ],
            ];

            foreach ($galleries as $galleryData) {
                $gallery = \App\Models\Gallery::create($galleryData);
                
                // Crear tickets de prueba para cada galería
                $tickets = [
                    [
                        'name' => 'ALFREDO',
                        'email' => 'fruitfullwapapez.7872@yopmail.com',
                        'copy_email' => 'abc@gmail.com,acd@gmail.com',
                        'booking_status' => 0,
                        'type' => 0,
                        'seat' => 'Secretario',
                        'row' => 'DBS 1',
                        'chair' => 'Julián',
                        'cargo' => 'Secretario',
                        'empresa' => 'DBS 1',
                        'sector' => 'Julián',
                        'gestion' => 'Huancayo',
                        'responsable' => 'Rosabeth',
                    ],
                    [
                        'name' => 'Luis',
                        'email' => 'prueba@gmail.com',
                        'booking_status' => 0,
                        'type' => 0,
                        'seat' => 'Secretario',
                        'row' => 'DBS 1',
                        'chair' => '',
                        'cargo' => 'Secretario',
                        'empresa' => 'DBS 1',
                        'sector' => '',
                        'gestion' => 'Julián',
                        'responsable' => 'Rosabeth',
                    ],
                    [
                        'name' => 'Luchin',
                        'email' => 'abc@gmail.com,acd@gmail.com',
                        'booking_status' => 0,
                        'type' => 0,
                        'seat' => 'A',
                        'row' => 'A 2',
                        'chair' => 'Secretario',
                        'cargo' => 'Secretario',
                        'empresa' => 'DBS 1',
                        'sector' => 'Julián',
                        'gestion' => 'Huancayo',
                        'responsable' => 'Rosabeth',
                    ],
                ];

                foreach ($tickets as $ticketData) {
                    $gallery->legacyTickets()->create($ticketData);
                }
            }
        }
    }
}
