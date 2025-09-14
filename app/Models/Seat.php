<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Seat extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'zone_id',
        'row',
        'number',
        'is_reserved',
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
        'is_reserved' => 'boolean',
        'is_active' => 'boolean',
        'number' => 'integer'
    ];

    /**
     * Relación con la zona
     */
    public function zone(): BelongsTo
    {
        return $this->belongsTo(Zone::class);
    }

    /**
     * Relación con invitaciones
     */
    public function invitations()
    {
        return $this->hasMany(Invitation::class);
    }

    /**
     * Scope para butacas activas
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope para butacas disponibles
     */
    public function scopeAvailable($query)
    {
        return $query->where('is_reserved', false)->where('is_active', true);
    }

    /**
     * Scope para butacas reservadas
     */
    public function scopeReserved($query)
    {
        return $query->where('is_reserved', true);
    }

    /**
     * Reservar la butaca
     */
    public function reserve(): bool
    {
        if ($this->is_reserved || !$this->is_active) {
            return false;
        }
        
        $this->update(['is_reserved' => true]);
        return true;
    }

    /**
     * Liberar la butaca
     */
    public function release(): bool
    {
        if (!$this->is_reserved) {
            return false;
        }
        
        $this->update(['is_reserved' => false]);
        return true;
    }

    /**
     * Verificar si la butaca está disponible
     */
    public function isAvailable(): bool
    {
        return !$this->is_reserved && $this->is_active;
    }

    /**
     * Obtener identificador de butaca
     */
    public function getSeatIdentifierAttribute(): string
    {
        return $this->row ? "{$this->row}-{$this->number}" : (string) $this->number;
    }

    // Método booted combinado arriba para evitar duplicidad

}
