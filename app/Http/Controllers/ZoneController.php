<?php

namespace App\Http\Controllers;

use App\Models\Zone;
use App\Models\Venue;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ZoneController extends Controller
{
    /**
     * Display a listing of zones for a venue.
     */
    public function index(Venue $venue)
    {
        $this->authorize('view', $venue);

        $zones = $venue->zones()->withCount([
            'seats',
            'seats as available_seats_count' => function($query) {
                $query->where('is_active', true)->where('is_reserved', false);
            },
            'seats as reserved_seats_count' => function($query) {
                $query->where('is_active', true)->where('is_reserved', true);
            }
        ])->get();

        return Inertia::render('Zones', [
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
            'venue' => $venue,
            'zones' => $zones
        ]);
    }

    /**
     * Store a newly created zone.
     */
    public function store(Request $request, Venue $venue)
    {
        $this->authorize('update', $venue);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'capacity' => 'required|integer|min:1',
            'price' => 'nullable|numeric|min:0'
        ]);

        $validated['venue_id'] = $venue->id;

        $zone = Zone::create($validated);

        return redirect()->route('zones.index', $venue->id)
            ->with('success', 'Zona creada exitosamente.');
    }

    /**
     * Display the specified zone.
     */
    public function show(Zone $zone)
    {
        $venue = $zone->venue;
        $this->authorize('view', $venue);

        $zone->load(['seats', 'venue']);

        return Inertia::render('ZoneDetail', [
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
            'zone' => $zone,
            'venue' => $venue
        ]);
    }

    /**
     * Update the specified zone.
     */
    public function update(Request $request, Zone $zone)
    {
        $venue = $zone->venue;
        $this->authorize('update', $venue);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'capacity' => 'required|integer|min:1',
            'price' => 'nullable|numeric|min:0',
            'is_active' => 'boolean'
        ]);

        $zone->update($validated);

        return redirect()->route('zones.index', $zone->venue_id)
            ->with('success', 'Zona actualizada exitosamente.');
    }

    /**
     * Remove the specified zone.
     */
    public function destroy(Zone $zone)
    {
        $venue = $zone->venue;
        $this->authorize('delete', $venue);

        // Verificar si tiene butacas reservadas
        if ($zone->seats()->where('is_reserved', true)->count() > 0) {
            return redirect()->route('zones.index', $zone->venue_id)
                ->with('error', 'No se puede eliminar la zona porque tiene butacas reservadas.');
        }

        $venue_id = $zone->venue_id;
        $zone->delete();

        return redirect()->route('zones.index', $venue_id)
            ->with('success', 'Zona eliminada exitosamente.');
    }

    /**
     * Generate seats for a zone
     */
    public function generateSeats(Request $request, Zone $zone)
    {
        $venue = $zone->venue;
        $this->authorize('update', $venue);

        \Log::info('=== GENERATE SEATS START ===');
        \Log::info('Zone: ' . $zone->name . ' (ID: ' . $zone->id . ')');
        \Log::info('Zone capacity: ' . $zone->capacity);
        \Log::info('Current seats count: ' . $zone->seats()->count());
        \Log::info('Request data: ', $request->all());

        $validated = $request->validate([
            'rows' => 'required|array',
            'rows.*.name' => 'required|string|max:10',
            'rows.*.seats_count' => 'required|integer|min:1|max:500'
        ]);

        \Log::info('Validated data: ', $validated);

        $totalSeats = 0;
        foreach ($validated['rows'] as $row) {
            $totalSeats += $row['seats_count'];
        }

        \Log::info('Total seats to generate: ' . $totalSeats);

        // Verificar capacidad total (incluyendo butacas existentes)
        $currentSeatsCount = $zone->seats()->count();
        if ($currentSeatsCount + $totalSeats > $zone->capacity) {
            \Log::error('Capacity exceeded. Current: ' . $currentSeatsCount . ', Adding: ' . $totalSeats . ', Capacity: ' . $zone->capacity);
            return redirect()->back()->with('error', 'El total de butacas excedería la capacidad de la zona.');
        }

        // Eliminar butacas existentes no reservadas
        $deletedCount = $zone->seats()->where('is_reserved', false)->count();
        $zone->seats()->where('is_reserved', false)->delete();
        \Log::info('Deleted ' . $deletedCount . ' non-reserved seats');

        // Crear nuevas butacas verificando duplicados
        $createdCount = 0;
        foreach ($validated['rows'] as $row) {
            for ($i = 1; $i <= $row['seats_count']; $i++) {
                // Verificar si ya existe una butaca activa con esta fila y número
                $existingSeat = $zone->seats()
                    ->where('row', $row['name'])
                    ->where('number', $i)
                    ->first();

                if (!$existingSeat) {
                    $seat = $zone->seats()->create([
                        'row' => $row['name'],
                        'number' => $i,
                        'is_reserved' => false,
                        'is_active' => true
                    ]);
                    $createdCount++;
                    \Log::info('Created seat: ' . $row['name'] . $i . ' (ID: ' . $seat->id . ')');
                } else {
                    \Log::info('Seat already exists: ' . $row['name'] . $i);
                }
            }
        }

        \Log::info('Created ' . $createdCount . ' new seats');
        \Log::info('Final seats count: ' . $zone->seats()->count());

        return redirect()->route('zones.seat-map', ['zone' => $zone->id])
            ->with('success', "Butacas generadas exitosamente. Total: {$createdCount} butacas creadas.");
    }
}
