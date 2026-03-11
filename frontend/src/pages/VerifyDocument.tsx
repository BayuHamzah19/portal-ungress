import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { XCircle, ShieldCheck, Download, Loader2, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

export const VerifyDocument = () => {
    const { token } = useParams();
    const [result, setResult] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const verify = async () => {
            try {
                const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
                const res = await axios.get(`${baseUrl}/verify-document/${token}`);
                setResult(res.data.document);
            } catch (err: any) {
                setError(err.response?.data?.message || 'Dokumen tidak valid.');
            } finally {
                setIsLoading(false);
            }
        };
        verify();
    }, [token]);

    if (isLoading) return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
            <Loader2 className="w-12 h-12 animate-spin text-primary-500 mb-4" />
            <p className="font-black text-slate-400 uppercase tracking-tighter">Memverifikasi Dokumen...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 py-20 px-6">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg transform rotate-3 overflow-hidden border border-slate-100 p-1">
                            <img src="/logo-campus.png" alt="Logo" className="w-full h-full object-contain" />
                        </div>
                        <div className="text-left">
                            <h1 className="text-sm font-black text-slate-900 tracking-tighter leading-none italic uppercase">GRESIK</h1>
                            <p className="text-base font-black text-primary-600 tracking-tighter italic uppercase leading-none">UNIVERSITY</p>
                        </div>
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase italic underline decoration-primary-500 decoration-4 underline-offset-8">VERIFIKASI DOKUMEN DIGITAL</h2>
                </div>

                {error ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white p-12 rounded-[3.5rem] border-4 border-rose-100 shadow-2xl text-center space-y-6"
                    >
                        <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mx-auto text-rose-500 mb-4">
                            <XCircle className="w-12 h-12" />
                        </div>
                        <h3 className="text-4xl font-black text-rose-600 italic tracking-tight">DOKUMEN TIDAK VALID!</h3>
                        <p className="text-slate-500 font-bold leading-relaxed">
                            Maaf, kode verifikasi tidak ditemukan dalam database kami atau dokumen telah dibatalkan. Pastikan Anda men-scan QR Code asli dari sistem UNGRES.
                        </p>
                        <Link to="/" className="inline-flex items-center gap-2 px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all">
                            <ArrowLeft className="w-4 h-4" />
                            Kembali ke Sistem
                        </Link>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-[3.5rem] border border-slate-100 shadow-2xl overflow-hidden"
                    >
                        <div className="bg-emerald-500 p-10 text-white text-center">
                            <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white/30">
                                <ShieldCheck className="w-10 h-10" />
                            </div>
                            <h3 className="text-3xl font-black tracking-tight uppercase italic">DOKUMEN TERVERIFIKASI</h3>
                            <p className="text-emerald-100 font-bold uppercase tracking-widest text-xs mt-2">Dokumen ini Sah & Asli dari Sistem UNGRES</p>
                        </div>

                        <div className="p-12 space-y-8">
                            <div className="grid grid-cols-1 gap-8">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Jenis Dokumen</p>
                                    <p className="text-xl font-black text-slate-800 italic uppercase">{result.type}</p>
                                </div>

                                <div className="h-px bg-slate-100 w-full" />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Nama Mahasiswa</p>
                                            <p className="font-bold text-slate-700">{result.student_name}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">NIM</p>
                                            <p className="font-bold text-slate-700">{result.nim}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Ditandatangani Oleh</p>
                                            <p className="font-bold text-slate-700">{result.approver_name}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Tanggal Pengesahan</p>
                                            <p className="font-bold text-slate-700">{result.signed_at}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-8">
                                <a
                                    href={result.file_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full flex items-center justify-center gap-4 py-6 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-widest text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                                >
                                    <Download className="w-5 h-5" />
                                    Download Salinan Digital
                                </a>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>

            <p className="text-center text-slate-400 text-[10px] font-black uppercase tracking-widest mt-20">
                &copy; 2026 GU CYBER CAMPUS - SISTEM VALIDASI DOKUMEN DIGITAL (V1.0)
            </p>
        </div>
    );
};
