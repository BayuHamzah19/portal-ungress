import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    Plus,
    Trash2,
    Loader2,
    CheckCircle2,
    XCircle,
    Hash,
    AlertCircle,
    Power
} from 'lucide-react';
import api from '../../utils/api';
import { Modal } from '../../components/ui/Modal';

export const AcademicYears = () => {
    const [years, setYears] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [searchTerm] = useState('');

    const [formData, setFormData] = useState({
        year: '' // e.g. 2023/2024
    });

    const fetchData = async () => {
        setIsFetching(true);
        try {
            const res = await api.get('/admin/academic-years');
            setYears(res.data);
        } catch (err) {
            console.error('Failed to fetch academic years:', err);
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddYear = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await api.post('/admin/academic-years', formData);
            setYears([res.data, ...years]);
            setIsModalOpen(false);
            setFormData({ year: '' });
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal menambahkan tahun ajaran');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Hapus tahun ajaran ini? Semua data semester terkait akan ikut terhapus.')) return;
        try {
            await api.delete(`/admin/academic-years/${id}`);
            setYears(years.filter(y => y.id !== id));
        } catch (err) {
            alert('Gagal menghapus data');
        }
    };

    const handleToggleStatus = async (id: string) => {
        try {
            const res = await api.patch(`/admin/academic-years/${id}/toggle`);
            setYears(years.map(y => y.id === id ? res.data : { ...y, is_active: false }));
        } catch (err) {
            alert('Gagal mengubah status');
        }
    };

    const filteredYears = years.filter(y =>
        y.year.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 pb-12">
            {/* Top Info Banner */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-emerald-500/20 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-3xl font-black tracking-tight">Tahun Ajaran</h2>
                        <p className="text-emerald-100 font-bold mt-1 opacity-80 uppercase tracking-widest text-xs">
                            Manajemen Siklus Akademik • {years.length} Periode Terdaftar
                        </p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-3 px-6 py-3 bg-white text-emerald-700 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-black/10 hover:bg-emerald-50 transition-all active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        Tambah Tahun
                    </button>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode='popLayout'>
                    {isFetching ? (
                        Array(3).fill(0).map((_, i) => (
                            <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 animate-pulse h-48">
                                <div className="w-2/3 h-6 bg-slate-100 rounded-lg mb-4"></div>
                                <div className="w-1/2 h-4 bg-slate-50 rounded-lg"></div>
                            </div>
                        ))
                    ) : filteredYears.length > 0 ? (
                        filteredYears.map((year, idx) => (
                            <motion.div
                                key={year.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: idx * 0.05 }}
                                className={`group relative bg-white p-8 rounded-[2.5rem] border transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 ${year.is_active
                                    ? 'border-emerald-200 shadow-xl shadow-emerald-500/10 ring-1 ring-emerald-100'
                                    : 'border-slate-100 shadow-xl shadow-slate-200/40'
                                    }`}
                            >
                                <div className="flex items-start justify-between mb-6">
                                    <div className={`p-4 rounded-2xl transition-all duration-500 ${year.is_active ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-slate-50 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500'
                                        }`}>
                                        <Calendar className="w-6 h-6" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleToggleStatus(year.id)}
                                            className={`p-2.5 rounded-xl transition-all ${year.is_active
                                                ? 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'
                                                : 'bg-slate-100 text-slate-400 hover:bg-emerald-50 hover:text-emerald-500'
                                                }`}
                                            title={year.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                        >
                                            <Power className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(year.id)}
                                            className="p-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-800 tracking-tight">{year.year}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            {year.is_active ? (
                                                <span className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                                                    <CheckCircle2 className="w-3 h-3" />
                                                    Status: Aktif
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                    <XCircle className="w-3 h-3" />
                                                    Status: Arsip
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                                        <span>Dibuat</span>
                                        <span className="text-slate-600">
                                            {new Date(year.created_at).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="col-span-full py-32 text-center bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
                                <AlertCircle className="w-10 h-10" />
                            </div>
                            <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Belum ada tahun ajaran yang terdaftar.</p>
                        </div>
                    )}
                </AnimatePresence>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Tambah Tahun Ajaran"
            >
                <form onSubmit={handleAddYear} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Format Tahun Ajaran</label>
                        <div className="relative group">
                            <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-11 pr-4 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all text-sm font-bold uppercase tracking-widest"
                                placeholder="Cth: 2023/2024"
                                value={formData.year}
                                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                            />
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold italic ml-1">* Gunakan pemisah garis miring (e.g. 2023/2024)</p>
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
                            className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 active:scale-95"
                        >
                            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Plus className="w-5 h-5" />}
                            Simpan Periode
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
