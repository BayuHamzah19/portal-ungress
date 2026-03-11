<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class DocumentRequest extends Model
{
    use HasUuids;

    protected $fillable = [
        'student_id',
        'approver_id',
        'type',
        'file_path',
        'signed_file_path',
        'status',
        'verification_token',
        'comment'
    ];

    protected $casts = [
        'approver_id' => 'integer',
    ];

    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approver_id');
    }
}
