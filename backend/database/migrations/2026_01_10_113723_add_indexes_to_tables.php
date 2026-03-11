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
        Schema::table('users', function (Blueprint $table) {
            $table->index('role');
        });

        Schema::table('students', function (Blueprint $table) {
            $table->index('enrollment_year');
            $table->index('department_id');
        });

        Schema::table('departments', function (Blueprint $table) {
            // Already has foreignUuid which usually creates index, but for clarity
            $table->index('faculty_id');
        });

        Schema::table('schedules', function (Blueprint $table) {
            $table->index('course_id');
            $table->index('lecturer_id');
        });

        Schema::table('enrollments', function (Blueprint $table) {
            $table->index('student_id');
            $table->index('schedule_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['role']);
        });

        Schema::table('students', function (Blueprint $table) {
            $table->dropIndex(['enrollment_year']);
            $table->dropIndex(['department_id']);
        });

        Schema::table('departments', function (Blueprint $table) {
            $table->dropIndex(['faculty_id']);
        });

        Schema::table('schedules', function (Blueprint $table) {
            $table->dropIndex(['course_id']);
            $table->dropIndex(['lecturer_id']);
        });

        Schema::table('enrollments', function (Blueprint $table) {
            $table->dropIndex(['student_id']);
            $table->dropIndex(['schedule_id']);
        });
    }
};
