<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Student extends Model
{
    use HasUuids;

    protected $fillable = [
        'nim',
        'name',
        'personal_email',
        'user_id',
        'mentor_id',
        'department_id',
        'faculty_id',
        'major_id',
        'enrollment_year',
        'status',
        'ukt_category',
        'phone',
        'address'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function mentor()
    {
        return $this->belongsTo(Lecturer::class, 'mentor_id');
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    public function major()
    {
        return $this->belongsTo(Major::class);
    }

    public function enrollments()
    {
        return $this->hasMany(Enrollment::class);
    }

    public function tuitionBills()
    {
        return $this->hasMany(TuitionBill::class);
    }
}
