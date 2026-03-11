import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Activity,
    Plus,
    Trash2,
    Loader2,
    Hash,
    Calendar,
    AlertCircle,
    ArrowRightCircle,
    Power,
    ChevronDown
} from 'lucide-react';
import api from '../../utils/api';
import { Modal } from '../../components/ui/Modal';

export const Semesters = () => {
    const [periods, setPeriods] = useState<any[]>([]);
    const [years, setYears] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);

    const [formData, setFormData] = useState({
        academic_year_id: '',
        semester: 'Ganjil',
        code: '', // e.g. 20231
        start_date: '',
        end_date: ''
    });

    const fetchData = async () => {
        setIsFetching(true);
        try {
            const [periodRes, yearRes] = await Promise.all([
                api.get('/admin/academic-periods'),
                api.get('/admin/academic-years')
            ]);
            setPeriods(periodRes.data);
            setYears(yearRes.data);
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddPeriod = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await api.post('/admin/academic-periods', formData);
            setPeriods([res.data, ...periods]);
            setIsModalOpen(false);
            setFormData({
                academic_year_id: '',
                semester: 'Ganjil',
                code: '',
                start_date: '',
                end_date: ''
            });
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal menambahkan semester');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Hapus semester ini?')) return;
        try {
            await api.delete(`/admin/academic-periods/${id}`);
            setPeriods(periods.filter(p => p.id !== id));
        } catch (err) {
            alert('Gagal menghapus data');
        }
    };

    const handleToggleStatus = async (id: string) => {
        try {
            const res = await api.patch(`/admin/academic-periods/${id}/toggle`);
            setPeriods(periods.map(p => p.id === id ? res.data : { ...p, is_active: false }));
        } catch (err) {
            alert('Gagal mengubah status');
        }
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Top Info Banner */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-r from-violet-600 to-indigo-700 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-500/20 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-3xl font-black tracking-tight">Semester Aktif</h2>
                        <p className="text-violet-100 font-bold mt-1 opacity-80 uppercase tracking-widest text-xs">
                            Kalender Akademik • {periods.length} Semester Terdata
                        </p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-3 px-6 py-3 bg-white text-violet-700 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-black/10 hover:bg-violet-50 transition-all active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        Tambah Semester
                    </button>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode='popLayout'>
                    {isFetching ? (
                        Array(3).fill(0).map((_, i) => (
                            <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 animate-pulse h-64"></div>
                        ))
                    ) : periods.length > 0 ? (
                        periods.map((period, idx) => (
                            <motion.div
                                key={period.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.05 }}
                                className={`group relative bg-white p-8 rounded-[2.5rem] border transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 ${period.is_active
                                    ? 'border-violet-200 shadow-xl shadow-violet-500/10 ring-1 ring-violet-100'
                                    : 'border-slate-100 shadow-xl shadow-slate-200/40'
                                    }`}
                            >
                                <div className="flex items-start justify-between mb-8">
                                    <div className={`p-4 rounded-2xl transition-all duration-500 ${period.is_active ? 'bg-violet-500 text-white shadow-lg shadow-violet-200' : 'bg-slate-50 text-slate-400 group-hover:bg-violet-50 group-hover:text-violet-500'
                                        }`}>
                                        <Activity className="w-6 h-6" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleToggleStatus(period.id)}
                                            className={`p-2.5 rounded-xl transition-all ${period.is_active
                                                ? 'bg-violet-100 text-violet-600 hover:bg-violet-200'
                                                : 'bg-slate-100 text-slate-400 hover:bg-violet-50 hover:text-violet-500'
                                                }`}
                                            title={period.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                        >
                                            <Power className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(period.id)}
                                            className="p-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-[10px] font-black text-violet-600 bg-violet-50 px-2 py-0.5 rounded-lg uppercase tracking-widest">
                                                ID: {period.code}
                                            </span>
                                            {period.is_active && (
                                                <span className="flex items-center gap-1 text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                                                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                                    Running
                                                </span>
                                            )}
                                        </div>
                                        <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-tight">
                                            {period.academic_year?.year} <br />
                                            <span className="text-violet-600 italic">Semester {period.semester}</span>
                                        </h3>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 group-hover:bg-white transition-colors">
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Mulai</span>
                                            <span className="text-xs font-black text-slate-700">
                                                {period.start_date ? new Date(period.start_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}
                                            </span>
                                        </div>
                                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 group-hover:bg-white transition-colors">
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Selesai</span>
                                            <span className="text-xs font-black text-slate-700">
                                                {period.end_date ? new Date(period.end_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <ArrowRightCircle className="absolute bottom-8 right-8 w-12 h-12 text-slate-50 opacity-0 group-hover:opacity-100 group-hover:text-violet-50 group-hover:-rotate-45 transition-all duration-700" />
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full py-32 text-center bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
                                <AlertCircle className="w-10 h-10" />
                            </div>
                            <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Belum ada pengaturan semester.</p>
                        </div>
                    )}
                </AnimatePresence>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Konfigurasi Semester Baru"
            >
                <form onSubmit={handleAddPeriod} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Tahun Ajaran Induk</label>
                        <div className="relative group">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-violet-500 transition-colors pointer-events-none" />
                            <select
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-11 pr-10 outline-none focus:ring-4 focus:ring-violet-500/10 focus:bg-white transition-all text-sm font-bold appearance-none"
                                value={formData.academic_year_id}
                                onChange={(e) => setFormData({ ...formData, academic_year_id: e.target.value })}
                            >
                                <option value="">Pilih Tahun Ajaran</option>
                                {years.map(y => (
                                    <option key={y.id} value={y.id}>{y.year}</option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <ChevronDown className="w-4 h-4 text-slate-400" />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Jenis Semester</label>
                            <div className="relative group">
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                <select
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-4 outline-none focus:ring-4 focus:ring-violet-500/10 focus:bg-white transition-all text-sm font-bold appearance-none"
                                    value={formData.semester}
                                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                                >
                                    <option value="Ganjil">GANJIL</option>
                                    <option value="Genap">GENAP</option>
                                    <option value="Antara">ANTARA</option>
                                </select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Kode Semester</label>
                            <div className="relative group">
                                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-violet-500 transition-colors" />
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-11 pr-4 outline-none focus:ring-4 focus:ring-violet-500/10 focus:bg-white transition-all text-sm font-bold uppercase tracking-widest"
                                    placeholder="Cth: 20231"
                                    value={formData.code}
                                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Tanggal Mulai</label>
                            <input
                                type="date"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-4 outline-none focus:ring-4 focus:ring-violet-500/10 focus:bg-white transition-all text-sm font-bold"
                                value={formData.start_date}
                                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Tanggal Selesai</label>
                            <input
                                type="date"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-4 outline-none focus:ring-4 focus:ring-violet-500/10 focus:bg-white transition-all text-sm font-bold"
                                value={formData.end_date}
                                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="pt-6 flex gap-4">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            disabled={isLoading}
                            className="flex-1 py-4 bg-violet-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-violet-500/20 hover:bg-violet-700 transition-all flex items-center justify-center gap-3 active:scale-95"
                        >
                            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Plus className="w-5 h-5" />}
                            Simpan Semester
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
