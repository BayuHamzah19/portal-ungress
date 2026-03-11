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
        Schema::table('lecturers', function (Blueprint $table) {
            $table->enum('dpa_status', ['NONE', 'PENDING', 'APPROVED', 'REJECTED'])->default('NONE')->after('major_id');
            $table->boolean('is_dpa')->default(false)->after('dpa_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('lecturers', function (Blueprint $table) {
            $table->dropColumn(['dpa_status', 'is_dpa']);
        });
    }
};
