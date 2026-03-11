<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Schedule extends Model
{
    use HasUuids;
    protected $fillable = ['course_id', 'lecturer_id', 'day', 'start_time', 'end_time', 'room'];
    public function course() { return $this->belongsTo(Course::class); }
    public function lecturer() { return $this->belongsTo(Lecturer::class); }
    public function enrollments() { return $this->hasMany(Enrollment::class); }
}
