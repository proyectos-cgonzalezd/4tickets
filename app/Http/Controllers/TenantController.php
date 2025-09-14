<?php

namespace App\Http\Controllers;

use App\Models\Tenant;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TenantController extends Controller
{
    /**
     * Muestra la lista de tenants
     */
    public function index(Request $request): Response
    {
        $query = Tenant::query();

        // Filtros opcionales (ejemplo: búsqueda por nombre)
        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        $tenants = $query->orderBy('created_at', 'desc')
                        ->paginate($request->get('per_page', 15));

        return Inertia::render('Tenants', [
            'tenants' => $tenants,
            'url' => [
                'path' => 'tenants'
            ],
            'auth' => [
                'user' => [
                    'id' => auth()->user()->id,
                    'name' => auth()->user()->name,
                    'email' => auth()->user()->email,
                    'role' => auth()->user()->role,
                    'company_name' => auth()->user()->company_name,
                    'is_active' => auth()->user()->is_active,
                ]
            ],
        ]);
    }

    public function destroy(Tenant $tenant)
    {
       
        $this->authorize('delete', $tenant);
        $tenant->delete();
        return redirect()->route('tenants.index')
            ->with('success', 'Tenant eliminado exitosamente.');
    }
}
