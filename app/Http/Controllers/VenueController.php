<?php

namespace App\Http\Controllers;

use App\Models\Venue;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Response;
use Inertia\Inertia;

class VenueController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Venue::with(['zones']);
        
        // Super admin ve todos los recintos, client solo los suyos
        if (Auth::user()->role === 'client') {
            $query->forUser(Auth::id());
        }
        
        $query->active();

        // Filtros de búsqueda
        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('address', 'like', '%' . $request->search . '%');
            });
        }

        // Paginación
        $venues = $query->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Venues', [
            'auth' => [
                'user' => [
                    'id' => Auth::user()->id,
                    'name' => Auth::user()->name,
                    'email' => Auth::user()->email,
                    'role' => Auth::user()->role,
                    'company_name' => Auth::user()->company_name,
                    'is_active' => Auth::user()->is_active,
                ]
            ],
            'venues' => $venues,
            'filters' => $request->only(['search'])
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'capacity' => 'required|integer|min:1'
        ]);

        $validated['user_id'] = Auth::id();

        $venue = Venue::create($validated);

        return redirect()->route('venues.index')
            ->with('success', 'Recinto creado exitosamente.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, Venue $venue)
    {
        $this->authorize('view', $venue);

        $venue->load(['zones' => function($query) {
            $query->withCount([
                'seats',
                'seats as available_seats_count' => function($query) {
                    $query->where('is_active', true)->where('is_reserved', false);
                },
                'seats as reserved_seats_count' => function($query) {
                    $query->where('is_active', true)->where('is_reserved', true);
                }
            ]);
        }, 'events']);

        // Calcular estadísticas globales del recinto sumando todas las butacas de todas las zonas
        $totalSeats = 0;
        $availableSeats = 0;
        $reservedSeats = 0;
        
        foreach ($venue->zones as $zone) {
            $totalSeats += $zone->seats()->count();
            $availableSeats += $zone->seats()->where('is_active', true)->where('is_reserved', false)->count();
            $reservedSeats += $zone->seats()->where('is_active', true)->where('is_reserved', true)->count();
        }
        
        \Log::info('=== VENUE STATISTICS DEBUG ===');
        \Log::info('Venue: ' . $venue->name);
        \Log::info('Zones count: ' . $venue->zones->count());
        \Log::info('Calculated total_seats: ' . $totalSeats);
        \Log::info('Calculated available_seats: ' . $availableSeats);
        \Log::info('Calculated reserved_seats: ' . $reservedSeats);
        
        $venue->total_seats = $totalSeats;
        $venue->available_seats = $availableSeats;
        $venue->reserved_seats = $reservedSeats;

        // Si es petición AJAX, retornar JSON para el modal
        if ($request->expectsJson()) {
            return response()->json([
                'venue' => $venue
            ]);
        }

        // Para peticiones normales, mostrar página completa
        return Inertia::render('VenueDetail', [
            'auth' => [
                'user' => [
                    'id' => Auth::user()->id,
                    'name' => Auth::user()->name,
                    'email' => Auth::user()->email,
                    'role' => Auth::user()->role,
                    'company_name' => Auth::user()->company_name,
                    'is_active' => Auth::user()->is_active,
                ]
            ],
            'venue' => $venue
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Venue $venue)
    {
        $this->authorize('update', $venue);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'capacity' => 'required|integer|min:1',
            'is_active' => 'boolean'
        ]);

        $venue->update($validated);

        return redirect()->route('venues.index')
            ->with('success', 'Recinto actualizado exitosamente.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Venue $venue)
    {
        $this->authorize('delete', $venue);

        // Verificar si tiene eventos asociados
        if ($venue->events()->count() > 0) {
            return redirect()->route('venues.index')
                ->with('error', 'No se puede eliminar el recinto porque tiene eventos asociados.');
        }

        $venue->delete();

        return redirect()->route('venues.index')
            ->with('success', 'Recinto eliminado exitosamente.');
    }

    /**
     * Export venues data to CSV with detailed information
     */
    public function export(Request $request)
    {
        $venues = Venue::with(['zones.seats', 'events'])
            ->forUser(Auth::id())
            ->active()
            ->get();

        $csvData = [];
        
        // Encabezados principales
        $csvData[] = [
            'ID Recinto',
            'Nombre del Recinto',
            'Dirección',
            'Descripción',
            'Capacidad Total',
            'Número de Zonas',
            'Asientos Totales',
            'Asientos Disponibles',
            'Asientos Reservados',
            'Utilización (%)',
            'Eventos Asociados',
            'Estado',
            'Fecha de Creación',
            '--- DETALLES DE ZONAS ---',
            'Zona',
            'Capacidad Zona',
            'Asientos en Zona',
            'Disponibles Zona',
            'Reservados Zona',
            'Utilización Zona (%)',
            'Filas Configuradas',
            'Promedio por Fila',
            'Estado Zona'
        ];

        foreach ($venues as $venue) {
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

            // Fila principal del recinto
            $mainRow = [
                $venue->id,
                $venue->name,
                $venue->address ?? 'No especificada',
                $venue->description ?? 'Sin descripción',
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

            if ($venue->zones->isEmpty()) {
                $csvData[] = array_merge($mainRow, [
                    '--- SIN ZONAS ---',
                    'Sin zonas configuradas',
                    0, 0, 0, 0, '0%', 0, 0, 'N/A'
                ]);
            } else {
                foreach ($venue->zones as $index => $zone) {
                    $zoneSeats = $zone->seats()->where('is_active', true)->count();
                    $zoneAvailable = $zone->seats()->where('is_active', true)->where('is_reserved', false)->count();
                    $zoneReserved = $zone->seats()->where('is_active', true)->where('is_reserved', true)->count();
                    $zoneUtilization = $zone->capacity > 0 ? round(($zoneSeats / $zone->capacity) * 100, 1) : 0;
                    
                    $rows = $zone->seats()->where('is_active', true)
                        ->select('row')
                        ->distinct()
                        ->count();
                    $avgSeatsPerRow = $rows > 0 ? round($zoneSeats / $rows, 1) : 0;

                    $zoneData = [
                        '--- ZONA ' . ($index + 1) . ' ---',
                        $zone->name,
                        $zone->capacity,
                        $zoneSeats,
                        $zoneAvailable,
                        $zoneReserved,
                        $zoneUtilization . '%',
                        $rows,
                        $avgSeatsPerRow,
                        $zone->is_active ? 'Activa' : 'Inactiva'
                    ];

                    if ($index === 0) {
                        $csvData[] = array_merge($mainRow, $zoneData);
                    } else {
                        // Filas adicionales solo con datos de zona
                        $csvData[] = array_merge(
                            array_fill(0, 13, ''), // Celdas vacías para columnas del recinto
                            $zoneData
                        );
                    }
                }
            }
            
            // Fila separadora
            $csvData[] = array_fill(0, 23, '');
        }

        // Agregar estadísticas generales al final
        $csvData[] = ['=== ESTADÍSTICAS GENERALES ==='];
        $csvData[] = ['Total de Recintos', $venues->count()];
        $csvData[] = ['Total de Zonas', $venues->sum(function($v) { return $v->zones->count(); })];
        $csvData[] = ['Capacidad Total Configurada', $venues->sum('capacity')];
        $csvData[] = ['Asientos Activos Totales', $venues->sum(function($v) {
            return $v->zones->sum(function($z) {
                return $z->seats()->where('is_active', true)->count();
            });
        })];

        $filename = 'recintos_detallado_' . date('Y-m-d_H-i-s') . '.csv';
        
        $handle = fopen('php://output', 'w');
        
        return response()->stream(function() use ($handle, $csvData) {
            // Agregar BOM para UTF-8
            fwrite($handle, "\xEF\xBB\xBF");
            
            foreach ($csvData as $row) {
                fputcsv($handle, $row, ';'); // Usar punto y coma como separador
            }
            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ]);
    }
}
