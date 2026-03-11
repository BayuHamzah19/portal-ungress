<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class AcademicYear extends Model
{
    use HasUuids;

    protected $fillable = [
        'year',
        'is_active'
    ];

    public function periods()
    {
        return $this->hasMany(AcademicPeriod::class);
    }
}
