<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class AcademicPeriod extends Model
{
    use HasUuids;

    protected $fillable = [
        'academic_year_id',
        'semester',
        'code',
        'is_active',
        'start_date',
        'end_date'
    ];

    public function academicYear()
    {
        return $this->belongsTo(AcademicYear::class);
    }
}
