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
            // Drop original unique constraint
            $table->dropUnique(['nim']);
            
            // Add faculty_id for easier composite unique filtering
            $table->foreignUuid('faculty_id')->nullable()->constrained('faculties')->onDelete('cascade');
        });

        // Seed faculty_id from departments
        \Illuminate\Support\Facades\DB::statement("
            UPDATE students SET faculty_id = (
                SELECT faculty_id FROM departments 
                WHERE departments.id = students.department_id
                LIMIT 1
            )
        ");

        Schema::table('students', function (Blueprint $table) {
            // Add composite unique
            $table->unique(['nim', 'faculty_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropUnique(['nim', 'faculty_id']);
            $table->dropColumn('faculty_id');
            $table->unique('nim');
        });
    }
};
