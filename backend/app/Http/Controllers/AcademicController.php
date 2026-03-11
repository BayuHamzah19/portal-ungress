<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\Course;
use App\Models\Schedule;
use App\Models\Student;
use App\Models\Lecturer;
use App\Models\Department;
use App\Models\Faculty;
use App\Models\Enrollment;
use Illuminate\Http\Request;

class AcademicController extends Controller
{
    public function getMySchedule(Request $request)
    {
        $user = $request->user();
        
        if ($user->role === 'MAHASISWA') {
            $student = Student::where('user_id', $user->id)->first();
            if (!$student) return response()->json([]);
            
            return Schedule::whereHas('enrollments', function($q) use ($student) {
                $q->where('student_id', $student->id)->where('status', 'APPROVED');
            })->with(['course', 'lecturer.user'])->get();
        }

        if ($user->role === 'DOSEN') {
            $lecturer = Lecturer::where('user_id', $user->id)->first();
            if (!$lecturer) return response()->json([]);
            
            return Schedule::where('lecturer_id', $lecturer->id)
                ->with(['course', 'lecturer.user'])
                ->get();
        }

        return Schedule::with(['course', 'lecturer.user'])->get();
    }

    public function getAllCourses(Request $request)
    {
        $user = $request->user();
        $query = Course::query();

        if ($user->role === 'MAHASISWA') {
            $student = Student::where('user_id', $user->id)->first();
            if ($student) {
                $query->where('department_id', $student->department_id);
            }
        }

        return $query->with(['schedules.lecturer.user', 'department'])->get();
    }

    public function getMyGrades(Request $request)
    {
        $userId = $request->user()->id;
        $student = Student::where('user_id', $userId)->first();

        if (!$student) return response()->json([]);

        return \App\Models\Enrollment::where('student_id', $student->id)
            ->with(['schedule.course'])
            ->get();
    }

    public function getAnnouncements()
    {
        return Announcement::whereIn('target', ['SEMUA', 'MAHASISWA'])
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get();
    }

    public function getAdminStats()
    {
        return response()->json([
            'total_students' => Student::count(),
            'total_lecturers' => Lecturer::count(),
            'total_courses' => Course::count(),
            'total_departments' => Department::count(),
            'total_majors' => \App\Models\Major::count(),
            'recent_announcements' => Announcement::orderBy('created_at', 'desc')->take(5)->get(),
        ]);
    }

    public function getLecturerStats(Request $request)
    {
        $userId = $request->user()->id;
        $lecturer = Lecturer::where('user_id', $userId)->first();

        if (!$lecturer) return response()->json(['error' => 'Lecturer record not found'], 404);

        return response()->json([
            'total_students_mentored' => Student::where('department_id', $lecturer->department_id ?? 0)->count(),
            'total_classes' => Schedule::where('lecturer_id', $lecturer->id)->count(),
            'today_schedules' => Schedule::where('lecturer_id', $lecturer->id)->with('course')->get(),
            'recent_announcements' => Announcement::whereIn('target', ['SEMUA', 'DOSEN'])
                ->orderBy('created_at', 'desc')
                ->take(5)
                ->get(),
        ]);
    }

    public function getManagerStats(Request $request)
    {
        $userId = $request->user()->id;
        $manager = \App\Models\Manager::where('user_id', $userId)->first();

        if (!$manager) return response()->json(['error' => 'Manager record not found'], 404);

        return response()->json([
            'department_info' => $manager->department()->with('faculty')->first(),
            'total_students' => Student::where('department_id', $manager->department_id)->count(),
            'total_courses' => Course::where('department_id', $manager->department_id)->count(),
            'total_majors' => \App\Models\Major::where('department_id', $manager->department_id)->count(),
            'graduation_requests_count' => Student::where('department_id', $manager->department_id)->where('status', 'DIAJUKAN_LULUS')->count(),
            'recent_announcements' => Announcement::whereIn('target', ['SEMUA', 'DOSEN', 'KARYAWAN']) // Adjust as needed
                ->orderBy('created_at', 'desc')
                ->take(5)
                ->get(),
        ]);
    }

