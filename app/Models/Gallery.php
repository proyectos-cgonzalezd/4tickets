<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Str;

class Gallery extends Model
{
    protected $fillable = [
        'name',
        'email',
        'hash',
        'type',
        'send',
        'send_download',
        'copy_emails',
        'copy_email',
        'event_id',
        'cargo',
        'empresa',
        'sector',
        'gestion',
        'responsable',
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
        'copy_emails' => 'array',
    ];

    /**
     * Relación con los tickets legacy
     */
    public function legacyTickets(): HasMany
    {
        return $this->hasMany(LegacyTicket::class);
    }

    /**
     * Relación con el evento
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /**
     * Relación muchos a muchos con sesiones del evento
     */
    public function sessions(): BelongsToMany
    {
        return $this->belongsToMany(EventSession::class, 'gallery_sessions', 'gallery_id', 'event_session_id');
    }

    /**
     * Generar hash único para la galería
     */
    public static function generateUniqueHash(string $email): string
    {
        return str_replace('.', '', password_hash($email, PASSWORD_DEFAULT));
    }

    /**
     * Contar tickets confirmados
     */
    public function getConfirmedTicketsCountAttribute(): int
    {
        return $this->legacyTickets()->where('booking_status', 1)->count();
    }

    /**
     * Contar tickets descargados
     */
    public function getDownloadedTicketsCountAttribute(): int
    {
        return $this->legacyTickets()->where('download_count', '>', 0)->count();
    }

    /**
     * Total de tickets
     */
    public function getTotalTicketsCountAttribute(): int
    {
        return $this->legacyTickets()->count();
    }


    // Método booted combinado arriba para evitar duplicidad

}
