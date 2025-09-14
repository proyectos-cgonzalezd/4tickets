<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class LegacyTicket extends Model
{
    protected $fillable = [
        'name',
        'email',
        'copy_email',
        'seat',
        'row',
        'chair',
        'type',
        'booking_status',
        'zone_id',
        'seat_id',
        'ticket_type_id',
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

    const STATUS_PENDING = 0;
    const STATUS_CONFIRMED = 1;
    const STATUS_REJECTED = 2;

    /**
     * Relación con la galería
     */
    public function gallery(): BelongsTo
    {
        return $this->belongsTo(Gallery::class);
    }

    /**
     * Obtener el estado en texto
     */
    public function getStatusTextAttribute(): string
    {
        return match($this->booking_status) {
            self::STATUS_PENDING => 'Pendiente',
            self::STATUS_CONFIRMED => 'Confirmado',
            self::STATUS_REJECTED => 'Rechazado',
            default => 'Desconocido'
        };
    }

    /**
     * Obtener el color del estado
     */
    public function getStatusColorAttribute(): string
    {
        return match($this->booking_status) {
            self::STATUS_PENDING => 'orange',
            self::STATUS_CONFIRMED => 'green',
            self::STATUS_REJECTED => 'red',
            default => 'gray'
        };
    }

    /**
     * Verificar si está confirmado
     */
    public function isConfirmed(): bool
    {
        return $this->booking_status === self::STATUS_CONFIRMED;
    }

    /**
     * Verificar si ha sido descargado
     */
    public function isDownloaded(): bool
    {
        return $this->download_count > 0;
    }

    /**
     * Relación con sesiones de eventos (many-to-many)
     */
    public function sessions(): BelongsToMany
    {
        return $this->belongsToMany(EventSession::class, 'legacy_ticket_sessions', 'legacy_ticket_id', 'event_session_id');
    }

    /**
     * Relación con la zona
     */
    public function zone(): BelongsTo
    {
        return $this->belongsTo(\App\Models\Zone::class);
    }

    /**
     * Relación con el asiento
     */
    public function seatModel(): BelongsTo
    {
        return $this->belongsTo(Seat::class, 'seat_id');
    }

    /**
     * Relación con el tipo de ticket
     */
    public function ticketType(): BelongsTo
    {
        return $this->belongsTo(TicketType::class, 'ticket_type_id');
    }


    // Método booted combinado arriba para evitar duplicidad
}
