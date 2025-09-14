<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Venue;
use Illuminate\Auth\Access\Response;

class VenuePolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'client']);
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Venue $venue): bool
    {
        \Log::info('VenuePolicy::view - Debug Info:', [
            'user_id' => $user->id,
            'user_role' => $user->role,
            'venue_id' => $venue->id,
            'venue_user_id' => $venue->user_id,
            'comparison_result' => $venue->user_id === $user->id
        ]);

        if ($user->role === 'super_admin') {
            \Log::info('VenuePolicy::view - Super admin access granted');
            return true;
        }

        if ($user->role === 'client') {
            $hasAccess = $venue->user_id === $user->id;
            \Log::info('VenuePolicy::view - Client access result:', ['has_access' => $hasAccess]);
            return $hasAccess;
        }

        \Log::info('VenuePolicy::view - Access denied - invalid role');
        return false;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'client']);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Venue $venue): bool
    {
        if ($user->role === 'super_admin') {
            return true;
        }

        if ($user->role === 'client') {
            return $venue->user_id === $user->id;
        }

        return false;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Venue $venue): bool
    {
        if ($user->role === 'super_admin') {
            return true;
        }

        if ($user->role === 'client') {
            return $venue->user_id === $user->id;
        }

        return false;
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Venue $venue): bool
    {
        return $this->delete($user, $venue);
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Venue $venue): bool
    {
        return $user->role === 'super_admin';
    }
}
