<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class IdentifyTenant
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
   public function handle($request, Closure $next)
    {
        $tenantId = $request->header('X-Tenant-ID') ?? auth()->user()?->tenant_id;

        if (!$tenantId) {
            abort(403, 'Tenant no identificado');
        }

        app()->instance('tenant_id', $tenantId);

        return $next($request);
    }
}
