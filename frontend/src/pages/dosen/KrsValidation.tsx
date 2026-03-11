import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ClipboardCheck,
    Users,
    Search,
    ChevronRight,
    CheckCircle2,
    XCircle,
    BookOpen,
    Info,
    X,
    MessageSquare
} from 'lucide-react';
import api from '../../utils/api';

export const KrsValidation = () => {
    const [requests, setRequests] = useState<any[]>([]);
    const [selectedStudent, setSelectedStudent] = useState<any>(null);
    const [isFetching, setIsFetching] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [notes, setNotes] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setIsFetching(true);
        try {
            const res = await api.get('/academic/krs-requests');
            setRequests(res.data);
        } catch (err) {
            console.error('Failed to fetch KRS requests:', err);
        } finally {
            setIsFetching(false);
        }
    };

    const handleValidate = async (status: 'APPROVED' | 'REJECTED') => {
        if (!selectedStudent) return;

        setIsSubmitting(true);
        try {
            await api.patch(`/academic/students/${selectedStudent.id}/validate-krs`, {
                status,
                notes: notes.trim() || null
            });

            // Refresh list and clear selection
            await fetchRequests();
            setSelectedStudent(null);
            setNotes('');
            alert(`KRS berhasil ${status === 'APPROVED' ? 'disetujui' : 'ditolak'}.`);
        } catch (err) {
            alert('Gagal memvalidasi KRS.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredRequests = requests.filter(r =>
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.nim.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 pb-12">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 rounded-[3rem] p-12 text-white shadow-2xl shadow-indigo-600/30 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[100px] translate-x-1/2 -translate-y-1/2"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div>
                        <h2 className="text-4xl font-black tracking-tight uppercase italic leading-none">Validasi KRS</h2>
                        <p className="text-indigo-100 font-bold mt-4 uppercase tracking-[0.3em] text-[10px] opacity-80">Verifikasi Rencana Studi Mahasiswa Bimbingan</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10">
                            <ClipboardCheck className="w-8 h-8 text-white" />
                        </div>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* List Side */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Cari Mahasiswa..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-100 rounded-3xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-slate-700 shadow-sm"
                        />
                    </div>

                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                        {isFetching ? (
                            Array(3).fill(0).map((_, i) => (
                                <div key={i} className="h-24 bg-slate-100 rounded-3xl animate-pulse"></div>
                            ))
                        ) : filteredRequests.length > 0 ? (
                            filteredRequests.map((student) => (
                                <motion.button
                                    key={student.id}
                                    layout
                                    onClick={() => setSelectedStudent(student)}
                                    className={`w-full p-6 rounded-3xl border transition-all text-left flex items-center gap-4 ${selectedStudent?.id === student.id
                                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-600/20'
                                            : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-200'
                                        }`}
                                >
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg ${selectedStudent?.id === student.id ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-600'
                                        }`}>
                                        {student.name.charAt(0)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`font-black uppercase truncate ${selectedStudent?.id === student.id ? 'text-white' : 'text-slate-800'}`}>
                                            {student.name}
                                        </p>
                                        <p className={`text-[10px] font-bold uppercase tracking-widest ${selectedStudent?.id === student.id ? 'text-indigo-100' : 'text-slate-400'}`}>
                                            NIM: {student.nim}
                                        </p>
                                    </div>
                                    <ChevronRight className={`w-5 h-5 ${selectedStudent?.id === student.id ? 'text-white' : 'text-slate-300'}`} />
                                </motion.button>
                            ))
                        ) : (
                            <div className="py-20 bg-white rounded-3xl border border-dashed border-slate-200 text-center">
                                <Users className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Tidak ada antrian validasi</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Detail Side */}
                <div className="lg:col-span-2">
                    <AnimatePresence mode="wait">
                        {selectedStudent ? (
                            <motion.div
                                key={selectedStudent.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden flex flex-col min-h-[600px]"
                            >
                                {/* Header Detail */}
                                <div className="p-8 border-b border-slate-50 flex items-start justify-between">
                                    <div className="flex items-center gap-6">
                                        <div className="w-20 h-20 rounded-[1.5rem] bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-3xl border-4 border-white shadow-xl shadow-indigo-500/10">
                                            {selectedStudent.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{selectedStudent.name}</h3>
                                            <div className="flex items-center gap-4 mt-2">
                                                <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-black uppercase tracking-widest">NIM: {selectedStudent.nim}</span>
                                                <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase tracking-widest">{selectedStudent.department?.name}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setSelectedStudent(null)}
                                        className="p-2 text-slate-300 hover:text-slate-600 transition-colors"
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                {/* List Courses */}
                                <div className="flex-1 p-8 space-y-6 overflow-y-auto max-h-[400px]">
                                    <div className="flex items-center gap-2 mb-4">
                                        <BookOpen className="w-5 h-5 text-indigo-500" />
                                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Rencana Mata Kuliah Dipilih</h4>
                                    </div>

                                    <div className="space-y-3">
                                        {selectedStudent.enrollments.map((enrollment: any) => (
                                            <div key={enrollment.id} className="p-5 bg-slate-50 rounded-2xl flex items-center justify-between group hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-slate-100">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-bold text-indigo-600 shadow-sm">
                                                        {enrollment.schedule?.course?.sks}
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-slate-800 text-sm uppercase">{enrollment.schedule?.course?.name}</p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{enrollment.schedule?.course?.code} • {enrollment.schedule?.day}, {enrollment.schedule?.start_time}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{enrollment.schedule?.room}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="p-6 bg-indigo-50 rounded-3xl flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                                                <Info className="w-5 h-5" />
                                            </div>
                                            <p className="text-xs font-black text-indigo-900 uppercase tracking-widest">Total Beban SKS Dipilih</p>
                                        </div>
                                        <p className="text-3xl font-black text-indigo-600 italic">
                                            {selectedStudent.enrollments.reduce((acc: number, curr: any) => acc + (curr.schedule?.course?.sks || 0), 0)}
                                            <span className="text-sm ml-1 uppercase">SKS</span>
                                        </p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="p-8 bg-slate-50/50 border-t border-slate-50 space-y-6">
                                    <div className="flex flex-col gap-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Catatan Pembimbing (Opsional)</label>
                                        <div className="relative">
                                            <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-slate-300" />
                                            <textarea
                                                value={notes}
                                                onChange={(e) => setNotes(e.target.value)}
                                                placeholder="Berikan alasan jika menolak atau instruksi jika menyetujui..."
                                                className="w-full bg-white border border-slate-100 rounded-2xl py-4 pl-12 pr-4 min-h-[100px] outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all font-medium text-sm shadow-sm"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            onClick={() => handleValidate('REJECTED')}
                                            disabled={isSubmitting}
                                            className="px-8 py-4 bg-white text-rose-500 border border-slate-100 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-50 hover:border-rose-100 transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95 disabled:opacity-50"
                                        >
                                            <XCircle className="w-5 h-5" />
                                            Tolak Plan
                                        </button>
                                        <button
                                            onClick={() => handleValidate('APPROVED')}
                                            disabled={isSubmitting}
                                            className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/30 active:scale-95 disabled:opacity-50"
                                        >
                                            <CheckCircle2 className="w-5 h-5" />
                                            Setujui KRS
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm flex flex-col items-center justify-center p-20 text-center min-h-[600px] border-dashed">
                                <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center mb-8">
                                    <ClipboardCheck className="w-16 h-16 text-slate-200" />
                                </div>
                                <h3 className="text-2xl font-black text-slate-800 uppercase italic">Pilih Mahasiswa</h3>
                                <p className="text-slate-400 font-medium max-w-xs mt-4">Silahkan pilih mahasiswa dari daftar di samping untuk melakukan validasi rencana studi.</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};
