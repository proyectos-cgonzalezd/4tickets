<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Illuminate\Support\Str;
use App\Mail\UserCredentials;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\Tenant;

class UserController extends Controller
{
    /**
     * Display a listing of users (Solo Super Admin)
     */
    public function index(Request $request): Response
    {
        app()->instance('tenant_id', auth()->user()->tenant_id);

    $query = User::query();

        // Filtros opcionales
        if ($request->has('role')) {
            $query->withRole($request->role);
        }

        if ($request->has('active')) {
            if ($request->boolean('active')) {
                $query->active();
            } else {
                $query->where('is_active', false);
            }
        }

        $users = $query->orderBy('created_at', 'desc')
                      ->paginate($request->get('per_page', 15));

        $tenants = Tenant::select('id', 'name')->get();

        // Obtener el tenant activo
        $activeTenant = null;
        if (auth()->user()->tenant_id) {
            $activeTenant = Tenant::find(auth()->user()->tenant_id);
        }

        return Inertia::render('Users', [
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
            'url' => [
                'path' => 'users'
            ],
            'users' => $users,
            'tenants' => $tenants,
            'tenantColor' => $activeTenant ? $activeTenant->color : null,
            'tenantLogo' => $activeTenant ? $activeTenant->logo : null,
        ]);
    }

    /**
     * Store a newly created user (Solo Super Admin)
     */
    public function store(Request $request)
    {
   
    app()->instance('tenant_id', auth()->user()->tenant_id);
    $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => ['sometimes', 'required', 'string', 'email', 'max:255', 
                       Rule::unique('users')->ignore($user->id)],
            'company_name' => 'nullable|string|max:255',
            'role' => ['sometimes', 'required', Rule::in([
                User::ROLE_SUPER_ADMIN,
                User::ROLE_CLIENT,
                User::ROLE_UMBRELLA_GUEST,
                User::ROLE_GUEST
            ])],
            'is_active' => 'boolean',
        ]);

        $user->update($request->only([
            'name', 'email', 'company_name', 'role', 'is_active'
        ]));

        // Si es una petición API, retornar JSON
        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'Usuario actualizado exitosamente',
                'user' => $user->makeHidden(['password'])
            ]);
        }

        return redirect()->route('users')
            ->with('success', 'Usuario actualizado exitosamente');
    }

    /**
     * Remove the specified user (Soft Delete)
     */
    public function destroy(Request $request, User $user)
    {
    app()->instance('tenant_id', auth()->user()->tenant_id);
    // No permitir eliminar super admins
        if ($user->isSuperAdmin()) {
            if ($request->expectsJson()) {
                return response()->json(['error' => 'No se puede eliminar un Super Administrador'], 403);
            }
            return redirect()->route('users')->with('error', 'No se puede eliminar un Super Administrador');
        }

        // No permitir eliminar usuarios con eventos activos
        if ($user->isClient() && $user->events()->active()->exists()) {
            if ($request->expectsJson()) {
                return response()->json(['error' => 'No se puede eliminar un cliente con eventos activos'], 403);
            }
            return redirect()->route('users')->with('error', 'No se puede eliminar un cliente con eventos activos');
        }

        // Realizar borrado lógico (soft delete)
        $user->delete();

        if ($request->expectsJson()) {
            return response()->json(['message' => 'Usuario eliminado exitosamente'], 200);
        }

        return redirect()->route('users')->with('success', 'Usuario eliminado exitosamente (borrado lógico)');
    }

    /**
     * Reset user password
     */
    public function resetPassword(User $user): JsonResponse
    {
    app()->instance('tenant_id', auth()->user()->tenant_id);
    $temporaryPassword = Str::random(12);
        
        $user->update([
            'password' => Hash::make($temporaryPassword)
        ]);

        // Enviar nueva contraseña por email
        $this->sendCredentialsEmail($user, $temporaryPassword);

        return redirect()->route('users')
            ->with('success', 'Contraseña restablecida. Se ha enviado la nueva contraseña por email.');
    }

    /**
     * Toggle user active status
     */
    public function toggleStatus(User $user): JsonResponse
    {
    app()->instance('tenant_id', auth()->user()->tenant_id);
    $user->update(['is_active' => !$user->is_active]);

        $status = $user->is_active ? 'activado' : 'desactivado';

        return redirect()->route('users')
            ->with('success', "Usuario {$status} exitosamente");
    }

    /**
     * Get user statistics
     */
    public function statistics(User $user): JsonResponse
    {
    app()->instance('tenant_id', auth()->user()->tenant_id);
    $stats = [];

        if ($user->isClient()) {
            $stats = [
                'total_events' => $user->events()->count(),
                'active_events' => $user->events()->active()->count(),
                'published_events' => $user->events()->published()->count(),
                'draft_events' => $user->events()->where('status', 'borrador')->count(),
                'total_invitations' => $user->events()->withCount('invitations')->get()->sum('invitations_count'),
                'confirmed_invitations' => $user->events()
                    ->join('invitations', 'events.id', '=', 'invitations.event_id')
                    ->where('invitations.status', 'confirmada')
                    ->count(),
            ];
        }

        return Inertia::render('UserStats', [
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
            'stats' => $stats
        ]);
    }

    /**
     * Enviar credenciales por email
     */
    private function sendCredentialsEmail(User $user, string $password): void
    {
        try {
            Mail::to($user->email)->send(new UserCredentials($user, $password));
        } catch (\Exception $e) {
            \Log::error('Error enviando credenciales por email: ' . $e->getMessage());
            // No lanzar excepción para no interrumpir la creación del usuario
        }
    }

    /**
     * Enviar email de restablecimiento de contraseña
     */
    private function sendPasswordResetEmail(User $user, string $password): void
    {
        // TODO: Implementar el envío de email con nueva contraseña
        // Mail::to($user->email)->send(new PasswordResetMail($user, $password));
    }

    /**
     * Mostrar usuarios eliminados (soft deleted)
     */
    public function trashed(Request $request): JsonResponse
    {
    app()->instance('tenant_id', auth()->user()->tenant_id);
    $query = User::onlyTrashed();

        // Filtros opcionales
        if ($request->has('role')) {
            $query->withRole($request->role);
        }

        if ($request->has('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%')
                  ->orWhere('company_name', 'like', '%' . $request->search . '%');
            });
        }

        $users = $query->orderBy('deleted_at', 'desc')
                      ->paginate($request->get('per_page', 15));

        return Inertia::render('DeletedUsers', [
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
            'users' => $users
        ]);
    }

    /**
     * Restaurar usuario eliminado
     */
    public function restore($id): RedirectResponse
    {
    app()->instance('tenant_id', auth()->user()->tenant_id);
    $user = User::onlyTrashed()->findOrFail($id);
        $user->restore();

        return redirect()->route('users')->with('success', 'Usuario restaurado exitosamente');
    }

    /**
     * Eliminar permanentemente un usuario
     */
    public function forceDelete($id): RedirectResponse
    {
    app()->instance('tenant_id', auth()->user()->tenant_id);
    $user = User::onlyTrashed()->findOrFail($id);
        
        // No permitir eliminación permanente de super admins
        if ($user->isSuperAdmin()) {
            return redirect()->route('users.trashed')->with('error', 'No se puede eliminar permanentemente un Super Administrador');
        }

        $user->forceDelete();

        return redirect()->route('users.trashed')->with('success', 'Usuario eliminado permanentemente');
    }
}
