<?php

namespace App\Http\Controllers;

use App\Models\Seat;
use App\Models\Zone;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SeatController extends Controller
{
    /**
     * Display a listing of seats for a zone.
     */
    public function index(Zone $zone)
    {
        $venue = $zone->venue;
        $this->authorize('view', $venue);

        $seats = $zone->seats()
            ->orderBy('row')
            ->orderBy('number')
            ->get();

        return Inertia::render('Seats', [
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
            'seats' => $seats,
            'seat_map' => $seats->groupBy('row'),
            'zone' => $zone->load('venue'),
            'statistics' => [
                'total_seats' => $zone->seats()->count(), // Total de butacas (activas + inactivas)
                'active_seats' => $zone->seats()->where('is_active', true)->count(),
                'inactive_seats' => $zone->seats()->where('is_active', false)->count(),
                'reserved_seats' => $zone->seats()->where('is_active', true)->where('is_reserved', true)->count(),
                'available_seats' => $zone->seats()->where('is_active', true)->where('is_reserved', false)->count(),
                'capacity_utilization' => $zone->capacity > 0 ? round(($zone->seats()->where('is_active', true)->count() / $zone->capacity) * 100, 1) : 0
            ]
        ]);
    }

    /**
     * Store a newly created seat.
     */
    public function store(Request $request, Zone $zone)
    {
        $venue = $zone->venue;
        $this->authorize('update', $venue);

        $validated = $request->validate([
            'row' => 'nullable|string|max:10',
            'number' => 'required|integer|min:1',
            'is_reserved' => 'boolean',
            'is_active' => 'boolean'
        ]);

        \Log::info('=== SEAT CREATION START ===');
        \Log::info('Zone ID: ' . $zone->id . ', Zone Name: ' . $zone->name);
        \Log::info('Validation passed. Data received: ', $request->all());
        \Log::info('Validated data: ', $validated);

        // Verificar capacidad antes de crear la butaca (todas las butacas, activas e inactivas)
        $totalSeatsCount = $zone->seats()->count();
        \Log::info("CAPACITY CHECK - Total seats: {$totalSeatsCount}, Zone capacity: {$zone->capacity}");
        
        if ($totalSeatsCount >= $zone->capacity) {
            \Log::error("CAPACITY EXCEEDED - STOPPING EXECUTION");
            \Log::error("Total: {$totalSeatsCount}, Capacity: {$zone->capacity}");
            
            return back()->withErrors([
                'capacity' => "La zona '{$zone->name}' está al tope de su capacidad ({$zone->capacity} butacas). No se pueden crear más butacas."
            ]);
        }

        // Verificar que no existe una butaca con la misma fila y número (incluyendo eliminadas)
        $existingSeat = $zone->seats()
            ->withTrashed()
            ->where('row', $validated['row'])
            ->where('number', $validated['number'])
            ->first();

        if ($existingSeat) {
            return redirect()->back()->with('error', 'Ya existe una butaca con esa fila y número.');
        }

        $validated['zone_id'] = $zone->id;
        $validated['is_reserved'] = $validated['is_reserved'] ?? false;
        $validated['is_active'] = $validated['is_active'] ?? true;

        try {
            \Log::info('Attempting to create seat with data: ', $validated);
            
            $seat = Seat::create($validated);
            
            // Verificar que realmente se creó
            if (!$seat || !$seat->id) {
                \Log::error('Seat creation failed - no seat returned');
                return redirect()->back()->with('error', 'Error al crear la butaca. Inténtalo de nuevo.');
            }
            
            \Log::info('Seat created successfully with ID: ' . $seat->id);
            
            // Verificar que existe en la base de datos
            $verifySeats = $zone->seats()->count();
            \Log::info('Total seats in zone after creation: ' . $verifySeats);
            
            return redirect()->back()
                ->with('success', 'Butaca creada exitosamente. ID: ' . $seat->id);
        } catch (\Exception $e) {
            \Log::error('Exception creating seat: ' . $e->getMessage());
            \Log::error('Stack trace: ' . $e->getTraceAsString());
            return redirect()->back()->with('error', 'Error al crear la butaca: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified seat.
     */
    public function show(Seat $seat)
    {
        $venue = $seat->zone->venue;
        $this->authorize('view', $venue);

        $seat->load(['zone.venue']);

        return Inertia::render('SeatDetail', [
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
            'seat' => $seat
        ]);
    }

    /**
     * Update the specified seat.
     */
    public function update(Request $request, Seat $seat)
    {
        $venue = $seat->zone->venue;
        $this->authorize('update', $venue);

        $validated = $request->validate([
            'row' => 'required|string|max:10',
            'number' => 'required|integer|min:1',
            'is_reserved' => 'boolean',
            'is_active' => 'boolean'
        ]);

        // Verificar que no existe otra butaca con la misma fila y número
        $existingSeat = $seat->zone->seats()
            ->where('row', $validated['row'])
            ->where('number', $validated['number'])
            ->where('id', '!=', $seat->id)
            ->first();

        if ($existingSeat) {
            return redirect()->back()->with('error', 'Ya existe otra butaca con esa fila y número.');
        }

        $seat->update($validated);

        return redirect()->back()
            ->with('success', 'Butaca actualizada exitosamente.');
    }

    /**
     * Remove the specified seat.
     */
    public function destroy(Seat $seat)
    {
        $venue = $seat->zone->venue;
        $this->authorize('delete', $venue);

        if ($seat->is_reserved) {
            return redirect()->back()->with('error', 'No se puede eliminar una butaca reservada.');
        }

        $seat->delete();

        return redirect()->back()
            ->with('success', 'Butaca eliminada exitosamente.');
    }

    /**
     * Reserve or release a seat
     */
    public function toggleReservation(Seat $seat)
    {
        $venue = $seat->zone->venue;
        $this->authorize('update', $venue);

        if ($seat->is_reserved) {
            $seat->release();
            $message = 'Butaca liberada exitosamente.';
        } else {
            $seat->reserve();
            $message = 'Butaca reservada exitosamente.';
        }

        return redirect()->back()
            ->with('success', $message);
    }

    /**
     * Get seat map for a zone
     */
    public function seatMap(Zone $zone)
    {
        $venue = $zone->venue;
        $this->authorize('view', $venue);

        $seats = $zone->seats()
            ->orderBy('row')
            ->orderBy('number')
            ->get()
            ->groupBy('row');

        return Inertia::render('Seats', [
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
            'seats' => $zone->seats()->orderBy('row')->orderBy('number')->get(),
            'seat_map' => $seats,
            'zone' => $zone->load('venue'),
            'statistics' => [
                'total_seats' => $zone->seats()->count(), // Total de butacas (activas + inactivas)
                'active_seats' => $zone->seats()->where('is_active', true)->count(),
                'inactive_seats' => $zone->seats()->where('is_active', false)->count(),
                'reserved_seats' => $zone->seats()->where('is_active', true)->where('is_reserved', true)->count(),
                'available_seats' => $zone->seats()->where('is_active', true)->where('is_reserved', false)->count(),
                'capacity_utilization' => $zone->capacity > 0 ? round(($zone->seats()->where('is_active', true)->count() / $zone->capacity) * 100, 1) : 0
            ]
        ]);
    }
}