    public function getMentoredStudents(Request $request)
    {
        $userId = $request->user()->id;
        $lecturer = Lecturer::where('user_id', $userId)->first();

        if (!$lecturer) return response()->json([]);

        $query = Student::where('mentor_id', $lecturer->id)->with(['department.faculty', 'user']);

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('nim', 'like', '%' . $request->search . '%');
            });
        }

        return $query->orderBy('name')->get();
    }

    public function requestGraduation(Request $request, $id)
    {
        $userId = $request->user()->id;
        $lecturer = Lecturer::where('user_id', $userId)->first();
        if (!$lecturer) return response()->json(['message' => 'Hanya dosen wali yang bisa mengajukan.'], 403);

        $student = Student::where('id', $id)->where('mentor_id', $lecturer->id)->first();
        if (!$student) return response()->json(['message' => 'Mahasiswa tidak ditemukan atau bukan perwalian Anda.'], 404);

        $student->update(['status' => 'DIAJUKAN_LULUS']);
        return response()->json(['message' => 'Pengajuan kelulusan berhasil dikirim ke Pengelola.']);
    }

    public function getGraduationRequests(Request $request)
    {
        $userId = $request->user()->id;
        $manager = \App\Models\Manager::where('user_id', $userId)->first();
        if (!$manager) return response()->json(['error' => 'Akses ditolak.'], 403);

        $query = Student::where('department_id', $manager->department_id)
            ->where('status', 'DIAJUKAN_LULUS')
            ->with(['user', 'department.faculty', 'mentor']);

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('nim', 'like', '%' . $request->search . '%');
            });
        }

        return $query->orderBy('updated_at', 'desc')->get();
    }
    public function getClassStudents($id)
    {
        return Enrollment::where('schedule_id', $id)
            ->with(['student.user', 'student.department.faculty'])
            ->get();
    }

    public function updateGrade(Request $request, $id)
    {
        $request->validate([
            'grade' => 'required|string|max:5'
        ]);

        $enrollment = Enrollment::findOrFail($id);
        $enrollment->update(['grade' => $request->grade]);

        return response()->json([
            'message' => 'Nilai berhasil diperbarui',
            'data' => $enrollment->load('student.user')
        ]);
    }

    public function getKrsRequests(Request $request)
    {
        $userId = $request->user()->id;
        $lecturer = Lecturer::where('user_id', $userId)->first();
        if (!$lecturer) return response()->json(['error' => 'Akses ditolak.'], 403);

        return Student::where('mentor_id', $lecturer->id)
            ->whereHas('enrollments', function($q) {
                $q->where('status', 'PENDING');
            })
            ->with(['user', 'department', 'enrollments' => function($q) {
                $q->where('status', 'PENDING')->with('schedule.course');
            }])
            ->get();
    }

    public function submitKrs(Request $request)
    {
        $request->validate([
            'schedule_ids' => 'required|array',
            'schedule_ids.*' => 'exists:schedules,id'
        ]);

        $student = Student::where('user_id', $request->user()->id)->first();
        if (!$student) return response()->json(['error' => 'Akses ditolak.'], 403);

        // Security check: ensure all schedules are from the student's department
        $schedules = Schedule::whereIn('id', $request->schedule_ids)
            ->whereHas('course', function($q) use ($student) {
                $q->where('department_id', $student->department_id);
            })->get();

        if ($schedules->count() !== count($request->schedule_ids)) {
            return response()->json(['error' => 'Beberapa mata kuliah tidak sesuai dengan jurusan Anda.'], 400);
        }

        // Clean up previous pending/existing enrollments if necessary or just append?
        // Usually, the student submits a fresh list for the semester.
        // We'll delete pending ones first.
        Enrollment::where('student_id', $student->id)->where('status', 'PENDING')->delete();

        foreach ($request->schedule_ids as $scheduleId) {
            Enrollment::updateOrCreate(
                ['student_id' => $student->id, 'schedule_id' => $scheduleId],
                ['status' => 'PENDING']
            );
        }

        return response()->json(['message' => 'KRS berhasil diajukan.']);
    }

    public function validateKrs(Request $request, $studentId)
    {
        $request->validate([
            'status' => 'required|in:APPROVED,REJECTED',
            'notes' => 'nullable|string'
        ]);

        $userId = $request->user()->id;
        $lecturer = Lecturer::where('user_id', $userId)->first();
        if (!$lecturer) return response()->json(['error' => 'Akses ditolak.'], 403);

        $student = Student::where('id', $studentId)->where('mentor_id', $lecturer->id)->first();
        if (!$student) return response()->json(['error' => 'Mahasiswa tidak ditemukan atau bukan bimbingan Anda.'], 404);

        Enrollment::where('student_id', $studentId)
            ->where('status', 'PENDING')
            ->update([
                'status' => $request->status,
                'notes' => $request->notes
            ]);

        return response()->json(['message' => 'Status KRS berhasil diperbarui.']);
    }

    public function getAvailableCourses(Request $request)
    {
        $userId = $request->user()->id;
        $lecturer = Lecturer::where('user_id', $userId)->first();
        if (!$lecturer) return response()->json(['error' => 'Akses ditolak.'], 403);

        // Ambil matakuliah yang sesuai dengan department dosen
        return Course::where('department_id', $lecturer->department_id)
            ->with('department')
            ->get();
    }

    public function createTeachingSchedule(Request $request)
    {
        $request->validate([
            'course_id' => 'required|uuid|exists:courses,id',
            'day' => 'required|string',
            'start_time' => 'required|string',
            'end_time' => 'required|string',
            'room' => 'required|string',
        ]);

        $userId = $request->user()->id;
        $lecturer = Lecturer::where('user_id', $userId)->first();
        if (!$lecturer) return response()->json(['error' => 'Akses ditolak.'], 403);

        $schedule = Schedule::create([
            'course_id' => $request->course_id,
            'lecturer_id' => $lecturer->id,
            'day' => $request->day,
            'start_time' => $request->start_time,
            'end_time' => $request->end_time,
            'room' => $request->room,
        ]);

        return response()->json([
            'message' => 'Mata kuliah berhasil ditambahkan ke daftar ampu Anda.',
            'data' => $schedule->load('course')
        ]);
    }

    /**
     * DPA (Dosen Pembimbing Akademik) Management
     */
    
    public function applyDpaStatus(Request $request)
    {
        $userId = $request->user()->id;
        $lecturer = Lecturer::where('user_id', $userId)->first();
        if (!$lecturer) return response()->json(['error' => 'Akses ditolak.'], 403);
        
        $lecturer->update(['dpa_status' => 'PENDING']);
        return response()->json(['message' => 'Permohonan menjadi DPA telah dikirim ke Pengelola.']);
    }

    public function getDpaRequests(Request $request)
    {
        $userId = $request->user()->id;
        $manager = \App\Models\Manager::where('user_id', $userId)->first();
        if (!$manager) return response()->json(['error' => 'Akses ditolak.'], 403);

        return Lecturer::where('department_id', $manager->department_id)
            ->where('dpa_status', 'PENDING')
            ->with(['user', 'department'])
            ->get();
    }

    public function approveDpaRequest(Request $request, $id)
    {
        $request->validate(['status' => 'required|in:APPROVED,REJECTED']);
        
        $userId = $request->user()->id;
        $manager = \App\Models\Manager::where('user_id', $userId)->first();
        if (!$manager) return response()->json(['error' => 'Akses ditolak.'], 403);

        $lecturer = Lecturer::where('id', $id)->where('department_id', $manager->department_id)->first();
        if (!$lecturer) return response()->json(['error' => 'Dosen tidak ditemukan.'], 404);

        $lecturer->update([
            'dpa_status' => $request->status,
            'is_dpa' => $request->status === 'APPROVED'
        ]);

        if ($request->status === 'APPROVED') {
            $this->reassignStudentsToDpas($manager->department_id);
        }

        return response()->json(['message' => 'Status DPA berhasil diperbarui dan mahasiswa telah didistribusikan.']);
    }

    public function reassignStudentsToDpas($departmentId)
    {
        $dpas = Lecturer::where('department_id', $departmentId)
            ->where('is_dpa', true)
            ->orderBy('name')
            ->get();
            
        if ($dpas->isEmpty()) return;

        $students = Student::where('department_id', $departmentId)
            ->orderBy('nim')
            ->get();

        $dpaCount = $dpas->count();
        foreach ($students as $index => $student) {
            $assignedDpa = $dpas[$index % $dpaCount];
            $student->update(['mentor_id' => $assignedDpa->id]);
        }
    }
}
