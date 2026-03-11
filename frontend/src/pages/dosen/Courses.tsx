import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen,
    Users,
    MoreVertical,
    ChevronRight,
    TrendingUp,
    Plus,
    X,
    Clock,
    MapPin,
    CheckCircle2,
    Search,
    Loader2
} from 'lucide-react';
import api from '../../utils/api';

export const LecturersCourses = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [availableCourses, setAvailableCourses] = useState<any[]>([]);
    const [isFetching, setIsFetching] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        course_id: '',
        day: '',
        start_time: '',
        end_time: '',
        room: ''
    });

    useEffect(() => {
        fetchMyCourses();
    }, []);

    const fetchMyCourses = async () => {
        setIsFetching(true);
        try {
            const res = await api.get('/academic/schedule/me');
            setCourses(res.data);
        } catch (err) {
            console.error('Failed to fetch courses:', err);
        } finally {
            setIsFetching(false);
        }
    };

    const fetchAvailableCourses = async () => {
        try {
            const res = await api.get('/academic/courses/available');
            setAvailableCourses(res.data);
        } catch (err) {
            console.error('Failed to fetch available courses:', err);
        }
    };

    const handleOpenModal = () => {
        fetchAvailableCourses();
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/academic/schedules', formData);
            alert('Mata kuliah berhasil ditambahkan!');
            setIsModalOpen(false);
            setFormData({
                course_id: '',
                day: '',
                start_time: '',
                end_time: '',
                room: ''
            });
            fetchMyCourses();
        } catch (err) {
            alert('Gagal menambahkan mata kuliah. Pastikan semua data terisi.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredAvailable = availableCourses.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const days = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU', 'MINGGU'];

    return (
        <div className="space-y-8 pb-12 relative">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-12 bg-white rounded-[3.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 flex flex-col md:flex-row md:items-center justify-between gap-8 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 -z-10 animate-pulse"></div>
                <div className="flex items-center gap-8">
                    <div className="w-20 h-20 bg-indigo-600 rounded-[1.75rem] flex items-center justify-center text-white shadow-2xl shadow-indigo-500/30">
                        <BookOpen className="w-10 h-10" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase leading-none italic">Mata Kuliah Diampu</h2>
                        <p className="text-slate-400 font-bold mt-3 uppercase tracking-widest text-[10px]">Total {courses.length} Matkul Aktif Semester Ini</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleOpenModal}
                        className="flex items-center gap-3 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/30 active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        Ambil Mata Kuliah
                    </button>
                    <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center gap-3">
                        <TrendingUp className="w-5 h-5" />
                        <span className="text-xs font-black uppercase tracking-widest">Kurikulum Merdeka</span>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {isFetching ? (
                    Array(2).fill(0).map((_, i) => (
                        <div key={i} className="h-64 bg-slate-100 rounded-[2.5rem] animate-pulse"></div>
                    ))
                ) : courses.length > 0 ? (
                    courses.map((item) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-10 bg-white rounded-[3rem] border border-slate-100 shadow-xl group hover:border-indigo-500/20 transition-all flex flex-col gap-8"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 bg-slate-50 text-slate-800 rounded-2xl flex items-center justify-center font-black text-xl shadow-sm border border-slate-100 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                        {item.course?.name.charAt(0)}
                                    </div>
                                    <div>
                                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-black uppercase tracking-widest block w-fit mb-2">
                                            {item.course?.code}
                                        </span>
                                        <h4 className="text-xl font-black text-slate-900 uppercase tracking-tight group-hover:text-indigo-600 transition-colors">{item.course?.name}</h4>
                                    </div>
                                </div>
                                <button className="p-2 text-slate-300 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all">
                                    <MoreVertical className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="p-4 bg-slate-50 rounded-2xl text-center">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">SKS</p>
                                    <p className="text-lg font-black text-slate-800 uppercase italic">{item.course?.sks || 3}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-2xl text-center">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Ruang</p>
                                    <p className="text-lg font-black text-slate-800 uppercase italic">{item.room}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-2xl text-center">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Hari</p>
                                    <p className="text-lg font-black text-slate-800 uppercase italic">{item.day}</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center">
                                        <Users className="w-4 h-4 text-indigo-600" />
                                    </div>
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Peserta Kuliah Aktif</span>
                                </div>
                                <button className="flex items-center gap-2 text-indigo-600 font-black text-[10px] uppercase tracking-widest hover:translate-x-1 transition-all">
                                    Lihat Detail Silabus
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <div className="col-span-full py-24 bg-white rounded-[3rem] border border-dashed border-slate-200 text-center">
                        <BookOpen className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                        <h3 className="text-xl font-black text-slate-800 mb-2 uppercase italic">Belum Ada Mata Kuliah</h3>
                        <p className="text-slate-400 font-medium max-w-xs mx-auto">Silahkan klik tombol "Ambil Mata Kuliah" untuk mulai mengampu mata kuliah baru.</p>
                    </div>
                )}
            </div>

            {/* Modal Ambil Mata Kuliah */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsModalOpen(false)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                        ></motion.div>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-indigo-600 text-white">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                                        <Plus className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black uppercase tracking-tight">Ambil Mata Kuliah</h3>
                                        <p className="text-indigo-100 text-[10px] font-bold uppercase tracking-widest">Pilih dari katalog jurusan Anda</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="p-3 hover:bg-white/10 rounded-2xl transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-8 custom-scrollbar">
                                {/* Course Selection */}
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Pilih Mata Kuliah</label>
                                    <div className="relative mb-4">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="text"
                                            placeholder="Cari kode atau nama matkul..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full bg-slate-50 border-none rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-sm"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 gap-3 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                                        {filteredAvailable.map(course => (
                                            <button
                                                key={course.id}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, course_id: course.id })}
                                                className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between group ${formData.course_id === course.id
                                                        ? 'border-indigo-600 bg-indigo-50'
                                                        : 'border-slate-50 bg-slate-50 hover:border-indigo-200'
                                                    }`}
                                            >
                                                <div>
                                                    <p className={`font-black uppercase text-sm ${formData.course_id === course.id ? 'text-indigo-600' : 'text-slate-700'}`}>{course.name}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{course.code} • {course.sks} SKS</p>
                                                </div>
                                                {formData.course_id === course.id && (
                                                    <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Schedule Details */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hari Perkuliahan</label>
                                        <select
                                            required
                                            value={formData.day}
                                            onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                                            className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-black text-sm uppercase"
                                        >
                                            <option value="">PILIH HARI</option>
                                            {days.map(d => <option key={d} value={d}>{d}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ruang Kelas</label>
                                        <div className="relative">
                                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input
                                                required
                                                type="text"
                                                placeholder="Contoh: LAB 3, R. 401"
                                                value={formData.room}
                                                onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                                                className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-6 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-black text-sm uppercase"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Jam Mulai</label>
                                        <div className="relative">
                                            <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input
                                                required
                                                type="time"
                                                value={formData.start_time}
                                                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                                                className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-6 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-black text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Jam Selesai</label>
                                        <div className="relative">
                                            <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input
                                                required
                                                type="time"
                                                value={formData.end_time}
                                                onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                                                className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-6 outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-black text-sm"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting || !formData.course_id}
                                    className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/30 disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95"
                                >
                                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                                    Simpan Pengajuan Ampu
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
