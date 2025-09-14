<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invitation extends Model
{
    protected $fillable = [
        'event_id',
        'qr_code',
        'confirmation_date',
        'is_editable',
        'ticket_type_id',
        'seat_id',
        'check_in_status',
        'tenant_id',
    ];

    protected $casts = [
        'confirmation_date' => 'datetime',
        'is_editable' => 'boolean',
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
        // Aquí puedes agregar cualquier otra lógica que existía en el otro método booted
    }

    public const STATUS_PENDING = 'pendiente';
    public const STATUS_CONFIRMED = 'confirmada';
    public const STATUS_CANCELLED = 'cancelada';
    public const STATUS_APPROVED = 'aprobada';
    public const STATUS_DECLINED = 'declinada';

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function guest(): HasOne
    {
        return $this->hasOne(Guest::class);
    }

    public function ticket(): HasOne
    {
        return $this->hasOne(Ticket::class);
    }

    /**
     * Relación con el tipo de entrada
     */
    public function ticketType(): BelongsTo
    {
        return $this->belongsTo(TicketType::class);
    }

    /**
     * Relación con la butaca asignada
     */
    public function seat(): BelongsTo
    {
        return $this->belongsTo(Seat::class);
    }

    /**
     * Todos los invitados de la invitación
     */
    public function guests(): HasMany
    {
        return $this->hasMany(Guest::class);
    }

    /**
     * Solo el invitado paraguas
     */
    public function umbrellaGuest()
    {
        return $this->hasOne(Guest::class)->where('is_umbrella_guest', true);
    }

    /**
     * Invitados normales (hijos del paraguas)
     */
    public function regularGuests(): HasMany
    {
        return $this->hasMany(Guest::class)->where('is_umbrella_guest', false);
    }

    /**
     * Relación con QRs individuales
     */
    public function individualQrs(): HasMany
    {
        return $this->hasMany(IndividualGuestQr::class);
    }


    // Método booted combinado arriba para evitar duplicidad

}
