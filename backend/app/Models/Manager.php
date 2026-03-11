<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;

class Manager extends Model
{
    use HasUuids;

    protected $fillable = [
        'name',
        'user_id',
        'department_id',
        'phone',
        'address',
        'signature_path'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function department()
    {
        return $this->belongsTo(Department::class);
    }
}
