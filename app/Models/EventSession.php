<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventSession extends Model
{
    protected $fillable = [
        'event_id',
        'session_date',
        'session_datetime',
        'start_time',
        'end_time',
        'tenant_id',
    ];

    protected $casts = [
        'session_date' => 'date:Y-m-d',
        'session_datetime' => 'datetime',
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
     * Relación con el evento
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }



    // Método booted combinado arriba para evitar duplicidad
}
