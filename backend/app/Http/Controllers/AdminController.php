<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Student;
use App\Models\Lecturer;
use App\Models\Course;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\Announcement;
use App\Models\Major;
use App\Models\Manager;
use App\Models\AcademicYear;
use App\Models\AcademicPeriod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function getHierarchicalStats(Request $request)
    {
        $year = $request->enrollment_year && $request->enrollment_year !== 'Semua' ? $request->enrollment_year : null;
        $status = $request->status;
        $departmentId = $request->department_id;

        if ($departmentId) {
            $majors = Major::where('department_id', $departmentId)
                ->withCount(['students' => function($sq) use ($year, $status) {
                    if ($year) $sq->where('enrollment_year', $year);
                    if ($status) $sq->where('status', $status);
                }])->get();
            return response()->json($majors);
        }

        $faculties = Faculty::with(['departments' => function($q) use ($year, $status) {
            $q->withCount(['students' => function($sq) use ($year, $status) {
                if ($year) $sq->where('enrollment_year', $year);
                if ($status) $sq->where('status', $status);
            }]);
        }])->get();

        $stats = $faculties->map(function($fac) use ($year) {
            $totalInFaculty = $fac->departments->sum('students_count');
            return [
                'id' => $fac->id,
                'name' => $fac->name,
                'departments_count' => $fac->departments->count(),
                'students_count' => $totalInFaculty,
                'departments' => $fac->departments->map(function($dept) {
                    return [
                        'id' => $dept->id,
                        'name' => $dept->name,
                        'students_count' => $dept->students_count
                    ];
                })
            ];
        });

        return response()->json($stats);
    }

    public function getStudents(Request $request)
    {
        $query = Student::with(['user', 'department.faculty', 'major']);

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('nim', 'like', '%' . $request->search . '%');
            });
        }

        if ($request->faculty_id) {
            $query->whereHas('department', function($q) use ($request) {
                $q->where('faculty_id', $request->faculty_id);
            });
        }

        if ($request->department_id) {
            $query->where('department_id', $request->department_id);
        }

        if ($request->major_id) {
            $query->where('major_id', $request->major_id);
        }

        if ($request->enrollment_year && $request->enrollment_year !== 'Semua') {
            $query->where('enrollment_year', $request->enrollment_year);
        }

        if ($request->status) {
            $query->where('status', $request->status);
        }

        // Standard sorting by NIM for class assignment consistency
        $students = $query->orderBy('nim', 'asc')->paginate($request->per_page ?? 15);

        // Logic for automatic class assignment
        // Class size constant (can be moved to config later)
        $classSize = 40;

        if ($request->department_id && $request->enrollment_year && $request->enrollment_year !== 'Semua') {
            $currentPage = $students->currentPage();
            $perPage = $students->perPage();
            $baseRank = ($currentPage - 1) * $perPage;

            $students->getCollection()->transform(function ($student, $index) use ($classSize, $baseRank) {
                $globalIndex = $baseRank + $index;
                $classIndex = floor($globalIndex / $classSize);
                $classLetter = chr(65 + ($classIndex % 26));
                $student->class_label = "Kelas " . $classLetter;
                return $student;
            });
        } else {
            // If not filtered by dept/year, class assignment is complex to do efficiently in real-time.
            // We'll set it to a default or skip for performance.
            $students->getCollection()->transform(function ($student) {
                $student->class_label = "-";
                return $student;
            });
        }

        return $students;
    }

    public function storeStudent(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'nim' => [
                'required',
                'string',
                \Illuminate\Validation\Rule::unique('students')->where(function ($query) use ($request) {
                    return $query->where('major_id', $request->major_id);
                })
            ],
            'department_id' => 'required',
            'major_id' => 'required|exists:majors,id',
            'enrollment_year' => 'nullable|integer',
            'phone' => 'nullable|string',
            'personal_email' => 'nullable|email',
            'ukt_category' => 'required|string',
            'password' => 'nullable|min:6'
        ]);

        $nameParts = array_values(array_filter(explode(' ', trim($request->name))));
        $prefix = strtolower($nameParts[0]);
        if (count($nameParts) > 1) {
            $prefix .= strtolower($nameParts[1]);
        }
        $prefix = preg_replace('/[^a-z0-9]/', '', $prefix);
        
        $baseEmail = $prefix . '.' . strtolower($request->nim);
        $generatedEmail = $baseEmail . '@gucyber.ac.id';

        // Fix Email Collision
        $counter = 1;
        while (User::where('email', $generatedEmail)->exists()) {
            $generatedEmail = $baseEmail . $counter . '@gucyber.ac.id';
            $counter++;
        }

        $randomPassword = $request->password ?: Str::random(8);

        return DB::transaction(function () use ($request, $generatedEmail, $randomPassword) {
            $user = User::create([
                'email' => $generatedEmail,
                'password' => Hash::make($randomPassword),
                'password_plain' => $randomPassword,
                'role' => 'MAHASISWA'
            ]);

            $dept = Department::findOrFail($request->department_id);

            // Find an available DPA in this department
            $assignedDpaId = Lecturer::where('department_id', $request->department_id)
                ->where('is_dpa', true)
                ->withCount('mentoredStudents') // We need to add this relationship to Lecturer model or just count manually
                ->orderBy('mentored_students_count', 'asc')
                ->first()?->id;

            $student = Student::create([
                'name' => $request->name,
                'nim' => $request->nim,
                'user_id' => $user->id,
                'mentor_id' => $assignedDpaId, // Automatically assigned
                'department_id' => $request->department_id,
                'major_id' => $request->major_id,
                'faculty_id' => $dept->faculty_id,
                'enrollment_year' => $request->enrollment_year ?: date('Y'),
                'phone' => $request->phone,
                'personal_email' => $request->personal_email,
                'ukt_category' => $request->ukt_category ?: 'K1'
            ])->load(['user', 'major', 'department.faculty']);

            $student->generated_password = $randomPassword; // Temporary for response
            return $student;
        });
    }

    public function deleteStudent($id)
    {
        $student = Student::findOrFail($id);
        $user = $student->user;
        $student->delete();
        if ($user) $user->delete();
        return response()->json(['message' => 'Mahasiswa berhasil dihapus']);
    }

    public function updateStudentStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|string']);
        $student = Student::findOrFail($id);
        $student->update(['status' => $request->status]);
        return response()->json(['message' => 'Status mahasiswa berhasil diperbarui.']);
    }

    public function importStudents(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,xls,csv'
        ]);

        $file = $request->file('file');
        $spreadsheet = \PhpOffice\PhpSpreadsheet\IOFactory::load($file->getRealPath());
        $sheet = $spreadsheet->getActiveSheet();
        $rows = $sheet->toArray();

        // Skip first row if it's a header
        $header = array_shift($rows);
        
        if (empty($rows)) {
            return response()->json(['message' => 'File Excel kosong atau tidak memiliki data.'], 400);
        }

        $imported = 0;
        $errors = [];

        DB::beginTransaction();
        try {
            foreach ($rows as $index => $row) {
                // Basic validation: must have Name and NIM
                if (empty(trim($row[0] ?? '')) || empty(trim($row[1] ?? ''))) continue;

                $name = trim($row[0]);
                $nim = trim($row[1]);
                $year = trim($row[2] ?? '') ?: date('Y');
                $prodiName = trim($row[3] ?? '');
                $jurusanName = trim($row[4] ?? '');
                $facultyName = trim($row[5] ?? '');
                $uktCategory = trim($row[6] ?? 'K1');
                $inputEmail = trim($row[7] ?? '');
                $inputPassword = trim($row[8] ?? '');
                $personalEmail = trim($row[9] ?? '');
                $phone = null; // Removed from template based on user request/image

                // 1. Find Faculty
                $faculty = Faculty::where('name', 'like', "%{$facultyName}%")->first();
                if (!$faculty) {
                    $errors[] = "Baris " . ($index + 2) . ": Fakultas '{$facultyName}' tidak ditemukan di database.";
                    continue;
                }

                // 2. Find Department within that faculty
                $dept = Department::where('faculty_id', $faculty->id)
                                  ->where('name', 'like', "%{$jurusanName}%")
                                  ->first();
                if (!$dept) {
                    // Fallback: search globally if not found in specific faculty, maybe faculty name mismatch
                    $deptGlobal = Department::where('name', 'like', "%{$jurusanName}%")->first();
                    if ($deptGlobal) {
                        $dept = $deptGlobal;
                        $faculty = $dept->faculty; // Correct the faculty if department found elsewhere
                    } else {
                        $errors[] = "Baris " . ($index + 2) . ": Jurusan '{$jurusanName}' tidak ditemukan.";
                        continue;
                    }
                }

                // 3. Find Major (Prodi) within that department
                $major = Major::where('department_id', $dept->id)
                              ->where('name', 'like', "%{$prodiName}%")
                              ->first();
                if (!$major) {
                    // Fallback: search globally if not found in specific dept
                    $majorGlobal = Major::where('name', 'like', "%{$prodiName}%")->first();
                    if ($majorGlobal) {
                        $major = $majorGlobal;
                        $dept = $major->department;
                        $faculty = $dept->faculty;
                    } else {
                        // Create Major if it looks like a valid name? No, let's keep it strict but informative
                        $errors[] = "Baris " . ($index + 2) . ": Prodi '{$prodiName}' tidak ditemukan.";
                        continue;
                    }
                }

                // Handle Email & Collision
                $email = $inputEmail;
                if (!$email || $email === 'Otomatis Diisikan Oleh System') {
                    $nameParts = array_values(array_filter(explode(' ', trim($name))));
                    $prefix = strtolower($nameParts[0]);
                    if (count($nameParts) > 1) {
                        $prefix .= strtolower($nameParts[1]);
                    }
                    $prefix = preg_replace('/[^a-z0-9]/', '', $prefix);
                    $baseEmail = $prefix . '.' . strtolower($nim);
                    $email = $baseEmail . '@gucyber.ac.id';

                    $counter = 1;
                    while (User::where('email', $email)->exists()) {
                        $email = $baseEmail . $counter . '@gucyber.ac.id';
                        $counter++;
                    }
                }

                // Check unique constraint nim + major_id
                if (Student::where('nim', $nim)->where('major_id', $major->id)->exists()) {
                    $errors[] = "Baris " . ($index + 2) . ": NIM {$nim} sudah ada di program studi {$major->name}.";
                    continue;
                }

                $password = ($inputPassword && $inputPassword !== 'Otomatis Diisikan Oleh System') ? $inputPassword : Str::random(8);
                $user = User::create([
                    'email' => $email,
                    'password' => Hash::make($password),
                    'password_plain' => $password,
                    'role' => 'MAHASISWA'
                ]);

                Student::create([
                    'name' => $name,
                    'nim' => $nim,
                    'user_id' => $user->id,
                    'department_id' => $dept->id,
                    'major_id' => $major->id,
                    'faculty_id' => $faculty->id,
                    'enrollment_year' => $year,
                    'phone' => $phone,
                    'personal_email' => $personalEmail,
                    'ukt_category' => $uktCategory
                ]);

                $imported++;
            }
            DB::commit();
            
            $msg = "Berhasil mengimpor {$imported} mahasiswa.";
            if (count($errors) > 0) {
                $msg .= " Namun terdapat " . count($errors) . " baris bermasalah.";
            }

            return response()->json([
                'message' => $msg,
                'imported_count' => $imported,
                'errors' => $errors
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Gagal mengimpor file: ' . $e->getMessage()], 500);
        }
    }

    // LECTURERS
    public function getLecturers(Request $request)
    {
        $query = Lecturer::with(['user', 'faculty', 'department', 'major']);
        
        if ($request->search) {
            $query->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('nidn', 'like', '%' . $request->search . '%');
        }

        return $query->orderBy('created_at', 'desc')->paginate($request->per_page ?? 15);
    }

    public function storeLecturer(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'nidn' => 'required|string|unique:lecturers,nidn',
            'email' => 'required|email|unique:users,email',
            'phone' => 'nullable|string',
            'faculty_id' => 'nullable|exists:faculties,id',
            'department_id' => 'nullable|exists:departments,id',
            'major_id' => 'nullable|exists:majors,id',
            'password' => 'required|min:6'
        ]);

        return DB::transaction(function () use ($request) {
            $user = User::create([
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'password_plain' => $request->password,
                'role' => 'DOSEN'
            ]);

            return Lecturer::create([
                'name' => $request->name,
                'nidn' => $request->nidn,
                'phone' => $request->phone,
                'faculty_id' => $request->faculty_id,
                'department_id' => $request->department_id,
                'major_id' => $request->major_id,
                'user_id' => $user->id
            ])->load(['user', 'faculty', 'department', 'major']);
        });
    }

    public function deleteLecturer($id)
    {
        $lecturer = Lecturer::findOrFail($id);
        User::where('id', $lecturer->user_id)->delete();
        $lecturer->delete();
        return response()->json(['message' => 'Lecturer deleted successfully']);
    }

    // COURSES
    public function getCourses(Request $request)
    {
        $query = Course::with('department');
        
        if ($request->search) {
            $query->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('code', 'like', '%' . $request->search . '%');
        }

        if ($request->department_id) {
            $query->where('department_id', $request->department_id);
        }

        return $query->orderBy('code', 'asc')->paginate($request->per_page ?? 20);
    }

    public function storeCourse(Request $request)
    {
        $user = $request->user();
        
        // For security, if manager, force their department_id
        if ($user->role === 'PENGELOLA') {
            $manager = $user->manager;
            if (!$manager) {
                return response()->json(['message' => 'Manager profile not found'], 403);
            }
            $request->merge(['department_id' => $manager->department_id]);
        }

        $request->validate([
            'code' => 'required|string|unique:courses,code',
            'name' => 'required|string',
            'sks' => 'required|integer',
            'department_id' => 'required|exists:departments,id'
        ]);

        $course = Course::create($request->all());
        return response()->json($course->load('department'), 201);
    }

    public function deleteCourse($id)
    {
        Course::findOrFail($id)->delete();
        return response()->json(['message' => 'Course deleted successfully']);
    }

    // DEPARTMENTS
    public function getDepartments(Request $request)
    {
        $query = Department::with('faculty');
        if ($request->faculty_id) {
            $query->where('faculty_id', $request->faculty_id);
        }
        return $query->orderBy('name', 'asc')->get(); // Departments stay get() but with optional filter, usually not too many
    }

    public function storeDepartment(Request $request)
    {
        $request->validate([
            'name' => 'required|string|unique:departments,name',
            'faculty_id' => 'nullable',
            'new_faculty_name' => 'nullable|string'
        ]);

        return DB::transaction(function () use ($request) {
            $facultyId = $request->faculty_id;

            if ($request->new_faculty_name) {
                $faculty = Faculty::firstOrCreate(['name' => $request->new_faculty_name]);
                $facultyId = $faculty->id;
            }

            if (!$facultyId) {
                return response()->json(['message' => 'Fakultas harus dipilih atau diisi'], 422);
            }

            return Department::create([
                'name' => $request->name,
                'faculty_id' => $facultyId
            ]);
        });
    }

    public function updateDepartment(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string',
            'faculty_id' => 'required|exists:faculties,id'
        ]);

        $dept = Department::findOrFail($id);
        $dept->update($request->all());
        return $dept->load('faculty');
    }

    public function deleteDepartment($id)
    {
        Department::findOrFail($id)->delete();
        return response()->json(['message' => 'Department deleted successfully']);
    }

    // ANNOUNCEMENTS
    public function getAnnouncements()
    {
        return Announcement::orderBy('created_at', 'desc')->get();
    }

    public function storeAnnouncement(Request $request)
    {
        $request->validate([
            'title' => 'required|string',
            'content' => 'required|string',
            'target' => 'required|string'
        ]);

        return Announcement::create($request->all());
    }

    public function deleteAnnouncement($id)
    {
        Announcement::findOrFail($id)->delete();
        return response()->json(['message' => 'Announcement deleted successfully']);
    }

    // FACULTIES (needed for departments)
    public function getFaculties()
    {
        return Faculty::all();
    }

    // MANAGERS (PENGELOLA)
    public function getManagers(Request $request)
    {
        $query = Manager::with(['user', 'department.faculty']);
        
        if ($request->search) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        if ($request->department_id) {
            $query->where('department_id', $request->department_id);
        }

        return $query->orderBy('created_at', 'desc')->get();
    }

    public function storeManager(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'username' => 'required|string|unique:users,username',
            'password' => 'required|min:6',
            'department_id' => 'required|exists:departments,id'
        ]);

        return DB::transaction(function () use ($request) {
            // Generate a dummy email to satisfy DB unique constraint if any, or just leave it null if column is nullable
            // Since email is unique and usually required in many Laravel setups, I'll generate one or just use username@internal
            $user = User::create([
                'email' => $request->username . '@manager.ungres.ac.id',
                'username' => $request->username,
                'password' => Hash::make($request->password),
                'password_plain' => $request->password,
                'role' => 'PENGELOLA'
            ]);

            return Manager::create([
                'name' => $request->name,
                'user_id' => $user->id,
                'department_id' => $request->department_id
            ])->load(['user', 'department.faculty']);
        });
    }

    public function deleteManager($id)
    {
        $manager = Manager::findOrFail($id);
        User::where('id', $manager->user_id)->delete();
        $manager->delete();
        return response()->json(['message' => 'Manager deleted successfully']);
    }

    // MAJORS (JURUSAN)
    public function getMajors(Request $request)
    {
        $query = Major::with('department.faculty');
        if ($request->department_id) {
            $query->where('department_id', $request->department_id);
        }
        return $query->orderBy('name', 'asc')->get();
    }

    public function storeMajor(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'department_id' => 'required|exists:departments,id'
        ]);

        return Major::create($request->all())->load('department.faculty');
    }

    public function deleteMajor($id)
    {
        Major::findOrFail($id)->delete();
        return response()->json(['message' => 'Major deleted successfully']);
    }

    // ACADEMIC YEARS
    public function getAcademicYears()
    {
        return AcademicYear::orderBy('year', 'desc')->get();
    }

    public function storeAcademicYear(Request $request)
    {
        $request->validate(['year' => 'required|string|unique:academic_years,year']);
        return AcademicYear::create($request->all());
    }

    public function deleteAcademicYear($id)
    {
        AcademicYear::findOrFail($id)->delete();
        return response()->json(['message' => 'Academic year deleted successfully']);
    }

    public function toggleAcademicYearStatus($id)
    {
        $year = AcademicYear::findOrFail($id);
        
        // If enabling, disable others
        if (!$year->is_active) {
            AcademicYear::where('id', '!=', $id)->update(['is_active' => false]);
        }
        
        $year->is_active = !$year->is_active;
        $year->save();
        return $year;
    }

    // ACADEMIC PERIODS
    public function getAcademicPeriods(Request $request)
    {
        $query = AcademicPeriod::with('academicYear');
        if ($request->academic_year_id) {
            $query->where('academic_year_id', $request->academic_year_id);
        }
        return $query->orderBy('code', 'desc')->get();
    }

    public function storeAcademicPeriod(Request $request)
    {
        $request->validate([
            'academic_year_id' => 'required|exists:academic_years,id',
            'semester' => 'required|string',
            'code' => 'required|string|unique:academic_periods,code',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date'
        ]);

        return AcademicPeriod::create($request->all())->load('academicYear');
    }

    public function deleteAcademicPeriod($id)
    {
        AcademicPeriod::findOrFail($id)->delete();
        return response()->json(['message' => 'Academic period deleted successfully']);
    }

    public function toggleAcademicPeriodStatus($id)
    {
        $period = AcademicPeriod::findOrFail($id);
        
        // If enabling, disable others
        if (!$period->is_active) {
            AcademicPeriod::where('id', '!=', $id)->update(['is_active' => false]);
        }
        
        $period->is_active = !$period->is_active;
        $period->save();
        return $period->load('academicYear');
    }

    public function exportTemplate()
    {
        return response()->streamDownload(function () {
            $spreadsheet = new \PhpOffice\PhpSpreadsheet\Spreadsheet();
            
            // --- Sheet 1: Template Data ---
            $sheet = $spreadsheet->getActiveSheet();
            $sheet->setTitle('Template Import');
            
            // Define Headers
            $headers = [
                'Nama Lengkap', 
                'NIM', 
                'Angkatan', 
                'Program Studi (Prodi)', 
                'Jurusan', 
                'Fakultas', 
                'Kategori UKT (K1-K9)', 
                'Email Universitas (Opsional)', 
                'Password (Opsional)',
                'Email Pribadi'
            ];
            
            foreach ($headers as $index => $header) {
                $sheet->setCellValue(chr(65 + $index) . '1', $header);
            }

            // Add Diverse Example Data (20 Rows)
            $sampleData = [
                ['Budi Santoso', '2023010045', '2023', 'S1 Manajemen', 'Manajemen', 'Fakultas Ekonomi', 'K1', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'budisantoso@gmail.com'],
                ['Ani Maryani', '2023010046', '2023', 'S1 Akuntansi', 'Akuntansi', 'Fakultas Ekonomi', 'K2', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'ani@gmail.com'],
                ['Dedi Setiadi', '2023010047', '2023', 'S1 Ilmu Hukum', 'Ilmu Hukum', 'Fakultas Hukum', 'K1', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'dedi@gmail.com'],
                ['Eka Saputra', '2024010001', '2024', 'S1 Teknik Sipil', 'Teknik Sipil', 'Fakultas Teknik', 'K3', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'eka@gmail.com'],
                ['Fina Lestari', '2024010002', '2024', 'S1 Teknik Informatika', 'Teknik Informatika', 'Fakultas Teknik', 'K4', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'fina@gmail.com'],
                ['Guntur Pratama', '2024010003', '2024', 'S1 Teknik Mesin', 'Teknik Mesin', 'Fakultas Teknik', 'K1', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'guntur@gmail.com'],
                ['Hana Pertiwi', '2023010100', '2023', 'S1 Pendidikan Matematika', 'Pendidikan Matematika', 'Fakultas Keguruan dan Ilmu Pendidikan', 'K2', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'hana@gmail.com'],
                ['Indra Jaya', '2023010101', '2023', 'S1 Pendidikan Bahasa Inggris', 'Pendidikan Bahasa Inggris', 'Fakultas Keguruan dan Ilmu Pendidikan', 'K1', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'indra@gmail.com'],
                ['Joko Susilo', '2023010200', '2023', 'S1 Agroteknologi', 'Agroteknologi', 'Fakultas Pertanian', 'K5', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'joko@gmail.com'],
                ['Kiki Amalia', '2023010300', '2023', 'S1 Keperawatan', 'Keperawatan', 'Fakultas Kesehatan', 'K3', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'kiki@gmail.com'],
                ['Lutfi Hakim', '2023010301', '2023', 'Profesi Ners', 'Keperawatan', 'Fakultas Kesehatan', 'K1', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'lutfi@gmail.com'],
                ['Maya Sari', '2023010302', '2023', 'D3 Kebidanan', 'Kebidanan', 'Fakultas Kesehatan', 'K2', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'maya@gmail.com'],
                ['Novan Ardiansyah', '2023010400', '2023', 'S1 Ilmu Administrasi Negara', 'Ilmu Administrasi Negara', 'Fakultas Ilmu Sosial dan Ilmu Politik', 'K1', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'novan@gmail.com'],
                ['Putri Wahyuni', '2024010048', '2024', 'S1 Teknik Elektro', 'Teknik Elektro', 'Fakultas Teknik', 'K2', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'putri@gmail.com'],
                ['Rian Hidayat', '2024010049', '2024', 'S1 Teknik Industri', 'Teknik Industri', 'Fakultas Teknik', 'K3', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'rian@gmail.com'],
                ['Siska Amelia', '2023010050', '2023', 'S1 Manajemen', 'Manajemen', 'Fakultas Ekonomi', 'K1', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'siska@gmail.com'],
                ['Taufik Ismail', '2023010051', '2023', 'S1 Akuntansi', 'Akuntansi', 'Fakultas Ekonomi', 'K2', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'taufik@gmail.com'],
                ['Wati Ratnasari', '2023010052', '2023', 'S1 Ilmu Hukum', 'Ilmu Hukum', 'Fakultas Hukum', 'K1', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'wati@gmail.com'],
                ['Yudi Gunawan', '2024010053', '2024', 'S1 Teknik Informatika', 'Teknik Informatika', 'Fakultas Teknik', 'K4', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'yudi@gmail.com'],
                ['Zahra Aulia', '2024010054', '2024', 'S1 Teknik Sipil', 'Teknik Sipil', 'Fakultas Teknik', 'K1', 'Otomatis Diisikan Oleh System', 'Otomatis Diisikan Oleh System', 'zahra@gmail.com'],
            ];

            $rowIdx = 2;
            foreach ($sampleData as $dataRow) {
                foreach ($dataRow as $colIdx => $value) {
                    $sheet->setCellValue(chr(65 + $colIdx) . $rowIdx, $value);
                }
                $rowIdx++;
            }
            
            // Styling Headers
            $headerStyle = [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => [
                    'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '4F46E5']
                ],
                'alignment' => ['horizontal' => \PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER]
            ];
            $sheet->getStyle('A1:J1')->applyFromArray($headerStyle);
            
            foreach (range('A', 'L') as $columnID) {
                $sheet->getColumnDimension($columnID)->setAutoSize(true);
            }

            // --- Sheet 2: Reference Data ---
            $refSheet = $spreadsheet->createSheet();
            $refSheet->setTitle('Referensi Data');
            
            $refSheet->setCellValue('A1', 'Fakultas');
            $refSheet->setCellValue('B1', 'Jurusan (Tanpa Gelar)');
            $refSheet->setCellValue('C1', 'Prodi (Dgn Gelar)');
            $refSheet->getStyle('A1:C1')->getFont()->setBold(true);

            $faculties = Faculty::with('departments.majors')->get();
            $rowNum = 2;
            foreach ($faculties as $fac) {
                foreach ($fac->departments as $dept) {
                    foreach ($dept->majors as $major) {
                        $refSheet->setCellValue('A' . $rowNum, $fac->name);
                        $refSheet->setCellValue('B' . $rowNum, $dept->name);
                        $refSheet->setCellValue('C' . $rowNum, $major->name);
                        $rowNum++;
                    }
                }
            }
            foreach (range('A', 'C') as $col) {
                $refSheet->getColumnDimension($col)->setAutoSize(true);
            }

            $spreadsheet->setActiveSheetIndex(0);
            $writer = new \PhpOffice\PhpSpreadsheet\Writer\Xlsx($spreadsheet);
            $writer->save('php://output');
        }, 'template_import_mahasiswa.xlsx');
    }
}
