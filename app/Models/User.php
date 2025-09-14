<?php

namespace App\Models;

use App\Scopes\TenantScope;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    // Roles del sistema
    public const ROLE_SUPER_ADMIN = 'super_admin';
    public const ROLE_CLIENT = 'client';
    public const ROLE_UMBRELLA_GUEST = 'umbrella_guest';
    public const ROLE_GUEST = 'guest';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'company_name',
        'is_active',
        'tenant_id'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Relación con eventos (para clientes)
     */
    public function events(): HasMany
    {
        return $this->hasMany(Event::class, 'client_id');
    }

    /**
     * Verificar si el usuario tiene un rol específico
     */
    public function hasRole(string $role): bool
    {
        return $this->role === $role;
    }

    /**
     * Verificar si es Super Admin
     */
    public function isSuperAdmin(): bool
    {
        return $this->hasRole(self::ROLE_SUPER_ADMIN);
    }

    /**
     * Verificar si es Cliente
     */
    public function isClient(): bool
    {
        return $this->hasRole(self::ROLE_CLIENT);
    }

    /**
     * Verificar si es Invitado Paraguas
     */
    public function isUmbrellaGuest(): bool
    {
        return $this->hasRole(self::ROLE_UMBRELLA_GUEST);
    }

    /**
     * Verificar si es Invitado
     */
    public function isGuest(): bool
    {
        return $this->hasRole(self::ROLE_GUEST);
    }

    /**
     * Scope para filtrar por rol
     */
    public function scopeWithRole($query, string $role)
    {
        return $query->where('role', $role);
    }

    /**
     * Scope para usuarios activos
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }



    protected static function booted()
    {
        static::addGlobalScope(new TenantScope);
    }


    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }


}
