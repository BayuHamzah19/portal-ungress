<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            // Drop unique nim + faculty_id from previous migration
            $table->dropUnique(['nim', 'faculty_id']);
            
            // Add unique nim + department_id
            $table->unique(['nim', 'department_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropUnique(['nim', 'department_id']);
            $table->unique(['nim', 'faculty_id']);
        });
    }
};
