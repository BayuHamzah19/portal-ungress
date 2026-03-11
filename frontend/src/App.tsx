import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { KRS } from './pages/KRS';
import { KHS } from './pages/KHS';
import { Jadwal } from './pages/Jadwal';
import { Profil } from './pages/Profil';
import { Tagihan } from './pages/Tagihan';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Students } from './pages/admin/Students';
import { Lecturers } from './pages/admin/Lecturers';
import { Announcements } from './pages/admin/Announcements';
import { Reports } from './pages/admin/Reports';
import { Courses } from './pages/admin/Courses';
import { Departments } from './pages/admin/Departments';
import { Majors } from './pages/admin/Majors';
import { Managers } from './pages/admin/Managers';
import { AcademicYears } from './pages/admin/AcademicYears';
import { Semesters } from './pages/admin/Semesters';
import { Settings } from './pages/Settings';
import { Mentorship } from './pages/dosen/Mentorship';
import { Schedule as LecturerSchedule } from './pages/dosen/Schedule';
import { LecturersCourses } from './pages/dosen/Courses';
import { Grades } from './pages/dosen/Grades';
import { KrsValidation } from './pages/dosen/KrsValidation';
import { GraduationValidation } from './pages/admin/GraduationValidation';
import { Finance } from './pages/admin/Finance';
import { DpaApproval } from './pages/admin/DpaApproval';
import { DpaRequest } from './pages/dosen/DpaRequest';
import { ESurat } from './pages/ESurat';
import { ESuratValidation } from './pages/admin/ESuratValidation';
import { VerifyDocument } from './pages/VerifyDocument';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Public Route */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      <Route path="/verify-document/:token" element={<VerifyDocument />} />

      {/* Protected Routes */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Routes>
                <Route path="/" element={<Dashboard />} />

                {/* Admin Routes */}
                <Route path="/admin/students" element={<Students />} />
                <Route path="/admin/lecturers" element={<Lecturers />} />
                <Route path="/admin/announcements" element={<Announcements />} />
                <Route path="/admin/reports" element={<Reports />} />
                <Route path="/admin/courses" element={<Courses />} />
                <Route path="/admin/departments" element={<Departments />} />
                <Route path="/admin/majors" element={<Majors />} />
                <Route path="/admin/managers" element={<Managers />} />
                <Route path="/admin/academic-years" element={<AcademicYears />} />
                <Route path="/admin/semesters" element={<Semesters />} />
                <Route path="/admin/graduation-requests" element={<GraduationValidation />} />
                <Route path="/admin/finance" element={<Finance />} />
                <Route path="/admin/dpa-approval" element={<DpaApproval />} />
                <Route path="/dosen/schedule" element={<LecturerSchedule />} />
                <Route path="/dosen/courses" element={<LecturersCourses />} />
                <Route path="/dosen/grades" element={<Grades />} />
                <Route path="/dosen/mentorship" element={<Mentorship />} />
                <Route path="/dosen/krs-validation" element={<KrsValidation />} />
                <Route path="/dosen/dpa-request" element={<DpaRequest />} />

                <Route path="/krs" element={<KRS />} />
                <Route path="/khs" element={<KHS />} />
                <Route path="/tagihan" element={<Tagihan />} />
                <Route path="/jadwal" element={<Jadwal />} />
                <Route path="/pengumuman" element={<div className="p-8"><h1 className="text-2xl font-black text-slate-800 uppercase italic">Pusat Informasi</h1><p className="text-slate-500 mt-2 font-medium">Daftar pengumuman universitas terbaru.</p></div>} />
                <Route path="/profil" element={<Profil />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/e-surat" element={<ESurat />} />
                <Route path="/admin/e-surat-validation" element={<ESuratValidation />} />
                {/* Fallback to Dashboard */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </MainLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
