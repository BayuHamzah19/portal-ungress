<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Lecturer extends Model
{
    use HasUuids;
    protected $fillable = ['nidn', 'name', 'user_id', 'phone', 'address', 'faculty_id', 'department_id', 'major_id', 'dpa_status', 'is_dpa', 'signature_path'];

    public function user() { return $this->belongsTo(User::class); }
    public function faculty() { return $this->belongsTo(Faculty::class); }
    public function department() { return $this->belongsTo(Department::class); }
    public function major() { return $this->belongsTo(Major::class); }
    public function mentoredStudents() { return $this->hasMany(Student::class, 'mentor_id'); }
}
