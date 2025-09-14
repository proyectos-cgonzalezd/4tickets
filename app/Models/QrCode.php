<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QrCode extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'group_name',
        'type',
        'zone',
        'row',
        'seat',
        'event_id',
        'invitation_id',
        'guest_id',
        'status',
        'assigned_at',
        'used_at',
        'download_count',
        'last_download_at',
        'image_path',
        'tenant_id',
    ];

    protected $casts = [
        'assigned_at' => 'datetime',
        'used_at' => 'datetime',
        'last_download_at' => 'datetime',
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

    // Constantes para tipos de acceso
    public const TYPE_GENERIC = 0;
    public const TYPE_ALL_ACCESS = 1;
    public const TYPE_GALA_FOYER = 2;
    public const TYPE_GALA = 3;

    // Constantes para estados
    public const STATUS_AVAILABLE = 'available';
    public const STATUS_ASSIGNED = 'assigned';
    public const STATUS_USED = 'used';

    /**
     * Relación con evento
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /**
     * Relación con invitación
     */
    public function invitation(): BelongsTo
    {
        return $this->belongsTo(Invitation::class);
    }

    /**
     * Relación con invitado
     */
    public function guest(): BelongsTo
    {
        return $this->belongsTo(Guest::class);
    }

    /**
     * Scope para QRs disponibles
     */
    public function scopeAvailable($query)
    {
        return $query->where('status', self::STATUS_AVAILABLE);
    }

    /**
     * Scope para QRs asignados
     */
    public function scopeAssigned($query)
    {
        return $query->where('status', self::STATUS_ASSIGNED);
    }

    /**
     * Scope para QRs usados
     */
    public function scopeUsed($query)
    {
        return $query->where('status', self::STATUS_USED);
    }

    /**
     * Scope por tipo de acceso
     */
    public function scopeByType($query, $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope por evento
     */
    public function scopeByEvent($query, $eventId)
    {
        return $query->where('event_id', $eventId);
    }

    /**
     * Asignar QR a invitado
     */
    public function assignToGuest($guestId, $invitationId = null)
    {
        $this->update([
            'guest_id' => $guestId,
            'invitation_id' => $invitationId,
            'status' => self::STATUS_ASSIGNED,
            'assigned_at' => now(),
        ]);
    }

    /**
     * Marcar QR como usado
     */
    public function markAsUsed()
    {
        $this->update([
            'status' => self::STATUS_USED,
            'used_at' => now(),
        ]);
    }

    /**
     * Incrementar contador de descargas
     */
    public function incrementDownload()
    {
        $this->increment('download_count');
        $this->update(['last_download_at' => now()]);
    }

    /**
     * Liberar QR (volver a disponible)
     */
    public function release()
    {
        $this->update([
            'guest_id' => null,
            'invitation_id' => null,
            'status' => self::STATUS_AVAILABLE,
            'assigned_at' => null,
            'used_at' => null,
        ]);
    }

    /**
     * Obtener nombre del tipo de acceso
     */
    public function getTypeNameAttribute()
    {
        $types = [
            self::TYPE_GENERIC => 'Genérica',
            self::TYPE_ALL_ACCESS => 'All Access',
            self::TYPE_GALA_FOYER => 'Gala + Foyer',
            self::TYPE_GALA => 'Gala',
        ];

        return $types[$this->type] ?? 'Desconocido';
    }

    /**
     * Verificar si está disponible
     */
    public function isAvailable(): bool
    {
        return $this->status === self::STATUS_AVAILABLE;
    }

    /**
     * Verificar si está asignado
     */
    public function isAssigned(): bool
    {
        return $this->status === self::STATUS_ASSIGNED;
    }

    /**
     * Verificar si está usado
     */
    public function isUsed(): bool
    {
        return $this->status === self::STATUS_USED;
    }


    // Método booted combinado arriba para evitar duplicidad


}
