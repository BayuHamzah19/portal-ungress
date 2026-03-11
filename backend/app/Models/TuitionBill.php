<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Concerns\HasUuids;

class TuitionBill extends Model
{
    use HasUuids;

    protected $fillable = [
        'student_id',
        'semester',
        'amount',
        'status',
        'va_number',
        'payment_channel',
        'paid_at'
    ];

    public function student()
    {
        return $this->belongsTo(Student::class);
    }
}
