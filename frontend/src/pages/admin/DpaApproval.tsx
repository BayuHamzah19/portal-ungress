import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, CheckCircle2, XCircle, User, Loader2, ArrowRight, UserCheck } from 'lucide-react';
import api from '../../utils/api';

export const DpaApproval = () => {
    const [requests, setRequests] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState<string | null>(null);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/academic/dpa/requests');
            setRequests(res.data);
        } catch (err) {
            console.error('Failed to fetch DPA requests:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAction = async (id: string, status: 'APPROVED' | 'REJECTED') => {
        setIsUpdating(id);
        try {
            await api.patch(`/academic/dpa/requests/${id}`, { status });
            setRequests(prev => prev.filter(r => r.id !== id));
            alert('Status DPA berhasil diperbarui dan mahasiswa telah didistribusikan ulang.');
        } catch (err) {
            console.error('Action failed:', err);
        } finally {
            setIsUpdating(null);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                <p className="font-black text-slate-400 uppercase tracking-widest text-xs italic">Memproses Data Dosen...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 max-w-7xl mx-auto pb-20">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-blue-100 italic">
                        <ShieldCheck className="w-3 h-3" />
                        Otorisasi Jabatan
                    </div>
                    <h2 className="text-4xl font-black text-slate-900 uppercase italic tracking-tight">Persetujuan Dosen <br />Pembimbing Akademik.</h2>
                </div>
                <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200 border-dashed max-w-xs">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <UserCheck className="w-3 h-3" /> Info Sistem
                    </p>
                    <p className="text-[10px] text-slate-500 font-bold leading-relaxed italic">
                        Menyetujui dosen akan memicu autoplot mahasiswa berdasarkan urutan NIM se-Prodi secara otomatis.
                    </p>
                </div>
            </header>

            {requests.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-[3.5rem] p-24 text-center border border-slate-100 shadow-xl shadow-slate-200/50">
                    <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-slate-100">
                        <CheckCircle2 className="w-10 h-10 text-slate-200" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-300 uppercase italic">Tidak Ada Antrean Pengajuan</h3>
                    <p className="text-slate-400 font-bold text-sm mt-2 uppercase tracking-widest tracking-tighter">Semua pengajuan telah diproses.</p>
                </motion.div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <AnimatePresence mode='popLayout'>
                        {requests.map((lecturer) => (
                            <motion.div
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, x: 20 }}
                                key={lecturer.id}
                                className="bg-white rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col group relative"
                            >
                                <div className="p-8 space-y-6 flex-1">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 bg-slate-100 rounded-[1.5rem] flex items-center justify-center text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                                            <User className="w-8 h-8" />
                                        </div>
                                        <div>
                                            <h4 className="font-black text-slate-900 uppercase italic tracking-tight line-clamp-1">{lecturer.name}</h4>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">NIDN: {lecturer.nidn}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4 pt-4 border-t border-slate-50">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-bold text-slate-400 uppercase tracking-widest">Departemen</span>
                                            <span className="font-black text-slate-700 uppercase italic">{lecturer.department?.name}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-bold text-slate-400 uppercase tracking-widest">Tgl Pengajuan</span>
                                            <span className="font-black text-slate-700">{new Date(lecturer.updated_at).toLocaleDateString('id-ID')}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-3 bg-slate-50 flex gap-3">
                                    <button
                                        onClick={() => handleAction(lecturer.id, 'APPROVED')}
                                        disabled={isUpdating === lecturer.id}
                                        className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20 active:scale-95 disabled:opacity-50"
                                    >
                                        {isUpdating === lecturer.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                                        Setujui
                                    </button>
                                    <button
                                        onClick={() => handleAction(lecturer.id, 'REJECTED')}
                                        disabled={isUpdating === lecturer.id}
                                        className="flex-1 py-4 bg-white text-rose-600 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-rose-50 transition-all border border-rose-100 active:scale-95 disabled:opacity-50"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        Tolak
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            <div className="bg-slate-900 rounded-[3.5rem] p-12 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.1),transparent)]"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                    <div className="w-20 h-20 bg-blue-500/10 rounded-[2rem] flex items-center justify-center border border-blue-500/20">
                        <ShieldCheck className="w-10 h-10 text-blue-400" />
                    </div>
                    <div className="flex-1">
                        <h4 className="text-2xl font-black uppercase italic tracking-tight mb-2">Penting: Logika Distribusi</h4>
                        <p className="text-sm text-slate-400 font-bold uppercase tracking-widest leading-loose italic">
                            Setiap kali Anda menyetujui DPA baru, sistem akan melakukan penghitungan ulang dan mendistribusikan mahasiswa se-prodi kepada seluruh DPA yang aktif agar beban bimbingan tetap seimbang (Balanced Nim-Order Redistribution).
                        </p>
                    </div>
                    <ArrowRight className="w-12 h-12 text-slate-800 hidden lg:block" />
                </div>
            </div>
        </div>
    );
};
