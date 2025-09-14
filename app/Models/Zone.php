<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Zone extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'venue_id',
        'name',
        'description',
        'capacity',
        'price',
        'is_active',
        'tenant_id',
    ];
    /**
     * Relación con el tenant
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    protected static function booted()
    {
        static::addGlobalScope(new TenantScope);
    }

    protected $casts = [
        'is_active' => 'boolean',
        'capacity' => 'integer',
        'price' => 'decimal:2'
    ];

    /**
     * Relación con el venue
     */
    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    /**
     * Relación con butacas
     */
    public function seats(): HasMany
    {
        return $this->hasMany(Seat::class);
    }

    /**
     * Scope para zonas activas
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Obtener butacas disponibles
     */
    public function getAvailableSeatsAttribute()
    {
        return $this->seats()->where('is_reserved', false)->where('is_active', true)->count();
    }

    /**
     * Obtener butacas ocupadas
     */
    public function getOccupiedSeatsAttribute()
    {
        return $this->seats()->where('is_reserved', true)->count();
    }

    /**
     * Verificar si la zona tiene capacidad disponible
     */
    public function hasAvailableCapacity(): bool
    {
        return $this->available_seats > 0;
    }



    // Método booted combinado arriba para evitar duplicidad


}
