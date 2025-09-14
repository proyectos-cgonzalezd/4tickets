<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Event extends Model
{
    protected $fillable = [
        'name',
        'venue_id',
        'status',
        'client_id',
        'description',
        'tenant_id',
    ];

    // Estados del evento
    const STATUS_DRAFT = 'borrador';
    const STATUS_PUBLISHED = 'publicado';
    const STATUS_FINISHED = 'finalizado';
    const STATUS_CANCELLED = 'cancelado';

    // Array de estados válidos
    const VALID_STATUSES = [
        self::STATUS_DRAFT,
        self::STATUS_PUBLISHED,
        self::STATUS_FINISHED,
        self::STATUS_CANCELLED
    ];

    // Transiciones de estado válidas
    const STATUS_TRANSITIONS = [
        self::STATUS_DRAFT => [self::STATUS_PUBLISHED, self::STATUS_CANCELLED],
        self::STATUS_PUBLISHED => [self::STATUS_FINISHED, self::STATUS_CANCELLED],
        self::STATUS_FINISHED => [], // Estado final
        self::STATUS_CANCELLED => [] // Estado final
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

    /**
     * Relación con las invitaciones
     */
    public function invitations(): HasMany
    {
        return $this->hasMany(Invitation::class);
    }

    /**
     * Relación con el cliente/productor
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    /**
     * Relación con el recinto
     */
    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    /**
     * Relación con los tipos de entrada
     */
    public function ticketTypes(): HasMany
    {
        return $this->hasMany(TicketType::class);
    }

    /**
     * Relación con tickets a través de invitaciones
     */
    public function tickets()
    {
        return $this->hasManyThrough(Ticket::class, Invitation::class);
    }

    /**
     * Relación con códigos QR
     */
    public function qrCodes(): HasMany
    {
        return $this->hasMany(QrCode::class);
    }

    /**
     * Relación con sesiones
     */
    public function sessions(): HasMany
    {
        return $this->hasMany(EventSession::class);
    }


    /**
     * Scope para eventos activos
     */
    public function scopeActive($query)
    {
        return $query->where('status', '!=', self::STATUS_CANCELLED);
    }

    /**
     * Scope para eventos publicados
     */
    public function scopePublished($query)
    {
        return $query->where('status', self::STATUS_PUBLISHED);
    }

    /**
     * Obtener el número de invitaciones confirmadas
     */
    public function getConfirmedInvitationsCountAttribute(): int
    {
        return $this->invitations()->where('status', Invitation::STATUS_CONFIRMED)->count();
    }

    /**
     * Obtener el número de invitaciones pendientes
     */
    public function getPendingInvitationsCountAttribute(): int
    {
        return $this->invitations()->where('status', Invitation::STATUS_PENDING)->count();
    }

    /**
     * Verificar si se puede cambiar al estado especificado
     */
    public function canTransitionTo(string $newStatus): bool
    {
        if (!in_array($newStatus, self::VALID_STATUSES)) {
            return false;
        }

        $allowedTransitions = self::STATUS_TRANSITIONS[$this->status] ?? [];
        return in_array($newStatus, $allowedTransitions);
    }

    /**
     * Cambiar estado del evento con validación
     */
    public function changeStatus(string $newStatus): bool
    {
        if (!$this->canTransitionTo($newStatus)) {
            return false;
        }

        $this->status = $newStatus;
        return $this->save();
    }

    /**
     * Publicar evento (borrador -> publicado)
     */
    public function publish(): bool
    {
        return $this->changeStatus(self::STATUS_PUBLISHED);
    }

    /**
     * Finalizar evento (publicado -> finalizado)
     */
    public function finish(): bool
    {
        return $this->changeStatus(self::STATUS_FINISHED);
    }

    /**
     * Cancelar evento (cualquier estado -> cancelado)
     */
    public function cancel(): bool
    {
        return $this->changeStatus(self::STATUS_CANCELLED);
    }

    /**
     * Verificar si el evento está en borrador
     */
    public function isDraft(): bool
    {
        return $this->status === self::STATUS_DRAFT;
    }

    /**
     * Verificar si el evento está publicado
     */
    public function isPublished(): bool
    {
        return $this->status === self::STATUS_PUBLISHED;
    }

    /**
     * Verificar si el evento está finalizado
     */
    public function isFinished(): bool
    {
        return $this->status === self::STATUS_FINISHED;
    }

    /**
     * Verificar si el evento está cancelado
     */
    public function isCancelled(): bool
    {
        return $this->status === self::STATUS_CANCELLED;
    }

    /**
     * Obtener estados disponibles para transición
     */
    public function getAvailableTransitions(): array
    {
        return self::STATUS_TRANSITIONS[$this->status] ?? [];
    }

    /**
     * Obtener texto legible del estado
     */
    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            self::STATUS_DRAFT => 'Borrador',
            self::STATUS_PUBLISHED => 'Publicado',
            self::STATUS_FINISHED => 'Finalizado',
            self::STATUS_CANCELLED => 'Cancelado',
            default => 'Desconocido'
        };
    }

   
}
