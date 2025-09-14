<?php

namespace App\Exports;

use App\Models\Venue;
use Illuminate\Support\Facades\Auth;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithMapping;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;

class VenueExport implements WithMultipleSheets
{
    public function sheets(): array
    {
        return [
            new VenueOverviewSheet(),
            new VenueDetailsSheet(),
            new ZoneDetailsSheet(),
            new SeatDetailsSheet(),
            new StatisticsSheet(),
        ];
    }
}

class VenueOverviewSheet implements FromCollection, WithTitle, WithHeadings, WithStyles, WithColumnWidths, WithMapping
{
    public function collection()
    {
        return Venue::with(['zones', 'events'])
            ->forUser(Auth::id())
            ->active()
            ->get();
    }

    public function title(): string
    {
        return 'Resumen de Recintos';
    }

    public function headings(): array
    {
        return [
            'ID',
            'Nombre del Recinto',
            'Dirección',
            'Capacidad Total',
            'Número de Zonas',
            'Asientos Totales',
            'Asientos Disponibles',
            'Asientos Reservados',
            'Utilización (%)',
            'Eventos Asociados',
            'Estado',
            'Fecha de Creación'
        ];
    }

    public function map($venue): array
    {
        $totalSeats = $venue->zones->sum(function($zone) {
            return $zone->seats()->where('is_active', true)->count();
        });
        
        $availableSeats = $venue->zones->sum(function($zone) {
            return $zone->seats()->where('is_active', true)->where('is_reserved', false)->count();
        });
        
        $reservedSeats = $venue->zones->sum(function($zone) {
            return $zone->seats()->where('is_active', true)->where('is_reserved', true)->count();
        });
        
        $utilization = $venue->capacity > 0 ? round(($totalSeats / $venue->capacity) * 100, 1) : 0;

        return [
            $venue->id,
            $venue->name,
            $venue->address ?? 'No especificada',
            $venue->capacity,
            $venue->zones->count(),
            $totalSeats,
            $availableSeats,
            $reservedSeats,
            $utilization . '%',
            $venue->events->count(),
            $venue->is_active ? 'Activo' : 'Inactivo',
            $venue->created_at->format('d/m/Y H:i')
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true, 'size' => 12],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '4F46E5']
                ],
                'font' => ['color' => ['rgb' => 'FFFFFF'], 'bold' => true],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER]
            ],
            'A:L' => [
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
            'A' => 8,
            'B' => 25,
            'C' => 30,
            'D' => 15,
            'E' => 12,
            'F' => 15,
            'G' => 18,
            'H' => 18,
            'I' => 15,
            'J' => 18,
            'K' => 12,
            'L' => 18
        ];
    }
}

class VenueDetailsSheet implements FromArray, WithTitle, WithHeadings, WithStyles, WithColumnWidths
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

class ZoneDetailsSheet implements FromCollection, WithTitle, WithHeadings, WithStyles, WithColumnWidths, WithMapping
{
    public function collection()
    {
        $venues = Venue::with(['zones.seats'])
            ->forUser(Auth::id())
            ->active()
            ->get();
            
        $zones = collect();
        foreach ($venues as $venue) {
            foreach ($venue->zones as $zone) {
                $zone->venue_name = $venue->name;
                $zones->push($zone);
            }
        }
        
        return $zones;
    }

    public function title(): string
    {
        return 'Análisis de Zonas';
    }

    public function headings(): array
    {
        return [
            'Recinto',
            'Zona',
            'Tipo de Zona',
            'Capacidad Máxima',
            'Filas Configuradas',
            'Asientos por Fila (Promedio)',
            'Total Asientos Activos',
            'Asientos Disponibles',
            'Asientos Reservados',
            'Porcentaje Ocupación',
            'Eficiencia de Zona',
            'Estado'
        ];
    }

    public function map($zone): array
    {
        $totalSeats = $zone->seats()->where('is_active', true)->count();
        $availableSeats = $zone->seats()->where('is_active', true)->where('is_reserved', false)->count();
        $reservedSeats = $zone->seats()->where('is_active', true)->where('is_reserved', true)->count();
        
        $rows = $zone->seats()->where('is_active', true)
            ->select('row')
            ->distinct()
            ->count();
            
        $avgSeatsPerRow = $rows > 0 ? round($totalSeats / $rows, 1) : 0;
        $occupancyRate = $totalSeats > 0 ? round(($reservedSeats / $totalSeats) * 100, 1) : 0;
        $efficiency = $zone->capacity > 0 ? round(($totalSeats / $zone->capacity) * 100, 1) : 0;

        return [
            $zone->venue_name,
            $zone->name,
            $zone->zone_type ?? 'General',
            $zone->capacity,
            $rows,
            $avgSeatsPerRow,
            $totalSeats,
            $availableSeats,
            $reservedSeats,
            $occupancyRate . '%',
            $efficiency . '%',
            $zone->is_active ? 'Activa' : 'Inactiva'
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true, 'size' => 12],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'DC2626']
                ],
                'font' => ['color' => ['rgb' => 'FFFFFF'], 'bold' => true],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER]
            ]
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 20,
            'B' => 18,
            'C' => 15,
            'D' => 18,
            'E' => 18,
            'F' => 20,
            'G' => 18,
            'H' => 18,
            'I' => 18,
            'J' => 18,
            'K' => 18,
            'L' => 12
        ];
    }
}

