import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, UserCheck, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../../utils/api';

export const DpaRequest = () => {
    const [status, setStatus] = useState<'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED'>('NONE');
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        try {
            const res = await api.get('/auth/profile');
            setStatus(res.data.lecturer?.dpa_status || 'NONE');
        } catch (err) {
            console.error('Failed to fetch DPA status:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleApply = async () => {
        setIsSubmitting(true);
        try {
            await api.post('/academic/dpa/apply');
            setStatus('PENDING');
        } catch (err) {
            console.error('Failed to apply for DPA:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                <p className="font-black text-slate-400 uppercase tracking-widest text-xs italic">Memuat Status DPA...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-12 pb-20">
            <header className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-primary-100">
                    <ShieldCheck className="w-3 h-3" />
                    Manajemen DPA
                </div>
                <h2 className="text-4xl font-black text-slate-900 uppercase italic tracking-tight">Pengajuan Dosen <br />Pembimbing Akademik (DPA).</h2>
                <p className="text-slate-500 font-bold max-w-2xl leading-relaxed italic">
                    DPA bertanggung jawab membimbing mahasiswa dalam perencanaan studi, validasi KRS, dan pemantauan capaian hasil belajar mahasiswa.
                </p>
            </header>

            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden min-h-[400px] flex flex-col items-center justify-center p-12 text-center ring-1 ring-slate-100">
                {status === 'NONE' && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                        <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto text-slate-200 border-2 border-dashed border-slate-200">
                            <UserCheck className="w-12 h-12" />
                        </div>
                        <div className="space-y-3">
                            <h3 className="text-2xl font-black text-slate-900 uppercase italic">Anda Belum Menjadi DPA</h3>
                            <p className="text-slate-400 font-bold max-w-sm mx-auto leading-relaxed">
                                Silahkan ajukan diri Anda untuk menjadi Dosen Pembimbing Akademik di Program Studi Anda.
                            </p>
                        </div>
                        <button
                            onClick={handleApply}
                            disabled={isSubmitting}
                            className="px-12 py-5 bg-slate-900 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-900/40 hover:bg-primary-600 transition-all flex items-center gap-4 mx-auto font-bold"
                        >
                            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                            Ajukan Dosen Wali Sekarang
                        </button>
                    </motion.div>
                )}

                {status === 'PENDING' && (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
                        <div className="w-24 h-24 bg-amber-50 rounded-[2.5rem] flex items-center justify-center mx-auto text-amber-500 shadow-xl shadow-amber-500/10">
                            <AlertCircle className="w-12 h-12 animate-pulse" />
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-2xl font-black text-slate-900 uppercase italic">Menunggu Persetujuan</h3>
                            <p className="text-slate-400 font-bold max-w-sm mx-auto leading-relaxed">
                                Permohonan Anda sedang dalam tahap verifikasi oleh Pengelola Program Studi. Mohon tunggu informasi selanjutnya.
                            </p>
                        </div>
                        <div className="px-6 py-3 bg-amber-50 text-amber-600 rounded-full text-[10px] font-black uppercase tracking-[0.3em] inline-block border border-amber-200">
                            Status: Sedang Diproses
                        </div>
                    </motion.div>
                )}

                {status === 'APPROVED' && (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-10">
                        <div className="w-24 h-24 bg-emerald-500 rounded-[2.5rem] flex items-center justify-center mx-auto text-white shadow-2xl shadow-emerald-500/30">
                            <CheckCircle2 className="w-12 h-12" />
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-3xl font-black text-slate-900 uppercase italic">Status DPA Aktif 🌏</h3>
                            <p className="text-slate-500 font-bold max-w-sm mx-auto leading-relaxed italic">
                                Selamat! Anda telah resmi menjadi Dosen Pembimbing Akademik. Mahasiswa perwalian akan otomatis didelegasikan kepada Anda.
                            </p>
                        </div>
                        <button
                            onClick={() => window.location.href = '/dosen/mentorship'}
                            className="px-12 py-5 bg-emerald-600 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-emerald-600/40 hover:bg-emerald-700 transition-all font-bold"
                        >
                            Lihat Daftar Mahasiswa
                        </button>
                    </motion.div>
                )}

                {status === 'REJECTED' && (
                    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
                        <div className="w-24 h-24 bg-rose-50 rounded-[2.5rem] flex items-center justify-center mx-auto text-rose-500">
                            <AlertCircle className="w-12 h-12" />
                        </div>
                        <div className="space-y-3">
                            <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">Pengajuan Ditolak</h3>
                            <p className="text-slate-400 font-bold max-w-sm mx-auto leading-relaxed">
                                Maaf, pengajuan Anda saat ini belum dapat disetujui oleh pengelola. Silahkan hubungi administrasi prodi untuk info lebih lanjut.
                            </p>
                        </div>
                        <button
                            onClick={handleApply}
                            className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary-600 transition-all font-bold"
                        >
                            Ajukan Kembali
                        </button>
                    </motion.div>
                )}
            </div>

            <section className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-80 h-80 bg-primary-600/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div>
                        <h4 className="text-2xl font-black uppercase italic tracking-tight mb-4">Mekanisme Autoplot Mahasiswa</h4>
                        <p className="text-sm text-slate-400 font-bold uppercase tracking-widest leading-loose italic">
                            Sistem akan secara otomatis membagi mahasiswa baru (atau mahasiswa tanpa wali) kepada dosen-dosen yang telah disetujui sebagai DPA berdasarkan urutan NIM terkecil ke terbesar secara merata.
                        </p>
                    </div>
                    <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/10 space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 font-black italic">1</div>
                            <p className="text-xs font-bold uppercase tracking-widest">Dosen mengajukan permohonan</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 font-black italic">2</div>
                            <p className="text-xs font-bold uppercase tracking-widest">Pengelola menyetujui dosen tersebut</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 font-black italic">3</div>
                            <p className="text-xs font-bold uppercase tracking-widest">Auto-distribusi NIM mahasiswa dijalankan</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
