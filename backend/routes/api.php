<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\AcademicController;
use App\Http\Controllers\AdminController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    Route::get('/auth/profile', [AuthController::class, 'getProfile']);
    Route::patch('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::post('/auth/signature', [AuthController::class, 'uploadSignature']);

    // Admin Routes
    Route::prefix('admin')->group(function () {
        Route::get('/students/stats', [AdminController::class, 'getHierarchicalStats']);
        Route::get('/students', [AdminController::class, 'getStudents']);
        Route::post('/students', [AdminController::class, 'storeStudent']);
        Route::post('/students/import', [AdminController::class, 'importStudents']);
        Route::get('/students/template', [AdminController::class, 'exportTemplate']);
        Route::patch('/students/{id}/status', [AdminController::class, 'updateStudentStatus']);
        Route::delete('/students/{id}', [AdminController::class, 'deleteStudent']);

        Route::get('/lecturers', [AdminController::class, 'getLecturers']);
        Route::post('/lecturers', [AdminController::class, 'storeLecturer']);
        Route::delete('/lecturers/{id}', [AdminController::class, 'deleteLecturer']);

        Route::get('/courses', [AdminController::class, 'getCourses']);
        Route::post('/courses', [AdminController::class, 'storeCourse']);
        Route::delete('/courses/{id}', [AdminController::class, 'deleteCourse']);

        Route::get('/departments', [AdminController::class, 'getDepartments']);
        Route::post('/departments', [AdminController::class, 'storeDepartment']);
        Route::put('/departments/{id}', [AdminController::class, 'updateDepartment']);
        Route::delete('/departments/{id}', [AdminController::class, 'deleteDepartment']);

        Route::get('/majors', [AdminController::class, 'getMajors']);
        Route::post('/majors', [AdminController::class, 'storeMajor']);
        Route::delete('/majors/{id}', [AdminController::class, 'deleteMajor']);

        Route::get('/announcements', [AdminController::class, 'getAnnouncements']);
        Route::post('/announcements', [AdminController::class, 'storeAnnouncement']);
        Route::delete('/announcements/{id}', [AdminController::class, 'deleteAnnouncement']);

        Route::get('/academic-years', [AdminController::class, 'getAcademicYears']);
        Route::post('/academic-years', [AdminController::class, 'storeAcademicYear']);
        Route::delete('/academic-years/{id}', [AdminController::class, 'deleteAcademicYear']);
        Route::patch('/academic-years/{id}/toggle', [AdminController::class, 'toggleAcademicYearStatus']);

        Route::get('/academic-periods', [AdminController::class, 'getAcademicPeriods']);
        Route::post('/academic-periods', [AdminController::class, 'storeAcademicPeriod']);
        Route::delete('/academic-periods/{id}', [AdminController::class, 'deleteAcademicPeriod']);
        Route::patch('/academic-periods/{id}/toggle', [AdminController::class, 'toggleAcademicPeriodStatus']);

        Route::get('/faculties', [AdminController::class, 'getFaculties']);
        
        Route::get('/managers', [AdminController::class, 'getManagers']);
        Route::post('/managers', [AdminController::class, 'storeManager']);
        Route::delete('/managers/{id}', [AdminController::class, 'deleteManager']);

        Route::get('/graduation-requests', [AcademicController::class, 'getGraduationRequests']);

        // Finance Admin Routes
        Route::get('/finance/stats', [\App\Http\Controllers\FinanceController::class, 'getFinanceStats']);
        Route::get('/finance/bills', [\App\Http\Controllers\FinanceController::class, 'getAllBills']);
        // Route::post('/finance/bills/generate', [\App\Http\Controllers\FinanceController::class, 'generateBills']);
        Route::patch('/finance/bills/{id}/status', [\App\Http\Controllers\FinanceController::class, 'updateBillStatus']);
        Route::delete('/finance/bills/{id}', [\App\Http\Controllers\FinanceController::class, 'deleteBill']);
    });

    Route::prefix('academic')->group(function () {
        Route::get('/schedule/me', [AcademicController::class, 'getMySchedule']);
        Route::get('/courses', [AcademicController::class, 'getAllCourses']);
        Route::get('/grades/me', [AcademicController::class, 'getMyGrades']);
        Route::get('/announcements', [AcademicController::class, 'getAnnouncements']);
        Route::get('/dashboard/admin', [AcademicController::class, 'getAdminStats']);
        Route::get('/dashboard/lecturer', [AcademicController::class, 'getLecturerStats']);
        Route::get('/dashboard/manager', [AcademicController::class, 'getManagerStats']);
        Route::get('/tuition-bills', [\App\Http\Controllers\FinanceController::class, 'getMyBills']);
        Route::post('/tuition-bills/{id}/pay', [\App\Http\Controllers\FinanceController::class, 'payBill']);

        // Workflow Kelulusan
        Route::get('/mentored-students', [AcademicController::class, 'getMentoredStudents']);
        Route::post('/students/{id}/request-graduation', [AcademicController::class, 'requestGraduation']);
        // Dosen: Management Kelas & Nilai
        Route::get('/class/{id}/students', [AcademicController::class, 'getClassStudents']);
        Route::patch('/enrollments/{id}/grade', [AcademicController::class, 'updateGrade']);
        Route::get('/krs-requests', [AcademicController::class, 'getKrsRequests']);
        Route::patch('/students/{id}/validate-krs', [AcademicController::class, 'validateKrs']);
        Route::post('/krs', [AcademicController::class, 'submitKrs']);
        Route::get('/courses/available', [AcademicController::class, 'getAvailableCourses']);
        Route::post('/schedules', [AcademicController::class, 'createTeachingSchedule']);

        // DPA Management
        Route::post('/dpa/apply', [AcademicController::class, 'applyDpaStatus']);
        Route::get('/dpa/requests', [AcademicController::class, 'getDpaRequests']);
        Route::patch('/dpa/requests/{id}', [AcademicController::class, 'approveDpaRequest']);

        // Document Requests (E-Signature)
        Route::get('/documents', [\App\Http\Controllers\Api\DocumentRequestController::class, 'index']);
        Route::post('/documents', [\App\Http\Controllers\Api\DocumentRequestController::class, 'store']);
        Route::patch('/documents/{id}/approve', [\App\Http\Controllers\Api\DocumentRequestController::class, 'approve']);
        Route::patch('/documents/{id}/reject', [\App\Http\Controllers\Api\DocumentRequestController::class, 'reject']);

        // Approvers list for students
        Route::get('/approvers/lecturers', [AdminController::class, 'getLecturers']);
        Route::get('/approvers/managers', [AdminController::class, 'getManagers']);
    });
});

// Public Verification Route
Route::get('/verify-document/{token}', [\App\Http\Controllers\Api\DocumentRequestController::class, 'verify']);
