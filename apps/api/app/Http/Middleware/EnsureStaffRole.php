<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureStaffRole
{
    public function handle(Request $request, Closure $next, ?string $permission = null): Response
    {
        $user = $request->user();

        if (! $user || ! $user->is_active || ! $user->isStaff()) {
            return response()->json([
                'message' => 'Forbidden. Staff authorization required.',
            ], 403);
        }

        if ($permission !== null && ! $user->hasRole('owner') && ! $user->can($permission)) {
            return response()->json([
                'message' => "Forbidden. Missing permission: {$permission}",
            ], 403);
        }

        return $next($request);
    }
}
