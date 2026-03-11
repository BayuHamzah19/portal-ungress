import { useState, useEffect, useCallback } from 'react';
import {
    Search,
    Loader2,
    GraduationCap,
    FileBadge,
    CheckCircle2,
    XCircle,
    Map as MapIcon,
    UserCircle,
    Info,
} from 'lucide-react';
import api from '../../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

export const GraduationValidation = () => {
    const [requests, setRequests] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchRequests = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/admin/graduation-requests', {
                params: { search: debouncedSearch }
            });
            setRequests(res.data);
        } catch (err) {
            console.error('Failed to fetch requests:', err);
        } finally {
            setIsLoading(false);
        }
    }, [debouncedSearch]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleAction = async (studentId: string, status: string) => {
        const actionText = status === 'LULUS' ? 'Setujui kelulusan' : 'Batalkan pengajuan';
        if (!confirm(`${actionText} mahasiswa ini?`)) return;

        try {
            await api.patch(`/admin/students/${studentId}/status`, { status });
            alert('Proses berhasil.');
            fetchRequests();
        } catch (err) {
            alert('Gagal memproses permintaan.');
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                            <FileBadge className="w-5 h-5" />
                        </div>
                        <h2 className="text-sm font-black text-emerald-600 uppercase tracking-widest">Bagian Akademik</h2>
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">
                        Validasi <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600">Kelulusan</span>
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Verifikasi dan setujui permohonan kelulusan mahasiswa dari Dosen Wali.</p>
                </motion.div>

                <div className="relative sm:w-80 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Cari Mahasiswa..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-bold text-slate-700 shadow-sm"
                    />
                </div>
            </div>

            <AnimatePresence mode="wait">
                {isLoading ? (
                    <div className="py-20 flex flex-col items-center justify-center">
                        <Loader2 className="w-12 h-12 animate-spin text-emerald-500 mb-4" />
                        <p className="text-slate-400 font-bold tracking-tight">Menunggu data permohonan...</p>
                    </div>
                ) : requests.length > 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 gap-4"
                    >
                        {requests.map((req) => (
                            <motion.div
                                key={req.id}
                                className="modern-card p-6 border-l-8 border-l-emerald-500 hover:shadow-2xl hover:shadow-emerald-500/5 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
                            >
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 relative shrink-0">
                                        <GraduationCap className="w-8 h-8" />
                                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-500 text-white rounded-full flex items-center justify-center animate-bounce">
                                            <Info className="w-3 h-3" />
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 mb-1">{req.name}</h3>
                                        <div className="flex flex-wrap items-center gap-y-1 gap-x-4">
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider">
                                                <span className="p-1 bg-indigo-50 rounded italic">NIM: {req.nim}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-slate-400 text-[11px] font-black uppercase tracking-tighter">
                                                <UserCircle className="w-3.5 h-3.5" />
                                                Dosen Wali: <span className="text-slate-700">{req.mentor?.name || '-'}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-slate-400 text-[11px] font-black uppercase tracking-tighter">
                                                <MapIcon className="w-3.5 h-3.5" />
                                                Prodi: <span className="text-slate-700">{req.department?.name || '-'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => handleAction(req.id, 'AKTIF')}
                                        className="flex-1 md:flex-none p-3.5 md:px-6 md:py-3 bg-white border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 rounded-2xl font-black text-xs uppercase tracking-tight transition-all flex items-center justify-center gap-2"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        Tolak
                                    </button>
                                    <button
                                        onClick={() => handleAction(req.id, 'LULUS')}
                                        className="flex-1 md:flex-none p-3.5 md:px-8 md:py-3 bg-emerald-600 text-white hover:bg-emerald-700 rounded-2xl font-black text-xs uppercase tracking-tight transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 group active:scale-95"
                                    >
                                        Setujui Lulus
                                        <CheckCircle2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="py-32 text-center modern-card border-dashed"
                    >
                        <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-slate-100">
                            <FileBadge className="w-10 h-10 text-slate-200" />
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 mb-2">Semua Bersih!</h3>
                        <p className="text-slate-400 font-medium max-w-sm mx-auto">Tidak ada permohonan kelulusan yang menunggu verifikasi saat ini.</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
