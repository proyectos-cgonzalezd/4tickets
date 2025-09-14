<?php

namespace App\Exports;

use App\Models\Venue;
use Illuminate\Support\Facades\Auth;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;

class VenueDetailsExport implements FromArray, WithTitle, WithHeadings, WithStyles, WithColumnWidths
{
    public function array(): array
    {
        $venues = Venue::with(['zones.seats'])
            ->forUser(Auth::id())
            ->active()
            ->get();

        $data = [];
        
        foreach ($venues as $venue) {
            if ($venue->zones->isEmpty()) {
                $data[] = [
                    $venue->name,
                    $venue->description ?? 'Sin descripción',
                    $venue->capacity,
                    'Sin zonas configuradas',
                    0,
                    0,
                    0,
                    0,
                    '0%',
                    'N/A'
                ];
            } else {
                foreach ($venue->zones as $index => $zone) {
                    $totalSeats = $zone->seats()->where('is_active', true)->count();
                    $availableSeats = $zone->seats()->where('is_active', true)->where('is_reserved', false)->count();
                    $reservedSeats = $zone->seats()->where('is_active', true)->where('is_reserved', true)->count();
                    $utilization = $zone->capacity > 0 ? round(($totalSeats / $zone->capacity) * 100, 1) : 0;

                    $data[] = [
                        $index === 0 ? $venue->name : '',
                        $index === 0 ? ($venue->description ?? 'Sin descripción') : '',
                        $index === 0 ? $venue->capacity : '',
                        $zone->name,
                        $zone->capacity,
                        $totalSeats,
                        $availableSeats,
                        $reservedSeats,
                        $utilization . '%',
                        $zone->is_active ? 'Activa' : 'Inactiva'
                    ];
                }
            }
        }
        
        return $data;
    }

    public function title(): string
    {
        return 'Detalles por Recinto';
    }

    public function headings(): array
    {
        return [
            'Recinto',
            'Descripción',
            'Capacidad Máxima',
            'Zona',
            'Capacidad de Zona',
            'Asientos en Zona',
            'Disponibles',
            'Reservados',
            'Utilización Zona (%)',
            'Estado de Zona'
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true, 'size' => 12],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '059669']
                ],
                'font' => ['color' => ['rgb' => 'FFFFFF'], 'bold' => true],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER]
            ],
            'A:J' => [
                'borders' => [
                    'allBorders' => [
                        'borderStyle' => Border::BORDER_THIN,
                        'color' => ['rgb' => 'CCCCCC']
                    ]
                ]
            ]
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 25,
            'B' => 30,
            'C' => 18,
            'D' => 20,
            'E' => 18,
            'F' => 15,
            'G' => 15,
            'H' => 15,
            'I' => 18,
            'J' => 15
        ];
    }
}
