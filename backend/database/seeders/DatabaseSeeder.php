<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Faculty;
use App\Models\Department;
use App\Models\Student;
use App\Models\Lecturer;
use App\Models\Course;
use App\Models\Schedule;
use App\Models\Announcement;
use App\Models\Major;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $password = Hash::make('password123');

        // 1. ADMIN
        User::create([
            'email' => 'admin@ungres.ac.id',
            'password' => $password,
            'role' => 'ADMIN',
        ]);

        // 2. UNIVERSITAS GRESIK DATA
        // Format: 'Faculty Name' => [ 'Department Name' => ['Major Name 1', 'Major Name 2'] ]
        $data = [
            'Fakultas Ekonomi' => [
                'Manajemen' => ['S1 Manajemen'],
                'Akuntansi' => ['S1 Akuntansi']
            ],
            'Fakultas Hukum' => [
                'Ilmu Hukum' => ['S1 Ilmu Hukum']
            ],
            'Fakultas Teknik' => [
                'Teknik Sipil' => ['S1 Teknik Sipil'],
                'Teknik Mesin' => ['S1 Teknik Mesin'],
                'Teknik Elektro' => ['S1 Teknik Elektro'],
                'Teknik Industri' => ['S1 Teknik Industri'],
                'Teknik Informatika' => ['S1 Teknik Informatika']
            ],
            'Fakultas Keguruan dan Ilmu Pendidikan' => [
                'Pendidikan Matematika' => ['S1 Pendidikan Matematika'],
                'Pendidikan Bahasa Inggris' => ['S1 Pendidikan Bahasa Inggris']
            ],
            'Fakultas Pertanian' => [
                'Agroteknologi' => ['S1 Agroteknologi']
            ],
            'Fakultas Kesehatan' => [
                'Keperawatan' => ['S1 Keperawatan', 'Profesi Ners'],
                'Kebidanan' => ['D3 Kebidanan']
            ],
            'Fakultas Ilmu Sosial dan Ilmu Politik' => [
                'Ilmu Administrasi Negara' => ['S1 Ilmu Administrasi Negara']
            ],
        ];

        $firstDept = null;
        $firstMajor = null;
        $firstFaculty = null;
        foreach ($data as $facultyName => $departments) {
            $f = Faculty::create(['name' => $facultyName]);
            foreach ($departments as $deptName => $majors) {
                $d = Department::create([
                    'name' => $deptName,
                    'faculty_id' => $f->id
                ]);
                
                foreach ($majors as $majorName) {
                    $m = Major::create([
                        'name' => $majorName,
                        'department_id' => $d->id
                    ]);

                    if (!$firstDept) {
                        $firstDept = $d;
                        $firstMajor = $m;
                        $firstFaculty = $f;
                    }
                }
            }
        }

        // 3. DOSEN
        $dosenUser = User::create([
            'email' => 'dosen@ungres.ac.id',
            'password' => $password,
            'role' => 'DOSEN',
        ]);

        $lecturer = Lecturer::create([
            'nidn' => '12345678',
            'name' => 'Dr. Ahmad Fauzi, M.T.',
            'user_id' => $dosenUser->id,
        ]);

        // 4. MAHASISWA
        $mhsUser = User::create([
            'email' => 'mahasiswa@ungres.ac.id',
            'password' => $password,
            'role' => 'MAHASISWA',
        ]);

        $student = Student::create([
            'nim' => '2023010045',
            'name' => 'Budi Santoso',
            'user_id' => $mhsUser->id,
            'department_id' => $firstDept->id,
            'major_id' => $firstMajor->id,
            'faculty_id' => $firstFaculty->id,
            'enrollment_year' => '2023',
        ]);

        // Akun Request User
        $bayuUser = User::create([
            'email' => 'bayu@ungres.ac.id',
            'password' => $password,
            'role' => 'MAHASISWA',
        ]);

        Student::create([
            'nim' => '2023010001',
            'name' => 'Bayu Hamzah Nasikhin',
            'user_id' => $bayuUser->id,
            'department_id' => $firstDept->id,
            'major_id' => $firstMajor->id,
            'faculty_id' => $firstFaculty->id,
            'enrollment_year' => '2023',
        ]);

        // 5. Courses & Schedules
        $courses = [
            ['code' => 'MK01', 'name' => 'Pancasila', 'sks' => 2],
            ['code' => 'MK02', 'name' => 'Bahasa Indonesia', 'sks' => 2],
            ['code' => 'TIF401', 'name' => 'Pemrograman Web II', 'sks' => 3],
            ['code' => 'TIF402', 'name' => 'Sistem Operasi', 'sks' => 3],
            ['code' => 'TIF403', 'name' => 'Basis Data', 'sks' => 3],
        ];

        foreach ($courses as $c) {
            $course = Course::create(array_merge($c, [
                'department_id' => $firstDept->id,
                'major_id' => $firstMajor->id
            ]));

            Schedule::create([
                'course_id' => $course->id,
                'lecturer_id' => $lecturer->id,
                'day' => 'Senin',
                'start_time' => '08:00',
                'end_time' => '10:30',
                'room' => 'Gedung A R.302',
            ]);
        }

        // 6. Announcements
        Announcement::create([
            'title' => 'Selamat Datang di Portal UNGRES',
            'content' => 'Selamat datang di sistem informasi akademik Universitas Gresik yang baru.',
            'target' => 'SEMUA',
        ]);
        
        Announcement::create([
            'title' => 'Batas Akhir Input KRS',
            'content' => 'Segera lakukan perwalian dan input KRS sebelum 15 Januari 2026.',
            'target' => 'MAHASISWA',
        ]);
    }
}
