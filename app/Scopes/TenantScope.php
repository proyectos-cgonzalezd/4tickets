<?php

namespace App\Scopes;

use Illuminate\Database\Eloquent\Scope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class TenantScope implements Scope
{
   public function apply(Builder $builder, Model $model)
    {
        $tenantId = app()->bound('tenant_id') ? app('tenant_id') : null;
        if ($tenantId !== null) {
            $builder->where($model->getTable() . '.tenant_id', $tenantId);
        }
    }

    /**
     * Permite quitar el scope de tenant si es necesario
     */
    public function remove(Builder $builder, Model $model)
    {
        $query = $builder->getQuery();
        $query->wheres = collect($query->wheres)
            ->reject(function ($where) use ($model) {
                return isset($where['column']) && $where['column'] === $model->getTable() . '.tenant_id';
            })->values()->all();
    }
}