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
        Schema::create('majors', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->foreignUuid('department_id')->constrained('departments')->onDelete('cascade');
            $table->timestamps();
        });

        // Add major_id to students and courses
        Schema::table('students', function (Blueprint $table) {
            $table->foreignUuid('major_id')->nullable()->constrained('majors')->onDelete('set null');
        });

        Schema::table('courses', function (Blueprint $table) {
            $table->foreignUuid('major_id')->nullable()->constrained('majors')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->dropForeign(['major_id']);
            $table->dropColumn('major_id');
        });

        Schema::table('students', function (Blueprint $table) {
            $table->dropForeign(['major_id']);
            $table->dropColumn('major_id');
        });

        Schema::dropIfExists('majors');
    }
};
