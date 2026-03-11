import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    GraduationCap,
    Plus,
    Search,
    Trash2,
    Mail,
    User,
    Lock,
    BookOpen,
    Loader2,
    Building2,
    Calendar,
    ChevronRight,
    ArrowLeft,
    Hexagon,
    ChevronLeft,
    FileUp,
    Download,
    Map as MapIcon,
    Activity,
    CheckCircle2,
    CreditCard,
    Phone
} from 'lucide-react';
import api from '../../utils/api';
import { Modal } from '../../components/ui/Modal';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

type ViewState = 'FACULTIES' | 'DEPARTMENTS' | 'MAJORS' | 'STUDENTS';

export const Students = () => {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const statusFilter = searchParams.get('status');

    const [view, setView] = useState<ViewState>('FACULTIES');
    const [selectedFaculty, setSelectedFaculty] = useState<any>(null);
    const [selectedDepartment, setSelectedDepartment] = useState<any>(null);
    const [selectedMajor, setSelectedMajor] = useState<any>(null);

    // Search & Pagination states
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [paginationData, setPaginationData] = useState<any>(null);

    const [students, setStudents] = useState<any[]>([]);
    const [facultyStats, setFacultyStats] = useState<any[]>([]);
    const [majorStats, setMajorStats] = useState<any[]>([]);
    const [departments, setDepartments] = useState<any[]>([]); // For the modal dropdown

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);

    const [selectedYear, setSelectedYear] = useState<string>('Semua');

    const [formData, setFormData] = useState({
        name: '',
        nim: '',
        phone: '',
        department_id: '',
        major_id: '',
        enrollment_year: new Date().getFullYear().toString(),
        ukt_category: 'K1',
        personal_email: '',
        password: ''
    });

    const [allMajors, setAllMajors] = useState<any[]>([]);

    // Handle search debouncing
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchStats = useCallback(async () => {
        setIsFetching(true);
        try {
            const params: any = {
                enrollment_year: selectedYear,
                status: statusFilter
            };

            if (view === 'MAJORS' && selectedDepartment) {
                params.department_id = selectedDepartment.id;
            }

            const res = await api.get('/admin/students/stats', { params });

            if (view === 'MAJORS') {
                setMajorStats(res.data);
            } else {
                setFacultyStats(res.data);
            }
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        } finally {
            setIsFetching(false);
        }
    }, [selectedYear, statusFilter, view, selectedDepartment]);

    const fetchStudents = useCallback(async () => {
        if (view !== 'STUDENTS' || !selectedMajor) return;
        setIsFetching(true);
        try {
            const res = await api.get('/admin/students', {
                params: {
                    department_id: selectedDepartment.id,
                    major_id: selectedMajor.id,
                    enrollment_year: selectedYear,
                    search: debouncedSearch,
                    page: currentPage,
                    status: statusFilter
                }
            });
            setStudents(res.data.data);
            setPaginationData(res.data);
        } catch (err) {
            console.error('Failed to fetch students:', err);
        } finally {
            setIsFetching(false);
        }
    }, [view, selectedDepartment, selectedMajor, selectedYear, debouncedSearch, currentPage, statusFilter]);

    const fetchInitialData = async () => {
        try {
            const [deptRes, majorRes] = await Promise.all([
                api.get('/admin/departments'),
                api.get('/admin/majors')
            ]);
            const allDepts = deptRes.data;
            setDepartments(allDepts);
            setAllMajors(majorRes.data);

            // If user is PENGELOLA, lock to their department
            if (user?.role === 'PENGELOLA' && user.department_id) {
                const myDept = allDepts.find((d: any) => d.id === user.department_id);
                if (myDept) {
                    setSelectedDepartment(myDept);
                    setView('MAJORS');
                    setFormData(prev => ({ ...prev, department_id: myDept.id }));
                }
            }
        } catch (err) {
            console.error('Failed to fetch initial data:', err);
        }
    };

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        if (view === 'STUDENTS') {
            fetchStudents();
        } else {
            fetchStats();
        }
    }, [view, selectedFaculty, selectedDepartment, selectedMajor, selectedYear, debouncedSearch, currentPage, fetchStats, fetchStudents]);

    const handleAddStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await api.post('/admin/students', formData);
            if (view === 'STUDENTS' && selectedDepartment?.id === formData.department_id) {
                setStudents([res.data, ...students]);
            }
            setIsModalOpen(false);
            setFormData({
                name: '',
                nim: '',
                phone: '',
                department_id: '',
                major_id: '',
                enrollment_year: new Date().getFullYear().toString(),
                ukt_category: 'K1',
                personal_email: '',
                password: ''
            });

            if (res.data.generated_password) {
                alert(`Mahasiswa berhasil ditambahkan!\n\nEmail: ${res.data.user.email}\nPassword: ${res.data.generated_password}\n\nSilakan catat password ini.`);
            }
            // Refresh counts
            fetchStats();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal menambahkan mahasiswa');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Yakin ingin menghapus mahasiswa ini?')) return;
        try {
            await api.delete(`/admin/students/${id}`);
            fetchStudents();
            fetchStats();
        } catch (err) {
            alert('Gagal menghapus mahasiswa');
        }
    };

    const handleUpdateStatus = async (id: string, status: string) => {
        const msg = status === 'LULUS' ? 'Luluskan mahasiswa ini?' : 'Kembalikan mahasiswa ke status Aktif?';
        if (!confirm(msg)) return;
        try {
            await api.patch(`/admin/students/${id}/status`, { status });
            fetchStudents();
            fetchStats();
        } catch (err) {
            alert('Gagal memperbarui status mahasiswa');
        }
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formDataImport = new FormData();
        formDataImport.append('file', file);

        setIsLoading(true);
        try {
            const res = await api.post('/admin/students/import', formDataImport, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert(res.data.message);
            if (res.data.errors && res.data.errors.length > 0) {
                console.warn('Import Errors:', res.data.errors);
                alert('Beberapa baris gagal diimpor. Cek konsol browser untuk detail.');
            }
            fetchStats();
            if (view === 'STUDENTS') fetchStudents();
        } catch (err) {
            alert('Gagal mengimpor data');
        } finally {
            setIsLoading(false);
            e.target.value = '';
        }
    };

    const downloadTemplate = async () => {
        try {
            const response = await api.get('/admin/students/template', {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'template_import_mahasiswa_gucyber.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err: any) {
            console.error('Download error:', err);
            const message = err.response?.data?.message || err.message || 'Gagal mendownload template.';
            alert(message);
        }
    };

    const enrollmentYears = ['Semua', '2026', '2025', '2024', '2023', '2022', '2021', '2020'];

    const renderHeader = () => (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
                {view !== 'FACULTIES' && user?.role === 'ADMIN' && (
                    <button
                        onClick={() => {
                            if (view === 'STUDENTS') {
                                setView('MAJORS');
                                setStudents([]);
                                setPaginationData(null);
                            } else if (view === 'MAJORS') {
                                setView('DEPARTMENTS');
                                setSelectedMajor(null);
                            } else {
                                setView('FACULTIES');
                                setSelectedFaculty(null);
                                setSelectedDepartment(null);
                            }
                            setCurrentPage(1);
                        }}
                        className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm active:scale-95"
                    >
                        <ArrowLeft className="w-5 h-5 text-slate-600" />
                    </button>
                )}
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <GraduationCap className="w-5 h-5 text-primary-600" />
                        <h2 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight uppercase italic">
                            {statusFilter ? `Mahasiswa ${statusFilter === 'AKTIF' ? 'Aktif' : 'Lulus'}` : 'Data Mahasiswa'}
                        </h2>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <span className={view === 'FACULTIES' ? 'text-primary-600' : ''}>Fakultas</span>
                        {selectedFaculty && (
                            <>
                                <ChevronRight className="w-4 h-4 text-slate-300" />
                                <span className={view === 'DEPARTMENTS' ? 'text-primary-600' : ''}>{selectedFaculty.name}</span>
                            </>
                        )}
                        {selectedDepartment && (
                            <>
                                <ChevronRight className="w-4 h-4 text-slate-300" />
                                <span className={view === 'MAJORS' ? 'text-primary-600' : ''}>{selectedDepartment.name}</span>
                            </>
                        )}
                        {selectedMajor && (
                            <>
                                <ChevronRight className="w-4 h-4 text-slate-300" />
                                <span className={view === 'STUDENTS' ? 'text-primary-600' : ''}>{selectedMajor.name}</span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="flex bg-white border border-slate-200 p-1 rounded-xl shadow-sm overflow-x-auto no-scrollbar max-w-[300px] md:max-w-none">
                    {enrollmentYears.slice(0, 5).map(year => (
                        <button
                            key={year}
                            onClick={() => {
                                setSelectedYear(year);
                                setCurrentPage(1);
                            }}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${selectedYear === year
                                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20'
                                : 'text-slate-500 hover:bg-slate-50'
                                }`}
                        >
                            {year}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={() => {
                            if (selectedDepartment) setFormData({ ...formData, department_id: selectedDepartment.id });
                            setIsModalOpen(true);
                        }}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 bg-primary-600 text-white rounded-xl font-bold text-xs sm:text-sm shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all active:scale-95 whitespace-nowrap"
                    >
                        <Plus className="w-4 h-4" />
                        Tambah
                    </button>
                    <div className="flex items-center gap-2">
                        <input
                            type="file"
                            id="excel-import"
                            className="hidden"
                            accept=".xlsx,.xls,.csv"
                            onChange={handleImport}
                        />
                        <button
                            onClick={downloadTemplate}
                            className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-all"
                            title="Download Template Excel"
                        >
                            <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                        <label
                            htmlFor="excel-import"
                            className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl font-bold text-xs sm:text-sm hover:bg-emerald-100 transition-all cursor-pointer whitespace-nowrap"
                        >
                            <FileUp className="w-3.5 h-3.5 sm:w-4 h-4" />
                            Import
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-6">
            {renderHeader()}

            <AnimatePresence mode="wait">
                {isFetching && students.length === 0 && facultyStats.length === 0 ? (
                    <motion.div
                        key="loader"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="py-20 text-center"
                    >
                        <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary-200" />
                        <p className="font-bold text-slate-400">Menyiapkan data akademik...</p>
                    </motion.div>
                ) : view === 'FACULTIES' ? (
                    <motion.div
                        key="faculties"
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {facultyStats.map((fac) => (
                            <button
                                key={fac.id}
                                onClick={() => {
                                    setSelectedFaculty(fac);
                                    setView('DEPARTMENTS');
                                }}
                                className="group bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary-100 transition-all text-left relative overflow-hidden active:scale-95"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50/50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary-100 transition-colors" />
                                <div className="relative z-10">
                                    <div className="w-14 h-14 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <Building2 className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-xl font-black text-slate-800 leading-tight mb-2">{fac.name}</h3>
                                    <div className="flex items-center gap-3 mt-4">
                                        <div className="px-3 py-1 bg-slate-50 rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                            {fac.departments_count} Jurusan
                                        </div>
                                        <div className="px-3 py-1 bg-emerald-50 rounded-full text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                                            {fac.students_count} Mahasiswa
                                        </div>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </motion.div>
                ) : view === 'DEPARTMENTS' ? (
                    <motion.div
                        key="departments"
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {facultyStats.find(f => f.id === selectedFaculty?.id)?.departments?.map((dept: any) => (
                            <button
                                key={dept.id}
                                onClick={() => {
                                    setSelectedDepartment(dept);
                                    setView('MAJORS');
                                    setCurrentPage(1);
                                }}
                                className="group bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary-100 transition-all text-left relative overflow-hidden active:scale-95"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-indigo-100 transition-colors" />
                                <div className="relative z-10">
                                    <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <Hexagon className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-xl font-black text-slate-800 leading-tight mb-2">{dept.name}</h3>
                                    <div className="flex items-center gap-2 mt-4">
                                        <div className="px-3 py-1 bg-indigo-50 rounded-full text-[10px] font-black text-indigo-600 uppercase tracking-widest">
                                            {dept.students_count} Mahasiswa
                                        </div>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </motion.div>
                ) : view === 'MAJORS' ? (
                    <motion.div
                        key="majors"
                        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {majorStats.map((major: any) => (
                            <button
                                key={major.id}
                                onClick={() => {
                                    setSelectedMajor(major);
                                    setView('STUDENTS');
                                    setCurrentPage(1);
                                }}
                                className="group bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary-100 transition-all text-left relative overflow-hidden active:scale-95"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50/50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary-100 transition-colors" />
                                <div className="relative z-10">
                                    <div className="w-14 h-14 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <MapIcon className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-xl font-black text-slate-800 leading-tight mb-2 uppercase tracking-tight">{major.name}</h3>
                                    <div className="flex items-center gap-2 mt-4">
                                        <div className="px-3 py-1 bg-primary-50 border border-primary-100 rounded-full text-[10px] font-black text-primary-600 uppercase tracking-widest">
                                            {major.students_count} Mahasiswa
                                        </div>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div
                        key="students"
                        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}
                        className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden"
                    >
                        <div className="p-6 border-b border-slate-50 bg-slate-50/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="relative w-full md:w-96">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Cari NIM atau nama mahasiswa..."
                                    className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none focus:ring-4 focus:ring-primary-500/10 transition-all font-medium"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-600 rounded-2xl">
                                <GraduationCap className="w-4 h-4" />
                                <span className="text-xs font-black uppercase tracking-widest">{paginationData?.total || 0} Mahasiswa ditemukan</span>
                            </div>
                        </div>

                        <div className="overflow-x-auto min-h-[400px]">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50">
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-[11px]">Identitas Mahasiswa</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-[11px] text-center">Kelas</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-[11px] text-center">Angkatan</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-[11px] text-center">UKT</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-[11px]">Kontak</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-[11px]">Program Studi (Prodi)</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-[11px]">Email</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-[11px]">Email Pribadi</th>
                                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-[11px] text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 relative">
                                    {isFetching && (
                                        <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
                                            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                                        </div>
                                    )}
                                    {students?.length > 0 ? (
                                        students.map((student) => (
                                            <tr key={student.id} className="hover:bg-slate-50/50 transition-colors group">
                                                <td className="px-8 py-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-lg shadow-primary-500/20 ring-4 ring-white">
                                                            {student.name.charAt(0)}
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-black text-slate-800 text-base">{student.name}</span>
                                                                <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tighter ${student.status === 'AKTIF'
                                                                    ? 'bg-emerald-50 text-emerald-600'
                                                                    : 'bg-indigo-50 text-indigo-600'
                                                                    }`}>
                                                                    {student.status || 'AKTIF'}
                                                                </span>
                                                            </div>
                                                            <span className="text-xs font-bold text-primary-600 tracking-wider text-[10px] uppercase">NIM: {student.nim}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-4 text-center">
                                                    <span className="px-3 py-1 bg-primary-50 text-primary-700 border border-primary-100 rounded-lg text-[11px] font-black uppercase tracking-wider shadow-sm">
                                                        {student.class_label || '-'}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-4 text-center">
                                                    <span className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-black">
                                                        {student.enrollment_year || '-'}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-4 text-center">
                                                    <span className="px-3 py-1 bg-amber-50 text-amber-600 border border-amber-100 rounded-lg text-[10px] font-black">
                                                        {student.ukt_category || 'K1'}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-4">
                                                    <div className="flex flex-col gap-1">
                                                        {student.phone ? (
                                                            <a href={`https://wa.me/${student.phone.replace(/[^0-9]/g, '')}`} target="_blank" className="flex items-center gap-2 text-emerald-600 font-black text-xs hover:underline">
                                                                <Phone className="w-3.5 h-3.5" />
                                                                {student.phone}
                                                            </a>
                                                        ) : (
                                                            <span className="text-slate-300 text-[10px] font-bold italic">No. HP Kosong</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-4">
                                                    <div className="flex items-center gap-2 text-primary-600 font-black text-xs uppercase tracking-tight">
                                                        <MapIcon className="w-3.5 h-3.5" />
                                                        {student.major?.name || 'Umum'}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-4">
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex items-center gap-2 text-slate-500 font-bold text-[11px] italic">
                                                            <Mail className="w-3.5 h-3.5 text-slate-300" />
                                                            {student.user?.email}
                                                        </div>
                                                        <div className="flex items-center gap-2 text-rose-500 font-black text-[11px]">
                                                            <Lock className="w-3.5 h-3.5 text-rose-300" />
                                                            {student.user?.password_plain || '-'}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-4">
                                                    {student.personal_email ? (
                                                        <div className="flex items-center gap-2 text-primary-600 font-bold text-xs lowercase">
                                                            <Mail className="w-3.5 h-3.5 text-primary-400" />
                                                            {student.personal_email}
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-300 text-[10px] font-bold italic">Belum Diisi</span>
                                                    )}
                                                </td>
                                                <td className="px-8 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {student.status === 'AKTIF' && (
                                                            <button
                                                                onClick={() => handleUpdateStatus(student.id, 'LULUS')}
                                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-xl font-black text-[10px] uppercase hover:bg-emerald-100 transition-all"
                                                                title="Luluskan Mahasiswa"
                                                            >
                                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                                Luluskan
                                                            </button>
                                                        )}
                                                        {student.status === 'LULUS' && (
                                                            <button
                                                                onClick={() => handleUpdateStatus(student.id, 'AKTIF')}
                                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-xl font-black text-[10px] uppercase hover:bg-amber-100 transition-all"
                                                                title="Aktifkan Kembali"
                                                            >
                                                                <Activity className="w-3.5 h-3.5" />
                                                                Batal Lulus
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => handleDelete(student.id)}
                                                            className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-all active:scale-95"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="px-8 py-20 text-center">
                                                <div className="max-w-xs mx-auto">
                                                    <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                                                        <GraduationCap className="w-10 h-10 text-slate-200" />
                                                    </div>
                                                    <p className="text-slate-400 font-bold">Tidak ada data mahasiswa untuk filter ini.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {paginationData && paginationData.last_page > 1 && (
                            <div className="p-6 border-t border-slate-50 bg-slate-50/30 flex items-center justify-between">
                                <p className="text-xs font-bold text-slate-400">
                                    Halaman <span className="text-slate-800">{paginationData.current_page}</span> dari <span className="text-slate-800">{paginationData.last_page}</span>
                                </p>
                                <div className="flex items-center gap-2">
                                    <button
                                        disabled={currentPage === 1 || isFetching}
                                        onClick={() => setCurrentPage(prev => prev - 1)}
                                        className="p-2 bg-white border border-slate-200 rounded-xl disabled:opacity-50 hover:bg-slate-50 transition-colors"
                                    >
                                        <ChevronLeft className="w-5 h-5" />
                                    </button>
                                    <button
                                        disabled={currentPage === paginationData.last_page || isFetching}
                                        onClick={() => setCurrentPage(prev => prev + 1)}
                                        className="p-2 bg-white border border-slate-200 rounded-xl disabled:opacity-50 hover:bg-slate-50 transition-colors"
                                    >
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Tambah Mahasiswa Baru"
            >
                <form onSubmit={handleAddStudent} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 focus:bg-white focus:border-primary-500/50 transition-all text-sm font-bold"
                                placeholder="Masukkan nama mahasiswa"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">NIM</label>
                            <div className="relative">
                                <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 focus:bg-white focus:border-primary-500/50 transition-all text-sm font-bold"
                                    placeholder="NIM"
                                    value={formData.nim}
                                    onChange={(e) => setFormData({ ...formData, nim: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">No. HP (WhatsApp)</label>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 focus:bg-white focus:border-primary-500/50 transition-all text-sm font-bold"
                                    placeholder="Contoh: 0812345..."
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email Pribadi</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="email"
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 focus:bg-white focus:border-primary-500/50 transition-all text-sm font-bold"
                                placeholder="email@pribadi.com"
                                value={formData.personal_email}
                                onChange={(e) => setFormData({ ...formData, personal_email: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Angkatan</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="number"
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 focus:bg-white focus:border-primary-500/50 transition-all text-sm font-bold"
                                    value={formData.enrollment_year}
                                    onChange={(e) => setFormData({ ...formData, enrollment_year: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Jurusan</label>
                            <div className="relative">
                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <select
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 focus:bg-white focus:border-primary-500/50 transition-all text-sm font-bold appearance-none"
                                    value={formData.department_id}
                                    onChange={(e) => setFormData({ ...formData, department_id: e.target.value, major_id: '' })}
                                >
                                    <option value="">Pilih Jurusan</option>
                                    {departments.map(dept => (
                                        <option key={dept.id} value={dept.id}>
                                            {dept.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Program Studi (Prodi)</label>
                        <div className="relative">
                            <MapIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select
                                required
                                disabled={!formData.department_id}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 focus:bg-white focus:border-primary-500/50 transition-all text-sm font-bold appearance-none disabled:opacity-50"
                                value={formData.major_id}
                                onChange={(e) => setFormData({ ...formData, major_id: e.target.value })}
                            >
                                <option value="">Pilih Prodi</option>
                                {allMajors
                                    .filter(m => m.department_id === formData.department_id)
                                    .map(major => (
                                        <option key={major.id} value={major.id}>
                                            {major.name}
                                        </option>
                                    ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Kategori UKT (Kelompok)</label>
                        <div className="relative">
                            <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 focus:bg-white focus:border-primary-500/50 transition-all text-sm font-bold appearance-none"
                                value={formData.ukt_category}
                                onChange={(e) => setFormData({ ...formData, ukt_category: e.target.value })}
                            >
                                <option value="K1">K1 - Rp 1.200.000</option>
                                <option value="K2">K2 - Rp 1.900.000</option>
                                <option value="K3">K3 - Rp 2.800.000</option>
                                <option value="K4">K4 - Rp 3.780.000</option>
                                <option value="K5">K5 - Rp 4.500.000</option>
                                <option value="K6">K6 - Rp 5.600.000</option>
                                <option value="K7">K7 - Rp 6.800.000</option>
                                <option value="K8">K8 - Rp 7.900.000</option>
                                <option value="K9">K9 - Rp 8.500.000</option>
                            </select>
                        </div>
                    </div>

                    <div className="bg-primary-50 border border-primary-100 p-5 rounded-3xl flex items-start gap-4">
                        <div className="p-3 bg-white rounded-2xl shadow-sm">
                            <Mail className="w-6 h-6 text-primary-600" />
                        </div>
                        <div>
                            <p className="text-xs font-black text-primary-700 uppercase tracking-widest">Alamat Email Kampus</p>
                            <p className="text-sm font-black text-primary-600/80 leading-relaxed mt-1 italic">
                                {(() => {
                                    const parts = formData.name.trim().split(/\s+/).filter(Boolean);
                                    let prefix = (parts[0] || 'nama').toLowerCase();
                                    if (parts.length > 1) prefix += parts[1].toLowerCase();
                                    return `${prefix.replace(/[^a-z0-9]/g, '')}.${(formData.nim || 'nim').toLowerCase()}@gucyber.ac.id`;
                                })()}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Password Khusus (Opsional)</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 focus:bg-white focus:border-primary-500/50 transition-all text-sm font-bold"
                                placeholder="Kosongkan untuk acak 8 karakter"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="pt-6 flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            disabled={isLoading}
                            className="flex-1 py-4 bg-primary-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-primary-500/20 hover:bg-primary-700 transition-all flex items-center justify-center gap-3 active:scale-95"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                            Simpan Mahasiswa
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
