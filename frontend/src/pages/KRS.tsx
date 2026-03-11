import { useState, useEffect } from 'react';
import {
    BookOpen,
    Search,
    Info,
    CheckCircle2,
    Plus,
    Trash2,
    ArrowRight,
    Clock,
    MapPin,
    User,
    Loader2,
    BookX,
    AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';

export const KRS = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [selectedSchedules, setSelectedSchedules] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/academic/courses');
            // Flatten courses to schedules for easier selection if a course has multiple schedules
            // Or just show courses and their first schedule for simplicity as per current UI
            setCourses(res.data);
        } catch (err) {
            console.error('Failed to fetch courses:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleSchedule = (schedule: any) => {
        setSelectedSchedules(prev => {
            const exists = prev.find(s => s.id === schedule.id);
            if (exists) {
                return prev.filter(s => s.id !== schedule.id);
            } else {
                // Check if adding this exceeds SKS limit (e.g. 24)
                const currentSKS = prev.reduce((sum, s) => sum + (s.course?.sks || 0), 0);
                if (currentSKS + (schedule.course?.sks || 0) > 24) {
                    alert('Batas maksimal SKS (24) terlampaui!');
                    return prev;
                }
                return [...prev, schedule];
            }
        });
    };

    const handleSubmitKrs = async () => {
        if (selectedSchedules.length === 0) return;

        setIsSubmitting(true);
        setMessage(null);
        try {
            await api.post('/academic/krs', {
                schedule_ids: selectedSchedules.map(s => s.id)
            });
            setMessage({ type: 'success', text: 'KRS berhasil diajukan! Menunggu validasi Dosen Wali.' });
            setSelectedSchedules([]);
        } catch (err: any) {
            setMessage({
                type: 'error',
                text: err.response?.data?.error || 'Gagal mengajukan KRS. Pastikan Anda belum mengambil matakuliah ini.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const totalSKS = selectedSchedules.reduce((sum, s) => sum + (s.course?.sks || 0), 0);

    const filteredSchedules = courses.flatMap(course =>
        (course.schedules || []).map((s: any) => ({ ...s, course }))
    ).filter(s =>
        s.course?.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.course?.code?.toLowerCase().includes(search.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                <p className="font-black text-slate-400 uppercase tracking-widest text-xs italic">Memuat Katalog Mata Kuliah Jurusan Anda...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Header Section */}
            <section className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col md:flex-row md:items-center justify-between gap-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-50 rounded-full blur-3xl -mr-40 -mt-40 opacity-60"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 bg-indigo-600 text-white rounded-[1.25rem] flex items-center justify-center shadow-xl shadow-indigo-500/30">
                            <BookOpen className="w-8 h-8" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic leading-none">KRS Online</h2>
                            <p className="text-slate-400 font-bold mt-2 uppercase tracking-widest text-[10px]">Portal Pengisian Kartu Rencana Studi</p>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 flex items-center gap-8 bg-slate-50 p-6 rounded-[2rem]">
                    <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Maksimal SKS</p>
                        <p className="text-2xl font-black text-indigo-600 italic">24 SKS</p>
                    </div>
                    <div className="h-10 w-px bg-slate-200"></div>
                    <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">SKS Terpilih</p>
                        <p className={`text-2xl font-black italic transition-colors ${totalSKS > 24 ? 'text-rose-500 underline' : 'text-emerald-500'}`}>{totalSKS} SKS</p>
                    </div>
                </div>
            </section>

            {message && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-6 rounded-[2rem] flex items-center gap-4 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                        }`}
                >
                    {message.type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                    <p className="font-bold text-sm uppercase tracking-wider">{message.text}</p>
                </motion.div>
            )}

            {/* Main Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

                {/* Left Column: Course Selection */}
                <div className="xl:col-span-2 space-y-6">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                            <input
                                type="text"
                                placeholder="Cari Kode atau Nama Mata Kuliah..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full bg-white border border-slate-100 rounded-[2rem] py-5 pl-16 pr-6 outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all shadow-sm font-bold text-slate-700 placeholder:text-slate-300"
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        {filteredSchedules.length > 0 ? filteredSchedules.map((schedule) => {
                            const isSelected = selectedSchedules.some(s => s.id === schedule.id);
                            return (
                                <motion.div
                                    layout
                                    key={schedule.id}
                                    className={`p-8 rounded-[2.5rem] border transition-all duration-500 group relative overflow-hidden ${isSelected
                                        ? 'bg-indigo-50 border-indigo-200 shadow-xl shadow-indigo-500/10'
                                        : 'bg-white border-slate-100 hover:border-indigo-200 hover:shadow-2xl hover:shadow-slate-200/50'
                                        }`}
                                >
                                    <div className="flex flex-col md:flex-row md:items-center gap-8">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-4">
                                                <span className="px-3 py-1 bg-slate-100 text-[9px] font-black text-slate-500 rounded-full uppercase tracking-widest">{schedule.course.code}</span>
                                                <span className="px-3 py-1 bg-indigo-100 text-[9px] font-black text-indigo-600 rounded-full uppercase tracking-widest">{schedule.course.sks} SKS</span>
                                            </div>
                                            <h4 className="text-xl font-black text-slate-800 uppercase italic tracking-tight group-hover:text-indigo-600 transition-colors leading-tight">{schedule.course.name}</h4>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                                                <div className="flex items-center gap-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                                    <User className="w-4 h-4 text-indigo-500" />
                                                    <span className="truncate">{schedule.lecturer?.user?.name || 'TBA'}</span>
                                                </div>
                                                <div className="flex items-center gap-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                                    <Clock className="w-4 h-4 text-indigo-500" />
                                                    {schedule.day}, {schedule.start_time?.substring(0, 5) || '00:00'} - {schedule.end_time?.substring(0, 5) || '00:00'}
                                                </div>
                                                <div className="flex items-center gap-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                                    <MapPin className="w-4 h-4 text-indigo-500" />
                                                    {schedule.room}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between md:justify-end gap-10 border-t md:border-t-0 pt-6 md:pt-0 border-slate-50">
                                            <div className="text-right">
                                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Status Kuota</p>
                                                <p className="text-sm font-black text-slate-700 italic uppercase">Tersedia</p>
                                            </div>
                                            <button
                                                onClick={() => toggleSchedule(schedule)}
                                                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all active:scale-90 ${isSelected
                                                    ? 'bg-rose-50 text-rose-500 hover:bg-rose-100'
                                                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-600/30'
                                                    }`}
                                            >
                                                {isSelected ? <Trash2 className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        }) : (
                            <div className="bg-white rounded-[3rem] p-20 border border-dashed border-slate-100 text-center space-y-4">
                                <BookX className="w-16 h-16 text-slate-200 mx-auto" />
                                <h3 className="text-xl font-black text-slate-800 uppercase italic">Tidak Menemukan Mata Kuliah</h3>
                                <p className="text-slate-400 font-medium max-w-xs mx-auto text-sm">Coba cari dengan kata kunci lain atau hubungi admin jurusan jika mata kuliiah tidak muncul.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Checkout/Summary */}
                <div className="space-y-6">
                    <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-2xl p-10 pb-12 sticky top-28 overflow-hidden">
                        <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600"></div>
                        <h3 className="text-2xl font-black text-slate-900 mb-8 uppercase italic flex items-center gap-3">
                            Ringkasan
                            <span className="text-[10px] font-black px-3 py-1.5 bg-indigo-600 text-white rounded-full ml-auto not-italic tracking-widest">
                                {selectedSchedules.length} SELECTED
                            </span>
                        </h3>

                        <div className="space-y-4 mb-10 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                            <AnimatePresence mode="popLayout">
                                {selectedSchedules.length === 0 ? (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="text-center py-20 bg-slate-50 rounded-[2.5rem]"
                                    >
                                        <Info className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Belum Ada Pilihan</p>
                                    </motion.div>
                                ) : (
                                    selectedSchedules.map(schedule => (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.9, x: 20 }}
                                            animate={{ opacity: 1, scale: 1, x: 0 }}
                                            exit={{ opacity: 0, scale: 0.9, x: -20 }}
                                            key={schedule.id}
                                            className="flex items-center gap-5 p-5 bg-slate-50 rounded-[2rem] border border-transparent hover:border-indigo-100 transition-all group"
                                        >
                                            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center font-black text-indigo-600 shadow-sm transition-transform group-hover:scale-110 border border-slate-100 italic">
                                                {schedule.course.sks}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h5 className="text-xs font-black text-slate-800 uppercase italic truncate leading-none mb-2">{schedule.course.name}</h5>
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{schedule.course.code}</p>
                                            </div>
                                            <button
                                                onClick={() => toggleSchedule(schedule)}
                                                className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </motion.div>
                                    ))
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="border-t-2 border-dashed border-slate-100 pt-8 space-y-6">
                            <div className="flex justify-between items-end px-2">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">Akumulasi Kredit</p>
                                    <p className="text-xs font-bold text-slate-500">SKS TOTAL SEMESTER</p>
                                </div>
                                <p className="text-4xl font-black text-slate-900 italic leading-none">{totalSKS}</p>
                            </div>

                            <div className="p-6 bg-emerald-50 rounded-[2rem] border border-emerald-100 flex items-start gap-4">
                                <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                                <p className="text-[10px] font-bold text-emerald-700 leading-relaxed uppercase tracking-widest">
                                    Pilihan Anda akan divalidasi oleh Dosen Wali secara sistematis sebelum resmi masuk krs.
                                </p>
                            </div>

                            <button
                                onClick={handleSubmitKrs}
                                disabled={selectedSchedules.length === 0 || totalSKS > 24 || isSubmitting}
                                className="w-full py-6 bg-slate-900 text-white rounded-[2rem] flex items-center justify-center gap-4 font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-900/40 hover:bg-indigo-600 hover:shadow-indigo-500/30 transition-all disabled:opacity-30 disabled:grayscale active:scale-95 group"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        Ajukan KRS Sekarang
                                        <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};
