<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Guest extends Model
{
    protected $fillable = [
        'invitation_id',
        'parent_guest_id',
        'name',
        'email',
        'phone',
        'zone',
        'seat_number',
        'row_number',
        'seat_id',
        'is_umbrella_guest',
        'status',
        'qr_code',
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
        'is_umbrella_guest' => 'boolean',
    ];

    // Estados posibles
    public const STATUS_PENDING = 'pendiente';
    public const STATUS_CONFIRMED = 'confirmada';
    public const STATUS_REJECTED = 'rechazada';
    public const STATUS_APPROVED = 'confirmada'; // Mapeo: aprobada -> confirmada

    public function invitation(): BelongsTo
    {
        return $this->belongsTo(Invitation::class);
    }

    /**
     * Invitado paraguas (padre)
     */
    public function parentGuest(): BelongsTo
    {
        return $this->belongsTo(Guest::class, 'parent_guest_id');
    }

    /**
     * Invitados hijos (del paraguas)
     */
    public function childGuests()
    {
        return $this->hasMany(Guest::class, 'parent_guest_id');
    }

    /**
     * Relación con butaca asignada
     */
    public function seat(): BelongsTo
    {
        return $this->belongsTo(Seat::class);
    }

    /**
     * Generar QR code único para el invitado y umbrella_code para invitados paraguas
     */
    public static function boot()
    {
        parent::boot();
        
        static::creating(function ($guest) {
            if (!$guest->qr_code) {
                $guest->qr_code = 'QR-GUEST-' . strtoupper(uniqid());
            }
            
            // Generar umbrella_code único para invitados paraguas
            if ($guest->is_umbrella_guest && !$guest->umbrella_code) {
                do {
                    $umbrellaCode = 'UMB-' . strtoupper(substr(uniqid(), -8));
                } while (self::where('umbrella_code', $umbrellaCode)->exists());
                
                $guest->umbrella_code = $umbrellaCode;
            }
        });
    }

    // Método booted combinado arriba para evitar duplicidad



}
