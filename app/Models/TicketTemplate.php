<?php

namespace App\Models;

use App\Scopes\TenantScope;

use Illuminate\Database\Eloquent\Model;

class TicketTemplate extends Model
{
    protected $fillable = [
        'name',
        'content',
        'available_variables',
        'tenant_id',
    ];

    protected $casts = [
        'available_variables' => 'array',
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
}
