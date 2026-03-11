import { useState, useEffect, useCallback } from 'react';
import {
    Users,
    Search,
    Loader2,
    GraduationCap,
    UserCheck,
    Mail,
    Map as MapIcon,
} from 'lucide-react';
import api from '../../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

export const Mentorship = () => {
    const [students, setStudents] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchMentoredStudents = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/academic/mentored-students', {
                params: { search: debouncedSearch }
            });
            setStudents(res.data);
        } catch (err) {
            console.error('Failed to fetch mentored students:', err);
        } finally {
            setIsLoading(false);
        }
    }, [debouncedSearch]);

    useEffect(() => {
        fetchMentoredStudents();
    }, [fetchMentoredStudents]);

    const handleReqGraduation = async (studentId: string) => {
        if (!confirm('Ajukan kelulusan untuk mahasiswa ini? Mahasiswa akan diverifikasi oleh Pengelola.')) return;
        try {
            await api.post(`/academic/students/${studentId}/request-graduation`);
            alert('Pengajuan berhasil dikirim.');
            fetchMentoredStudents();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal mengajukan kelulusan.');
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                            <UserCheck className="w-5 h-5" />
                        </div>
                        <h2 className="text-sm font-black text-indigo-600 uppercase tracking-widest">Dosen Wali</h2>
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                        Bimbingan <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">Perwalian</span>
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Manajemen dan pemantauan perkembangan akademik mahasiswa bimbingan.</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-col sm:flex-row gap-4 w-full md:w-auto"
                >
                    <div className="relative group flex-1 sm:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Cari Nama atau NIM..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-slate-700 shadow-sm"
                        />
                    </div>
                </motion.div>
            </div>

            {/* List Section */}
            <AnimatePresence mode="wait">
                {isLoading ? (
                    <motion.div
                        key="loader"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="py-20 flex flex-col items-center justify-center"
                    >
                        <Loader2 className="w-12 h-12 animate-spin text-indigo-500 mb-4" />
                        <p className="text-slate-400 font-bold">Mengambil data bimbingan...</p>
                    </motion.div>
                ) : students.length > 0 ? (
                    <motion.div
                        key="list"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
                    >
                        {students.map((student) => (
                            <motion.div
                                key={student.id}
                                layout
                                className="modern-card group p-6 hover:border-indigo-200 transition-all"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-center gap-5">
                                        <div className="w-16 h-16 rounded-[1.5rem] bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center font-black text-2xl shadow-xl shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                                            {student.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="text-xl font-black text-slate-800 leading-tight">{student.name}</h3>
                                                {student.status === 'DIAJUKAN_LULUS' && (
                                                    <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-[9px] font-black rounded-full uppercase tracking-tighter border border-amber-100">
                                                        Proses Lulus
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider">
                                                <span className="bg-indigo-50 px-2 py-0.5 rounded-md">NIM: {student.nim}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {student.status === 'AKTIF' && (
                                        <button
                                            onClick={() => handleReqGraduation(student.id)}
                                            className="px-4 py-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-xl font-black text-xs uppercase tracking-tight transition-all active:scale-95 flex items-center gap-2 border border-emerald-100 shadow-sm"
                                        >
                                            <GraduationCap className="w-4 h-4" />
                                            Ajukan Lulus
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-slate-50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-indigo-500 transition-colors">
                                            <MapIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Program Studi</p>
                                            <p className="text-sm font-bold text-slate-700 truncate">{student.department?.name || '-'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-indigo-500 transition-colors">
                                            <Mail className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</p>
                                            <p className="text-sm font-bold text-slate-700 truncate italic lowercase">{student.user?.email || '-'}</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="py-20 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100"
                    >
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Users className="w-10 h-10 text-slate-200" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-2">Tidak ada mahasiswa perwalian</h3>
                        <p className="text-slate-400 font-medium">Mahasiswa yang Anda bimbing akan muncul di sini.</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
