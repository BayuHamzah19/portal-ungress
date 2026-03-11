<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

$tablesToDelete = [
    'user', 'student', 'lecturer', 'course', 'department', 
    'enrollment', 'faculty', 'schedule', 'announcement', 
    'major', 'manager', 'academic_period', 'academic_year',
    '_prisma_migrations', 'sessions', 'cache', 'cache_locks', 'job_batches'
];

echo "--- MEMULAI PEMBERSIHAN DATABASE ---\n";

DB::statement('SET FOREIGN_KEY_CHECKS=0;');

foreach ($tablesToDelete as $table) {
    if (Schema::hasTable($table)) {
        Schema::drop($table);
        echo "✅ Tabel '$table' berhasil dihapus.\n";
    } else {
        echo "ℹ️ Tabel '$table' tidak ditemukan, dilewati.\n";
    }
}

DB::statement('SET FOREIGN_KEY_CHECKS=1;');

echo "--- DATABASE SEKARANG BERSIH! ---\n";
