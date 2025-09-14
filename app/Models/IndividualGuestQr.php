<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IndividualGuestQr extends Model
{
    use HasFactory;

    protected $fillable = [
        'invitation_id',
        'guest_type',
        'guest_id',
        'qr_code',
        'status',
        'approved_by',
        'approved_at',
        'declined_by',
        'declined_at',
        'confirmed_at',
        'tenant_id',
    ];

    protected $casts = [
        'approved_at' => 'datetime',
        'declined_at' => 'datetime',
        'confirmed_at' => 'datetime',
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

    // Estados posibles
    public const STATUS_PENDING = 'pendiente';
    public const STATUS_APPROVED = 'aprobada';
    public const STATUS_DECLINED = 'declinada';
    public const STATUS_CONFIRMED = 'confirmada';

    // Tipos de invitado
    public const GUEST_TYPE_MAIN = 'main';
    public const GUEST_TYPE_ADDITIONAL = 'additional';

    /**
     * Relación con la invitación
     */
    public function invitation(): BelongsTo
    {
        return $this->belongsTo(Invitation::class);
    }

    /**
     * Usuario que aprobó
     */
    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    /**
     * Usuario que declinó
     */
    public function declinedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'declined_by');
    }

    /**
     * Obtener el invitado principal
     */
    public function mainGuest(): BelongsTo
    {
        return $this->belongsTo(Guest::class, 'guest_id')->where('guest_type', self::GUEST_TYPE_MAIN);
    }

    /**
     * Obtener el invitado asociado
     */
    public function guest(): BelongsTo
    {
        return $this->belongsTo(Guest::class, 'guest_id');
    }

    /**
     * Generar código QR único
     */
    public static function generateUniqueQrCode(): string
    {
        do {
            $qrCode = 'QR-' . strtoupper(substr(md5(uniqid(rand(), true)), 0, 10));
        } while (self::where('qr_code', $qrCode)->exists());

        return $qrCode;
    }


    // Método booted combinado arriba para evitar duplicidad


}
