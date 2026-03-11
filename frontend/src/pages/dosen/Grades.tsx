import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    BookOpen,
    Users,
    ChevronRight,
    ArrowLeft,
    Loader2,
    CheckCircle
} from 'lucide-react';
import api from '../../utils/api';

export const Grades = () => {
    const [classes, setClasses] = useState<any[]>([]);
    const [selectedClass, setSelectedClass] = useState<any>(null);
    const [students, setStudents] = useState<any[]>([]);
    const [isFetching, setIsFetching] = useState(true);
    const [isLoadingStudents, setIsLoadingStudents] = useState(false);
    const [searchClass] = useState('');

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const res = await api.get('/academic/schedule/me');
                setClasses(res.data);
            } catch (err) {
                console.error('Failed to fetch schedules:', err);
            } finally {
                setIsFetching(false);
            }
        };
        fetchClasses();
    }, []);

    const handleSelectClass = async (cls: any) => {
        setSelectedClass(cls);
        setIsLoadingStudents(true);
        try {
            const res = await api.get(`/academic/class/${cls.id}/students`);
            setStudents(res.data);
        } catch (err) {
            console.error('Failed to fetch class students:', err);
        } finally {
            setIsLoadingStudents(false);
        }
    };

    const handleUpdateGrade = async (enrollmentId: string, grade: string) => {
        try {
            await api.patch(`/academic/enrollments/${enrollmentId}/grade`, { grade });
            setStudents(prev => prev.map(s => s.id === enrollmentId ? { ...s, grade } : s));
        } catch (err) {
            alert('Gagal memperbarui nilai');
        }
    };

    const filteredClasses = classes.filter(c =>
        c.course?.name.toLowerCase().includes(searchClass.toLowerCase()) ||
        c.course?.code.toLowerCase().includes(searchClass.toLowerCase())
    );

    if (selectedClass) {
        return (
            <div className="space-y-8 pb-12">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                    <div className="flex items-center gap-6">
                        <button
                            onClick={() => setSelectedClass(null)}
                            className="p-4 bg-white rounded-2xl hover:bg-slate-50 transition-colors shadow-sm border border-slate-100 group"
                        >
                            <ArrowLeft className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:-translate-x-1 transition-all" />
                        </button>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                                    {selectedClass.course?.code}
                                </span>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">• {selectedClass.room}</span>
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase leading-none">{selectedClass.course?.name}</h2>
                            <p className="text-xs text-slate-400 font-bold uppercase mt-2">Daftar Mahasiswa & Input Nilai Akhir</p>
                        </div>
                    </div>
                </motion.div>

                <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden min-h-[500px] flex flex-col relative">
                    <div className="overflow-x-auto flex-1">
                        {isLoadingStudents ? (
                            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
                                <div className="flex flex-col items-center gap-3">
                                    <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Memuat Mahasiswa...</p>
                                </div>
                            </div>
                        ) : (
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50">
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Mahasiswa</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">NIM</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Status</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Nilai Akhir</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {students.map((enrollment) => (
                                        <tr key={enrollment.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-10 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-lg border-2 border-white shadow-lg shadow-indigo-500/10">
                                                        {enrollment.student?.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <span className="font-black text-slate-800 text-sm uppercase block leading-none">{enrollment.student?.name}</span>
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1 block">
                                                            {enrollment.student?.department?.name || 'Mahasiswa'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <span className="font-black text-slate-700 text-sm tracking-widest">{enrollment.student?.nim}</span>
                                            </td>
                                            <td className="px-10 py-6 text-center">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                                                    <CheckCircle className="w-3 h-3" />
                                                    Aktif
                                                </span>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="flex justify-center">
                                                    <select
                                                        value={enrollment.grade || ''}
                                                        onChange={(e) => handleUpdateGrade(enrollment.id, e.target.value)}
                                                        className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-black text-slate-800 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/30 transition-all appearance-none text-center min-w-[80px]"
                                                    >
                                                        <option value="">-</option>
                                                        <option value="A">A</option>
                                                        <option value="A-">A-</option>
                                                        <option value="B+">B+</option>
                                                        <option value="B">B</option>
                                                        <option value="B-">B-</option>
                                                        <option value="C+">C+</option>
                                                        <option value="C">C</option>
                                                        <option value="D">D</option>
                                                        <option value="E">E</option>
                                                    </select>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {students.length === 0 && !isLoadingStudents && (
                                        <tr>
                                            <td colSpan={4} className="py-24 text-center">
                                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                                    <Users className="w-10 h-10 text-slate-200" />
                                                </div>
                                                <p className="text-slate-400 font-black uppercase tracking-widest text-xs tracking-[0.2em]">Belum ada mahasiswa yang mengambil kelas ini.</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 rounded-[3rem] p-12 text-white shadow-2xl shadow-indigo-600/30 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[100px] translate-x-1/2 -translate-y-1/2"></div>
                <div className="relative z-10">
                    <h2 className="text-4xl font-black tracking-tight uppercase italic leading-none">Pusat Input Nilai</h2>
                    <p className="text-indigo-100 font-bold mt-4 uppercase tracking-[0.3em] text-[10px] opacity-80">Managemen Hasil Studi Mahasiswa • Semester Ganjil 2023/2024</p>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {isFetching ? (
                    Array(3).fill(0).map((_, i) => (
                        <div key={i} className="h-64 bg-slate-100 rounded-[2.5rem] animate-pulse"></div>
                    ))
                ) : filteredClasses.length > 0 ? (
                    filteredClasses.map((cls) => (
                        <motion.button
                            key={cls.id}
                            whileHover={{ y: -8 }}
                            onClick={() => handleSelectClass(cls)}
                            className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50 text-left group hover:border-indigo-500/20 transition-all flex flex-col justify-between min-h-[320px]"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-8">
                                    <div className="p-4 bg-indigo-50 text-indigo-600 rounded-[1.5rem] group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-lg shadow-indigo-500/10 uppercase font-black text-xs italic">
                                        {cls.course?.code}
                                    </div>
                                    <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 rounded-full">
                                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Aktif</span>
                                    </div>
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 leading-tight uppercase tracking-tight group-hover:text-indigo-600 transition-colors mb-4 line-clamp-2">
                                    {cls.course?.name}
                                </h3>
                                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] italic">
                                    {cls.day} • {cls.start_time} - {cls.end_time}
                                </p>
                            </div>

                            <div className="pt-8 border-t border-slate-50 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex -space-x-3">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-400 uppercase">{i}</div>
                                        ))}
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Data MHS</span>
                                </div>
                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                    <ChevronRight className="w-6 h-6" />
                                </div>
                            </div>
                        </motion.button>
                    ))
                ) : (
                    <div className="col-span-full py-24 bg-white rounded-[3rem] border border-dashed border-slate-200 text-center">
                        <BookOpen className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                        <p className="text-slate-400 font-black uppercase tracking-widest">Tidak ada jadwal mengajar ditemukan.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
