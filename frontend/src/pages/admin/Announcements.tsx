import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Bell,
    Plus,
    AlertCircle,
    Calendar,
    Trash2,
    Loader2,
    Send,
    Type,
    AlignLeft,
    Users,
    ChevronDown
} from 'lucide-react';
import api from '../../utils/api';
import { Modal } from '../../components/ui/Modal';

export const Announcements = () => {
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);

    const [formData, setFormData] = useState({
        title: '',
        content: '',
        target: 'SEMUA'
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.get('/admin/announcements');
            setAnnouncements(res.data);
        } catch (err) {
            console.error('Failed to fetch announcements:', err);
        } finally {
            setIsFetching(false);
        }
    };

    const handleAddAnnouncement = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await api.post('/admin/announcements', formData);
            setAnnouncements([res.data, ...announcements]);
            setIsModalOpen(false);
            setFormData({ title: '', content: '', target: 'SEMUA' });
        } catch (err: any) {
            alert('Gagal mempublikasikan pengumuman');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Yakin ingin menghapus pengumuman ini?')) return;
        try {
            await api.delete(`/admin/announcements/${id}`);
            setAnnouncements(announcements.filter(a => a.id !== id));
        } catch (err) {
            alert('Gagal menghapus pengumuman');
        }
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Top Info Banner - Modern Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-r from-rose-500 to-pink-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-rose-600/20 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-3xl font-black tracking-tight">Manajemen Berita</h2>
                        <p className="text-rose-100 font-bold mt-1 opacity-80 uppercase tracking-widest text-xs">Pusat Informasi Kampus • {announcements.length} Publikasi Aktif</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-3 px-6 py-3 bg-white text-rose-700 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-black/10 hover:bg-rose-50 transition-all active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        Buat Pengumuman
                    </button>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 gap-6">
                {isFetching ? (
                    <div className="py-32 text-center bg-white rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <Loader2 className="w-12 h-12 mx-auto animate-spin text-rose-200" />
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Sinkronisasi Data...</p>
                    </div>
                ) : announcements.length > 0 ? (
                    announcements.map((ann, idx) => (
                        <motion.div
                            key={ann.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 flex items-start gap-6 group hover:border-rose-200 transition-all duration-500"
                        >
                            <div className="p-4 bg-rose-50 text-rose-500 rounded-[1.5rem] group-hover:bg-rose-500 group-hover:text-white transition-all duration-500 shadow-lg shadow-rose-200/50 group-hover:shadow-rose-500/30 group-hover:rotate-6">
                                <Bell className="w-7 h-7" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${ann.target === 'DOSEN' ? 'bg-indigo-50 text-indigo-600' :
                                        ann.target === 'MAHASISWA' ? 'bg-emerald-50 text-emerald-600' :
                                            'bg-rose-50 text-rose-600'
                                        }`}>
                                        Target: {ann.target || 'SEMUA'}
                                    </span>
                                    <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                        <Calendar className="w-3.5 h-3.5" />
                                        {new Date(ann.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                    </div>
                                </div>
                                <h3 className="font-black text-slate-800 text-xl tracking-tight mb-2 group-hover:text-rose-600 transition-colors uppercase">{ann.title}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed whitespace-pre-wrap font-medium">{ann.content}</p>
                            </div>
                            <button
                                onClick={() => handleDelete(ann.id)}
                                className="opacity-0 group-hover:opacity-100 p-3 text-rose-500 hover:bg-rose-50 rounded-2xl transition-all shadow-sm bg-white border border-slate-100 hover:scale-110 active:scale-95"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </motion.div>
                    ))
                ) : (
                    <div className="py-32 text-center bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
                            <AlertCircle className="w-10 h-10" />
                        </div>
                        <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Belum ada pengumuman yang aktif.</p>
                    </div>
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Buat Publikasi Baru"
            >
                <form onSubmit={handleAddAnnouncement} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Judul Informasi</label>
                        <div className="relative group">
                            <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-rose-500 transition-colors" />
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-11 pr-4 outline-none focus:ring-4 focus:ring-rose-500/10 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight"
                                placeholder="Masukkan judul pengumuman resmi"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Distribusi Audiens</label>
                        <div className="relative group">
                            <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-rose-500 transition-colors" />
                            <select
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-11 pr-10 outline-none focus:ring-4 focus:ring-rose-500/10 focus:bg-white transition-all text-sm font-bold appearance-none"
                                value={formData.target}
                                onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                            >
                                <option value="SEMUA">🌐 Semua Civitas Akademika</option>
                                <option value="MAHASISWA">🎓 Khusus Mahasiswa</option>
                                <option value="DOSEN">👨‍🏫 Khusus Dosen & Tenaga Ahli</option>
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <ChevronDown className="w-4 h-4 text-slate-400" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Konten Informasi</label>
                        <div className="relative group">
                            <AlignLeft className="absolute left-4 top-4 w-4 h-4 text-slate-400 group-focus-within:text-rose-500 transition-colors" />
                            <textarea
                                required
                                rows={6}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-11 pr-4 outline-none focus:ring-4 focus:ring-rose-500/10 focus:bg-white transition-all text-sm font-bold leading-relaxed"
                                placeholder="Tuliskan detail informasi yang ingin disampaikan secara lengkap..."
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="pt-6 flex gap-4">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-colors"
                        >
                            Batalkan
                        </button>
                        <button
                            disabled={isLoading}
                            className="flex-1 py-4 bg-rose-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-rose-500/20 hover:bg-rose-700 transition-all flex items-center justify-center gap-3 active:scale-95"
                        >
                            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-5 h-5" />}
                            Publikasikan
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
