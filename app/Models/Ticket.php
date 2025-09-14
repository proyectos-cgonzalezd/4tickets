<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Ticket extends Model
{
    protected $fillable = [
        'invitation_id',
        'ticket_code',
        'qr_code',
        'status',
        'used_at',
        'seat_number',
        'row_number',
        'zone',
        'rate_type',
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
        'used_at' => 'datetime',
    ];

    public const STATUS_ACTIVE = 'active';
    public const STATUS_USED = 'used';
    public const STATUS_CANCELLED = 'cancelled';

    public function invitation(): BelongsTo
    {
        return $this->belongsTo(Invitation::class);
    }

    /**
     * Scope para tickets activos
     */
    public function scopeActive($query)
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    /**
     * Scope para tickets usados
     */
    public function scopeUsed($query)
    {
        return $query->where('status', self::STATUS_USED);
    }

    /**
     * Verificar si el ticket está activo
     */
    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    /**
     * Verificar si el ticket fue usado
     */
    public function isUsed(): bool
    {
        return $this->status === self::STATUS_USED;
    }

    public function getEventAttribute()
    {
        return $this->invitation->event;
    }

    public function getGuestAttribute()
    {
        return $this->invitation->guest;
    }


    // Método booted combinado arriba para evitar duplicidad

}