class SeatDetailsSheet implements FromCollection, WithTitle, WithHeadings, WithStyles, WithColumnWidths, WithMapping
{
    public function collection()
    {
        $venues = Venue::with(['zones.seats'])
            ->forUser(Auth::id())
            ->active()
            ->get();
            
        $seats = collect();
        foreach ($venues as $venue) {
            foreach ($venue->zones as $zone) {
                foreach ($zone->seats as $seat) {
                    $seat->venue_name = $venue->name;
                    $seat->zone_name = $zone->name;
                    $seats->push($seat);
                }
            }
        }
        
        return $seats->sortBy(['venue_name', 'zone_name', 'row', 'number']);
    }

    public function title(): string
    {
        return 'Inventario de Asientos';
    }

    public function headings(): array
    {
        return [
            'Recinto',
            'Zona',
            'Fila',
            'Número',
            'Código Asiento',
            'Estado',
            'Reservado',
            'Activo',
            'Fecha Creación',
            'Última Modificación'
        ];
    }

    public function map($seat): array
    {
        $seatCode = $seat->zone_name . '-' . $seat->row . '-' . str_pad($seat->number, 2, '0', STR_PAD_LEFT);
        
        $status = 'Disponible';
        if (!$seat->is_active) {
            $status = 'Inactivo';
        } elseif ($seat->is_reserved) {
            $status = 'Reservado';
        }

        return [
            $seat->venue_name,
            $seat->zone_name,
            $seat->row,
            $seat->number,
            $seatCode,
            $status,
            $seat->is_reserved ? 'Sí' : 'No',
            $seat->is_active ? 'Sí' : 'No',
            $seat->created_at->format('d/m/Y H:i'),
            $seat->updated_at->format('d/m/Y H:i')
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true, 'size' => 12],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '7C3AED']
                ],
                'font' => ['color' => ['rgb' => 'FFFFFF'], 'bold' => true],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER]
            ]
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 20,
            'B' => 18,
            'C' => 8,
            'D' => 10,
            'E' => 18,
            'F' => 15,
            'G' => 12,
            'H' => 10,
            'I' => 18,
            'J' => 18
        ];
    }
}

class StatisticsSheet implements FromCollection, WithTitle, WithHeadings, WithStyles, WithColumnWidths, WithMapping
{
    public function collection()
    {
        $venues = Venue::with(['zones.seats', 'events'])
            ->forUser(Auth::id())
            ->active()
            ->get();

        $stats = collect();
        
        // Estadísticas generales
        $totalVenues = $venues->count();
        $totalZones = $venues->sum(function($venue) { return $venue->zones->count(); });
        $totalCapacity = $venues->sum('capacity');
        $totalSeats = $venues->sum(function($venue) {
            return $venue->zones->sum(function($zone) {
                return $zone->seats()->where('is_active', true)->count();
            });
        });
        $totalReserved = $venues->sum(function($venue) {
            return $venue->zones->sum(function($zone) {
                return $zone->seats()->where('is_active', true)->where('is_reserved', true)->count();
            });
        });
        
        $stats->push((object)[
            'metric' => 'Total de Recintos',
            'value' => $totalVenues,
            'type' => 'count'
        ]);
        
        $stats->push((object)[
            'metric' => 'Total de Zonas',
            'value' => $totalZones,
            'type' => 'count'
        ]);
        
        $stats->push((object)[
            'metric' => 'Capacidad Total Configurada',
            'value' => $totalCapacity,
            'type' => 'capacity'
        ]);
        
        $stats->push((object)[
            'metric' => 'Asientos Activos Totales',
            'value' => $totalSeats,
            'type' => 'seats'
        ]);
        
        $stats->push((object)[
            'metric' => 'Asientos Reservados',
            'value' => $totalReserved,
            'type' => 'reserved'
        ]);
        
        $stats->push((object)[
            'metric' => 'Asientos Disponibles',
            'value' => $totalSeats - $totalReserved,
            'type' => 'available'
        ]);
        
        $stats->push((object)[
            'metric' => 'Utilización de Capacidad (%)',
            'value' => $totalCapacity > 0 ? round(($totalSeats / $totalCapacity) * 100, 1) : 0,
            'type' => 'percentage'
        ]);
        
        $stats->push((object)[
            'metric' => 'Tasa de Ocupación (%)',
            'value' => $totalSeats > 0 ? round(($totalReserved / $totalSeats) * 100, 1) : 0,
            'type' => 'percentage'
        ]);

        return $stats;
    }

    public function title(): string
    {
        return 'Estadísticas y Métricas';
    }

    public function headings(): array
    {
        return [
            'Métrica',
            'Valor',
            'Observaciones'
        ];
    }

    public function map($stat): array
    {
        $observations = '';
        
        switch($stat->type) {
            case 'percentage':
                $value = $stat->value . '%';
                if ($stat->value > 90) {
                    $observations = 'Excelente utilización';
                } elseif ($stat->value > 70) {
                    $observations = 'Buena utilización';
                } elseif ($stat->value > 50) {
                    $observations = 'Utilización moderada';
                } else {
                    $observations = 'Baja utilización - revisar configuración';
                }
                break;
            case 'capacity':
            case 'seats':
            case 'reserved':
            case 'available':
                $value = number_format($stat->value);
                break;
            default:
                $value = $stat->value;
        }

        return [
            $stat->metric,
            $value,
            $observations
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => ['bold' => true, 'size' => 12],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'F59E0B']
                ],
                'font' => ['color' => ['rgb' => 'FFFFFF'], 'bold' => true],
                'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER]
            ]
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 35,
            'B' => 20,
            'C' => 40
        ];
    }
}
