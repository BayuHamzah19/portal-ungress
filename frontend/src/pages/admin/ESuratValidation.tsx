import { useState, useEffect } from 'react';
import { FileText, CheckCircle, XCircle, Eye, Loader2 } from 'lucide-react';
import api from '../../utils/api';
import { Modal } from '../../components/ui/Modal';

export const ESuratValidation = () => {
    const [requests, setRequests] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedDoc, setSelectedDoc] = useState<any>(null);
    const [isActionModalOpen, setIsActionModalOpen] = useState(false);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [comment, setComment] = useState('');

    const fetchRequests = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/academic/documents');
            setRequests(res.data);
        } catch (err) {
            console.error('Failed to fetch document requests');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleApprove = async () => {
        if (!selectedDoc) return;
        setIsActionLoading(true);
        try {
            await api.patch(`/academic/documents/${selectedDoc.id}/approve`);
            setIsActionModalOpen(false);
            fetchRequests();
            alert('Dokumen berhasil ditandatangani secara digital!');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal menyetujui dokumen.');
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!selectedDoc || !comment) return alert('Berikan alasan penolakan');
        setIsActionLoading(true);
        try {
            await api.patch(`/academic/documents/${selectedDoc.id}/reject`, { comment });
            setIsActionModalOpen(false);
            fetchRequests();
            alert('Dokumen ditolak.');
        } catch (err) {
            alert('Gagal menolak dokumen.');
        } finally {
            setIsActionLoading(false);
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'approved': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
            case 'rejected': return 'bg-rose-50 text-rose-600 border-rose-100';
            default: return 'bg-amber-50 text-amber-600 border-amber-100';
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-20">
            <div>
                <h1 className="text-4xl font-black text-slate-800 tracking-tight italic uppercase">Validasi E-Surat</h1>
                <p className="text-slate-500 font-medium">Periksa dan tandatangani pengajuan surat mahasiswa secara digital.</p>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                <div className="p-8 border-b border-slate-50">
                    <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Daftar Pengajuan Masuk</h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mahasiswa</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Jenis Surat</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tgl Masuk</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="px-8 py-20 text-center">
                                        <Loader2 className="w-10 h-10 animate-spin text-primary-500 mx-auto mb-4" />
                                        <p className="font-black text-slate-400 uppercase text-xs tracking-tighter">Memuat data pengajuan...</p>
                                    </td>
                                </tr>
                            ) : requests.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-8 py-20 text-center">
                                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <FileText className="w-10 h-10 text-slate-200" />
                                        </div>
                                        <p className="font-black text-slate-400 uppercase text-xs tracking-tighter">Tidak ada pengajuan surat yang perlu divalidasi.</p>
                                    </td>
                                </tr>
                            ) : (
                                requests.map((req) => (
                                    <tr key={req.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden">
                                                    <img src={`https://ui-avatars.com/api/?name=${req.student?.name}&background=f1f5f9&color=64748b`} alt="" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-700">{req.student?.name}</span>
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{req.student?.nim}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="font-bold text-slate-700">{req.type}</span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="text-sm font-bold text-slate-500">
                                                {new Date(req.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${getStatusStyle(req.status)}`}>
                                                {req.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex justify-end gap-2">
                                                <a
                                                    href={`http://localhost:8000/storage/${req.status === 'approved' ? req.signed_file_path : req.file_path}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition-all"
                                                    title="Lihat Dokumen"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </a>
                                                {req.status === 'pending' && (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedDoc(req);
                                                            setIsActionModalOpen(true);
                                                        }}
                                                        className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all shadow-md shadow-primary-500/20"
                                                        title="Beri Tindakan"
                                                    >
                                                        <CheckCircle className="w-5 h-5" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Action Modal */}
            <Modal isOpen={isActionModalOpen} onClose={() => setIsActionModalOpen(false)} title="Validasi Dokumen">
                <div className="p-8">
                    <div className="mb-8">
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight italic uppercase">TINDAKAN VALIDASI</h2>
                        <p className="text-slate-500 text-sm font-medium">Setujui untuk menandatangani atau tolak dengan alasan.</p>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 mb-8 space-y-4">
                        <div className="flex justify-between items-center text-sm">
                            <span className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Mahasiswa</span>
                            <span className="font-bold text-slate-700">{selectedDoc?.student?.name}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Jenis Surat</span>
                            <span className="font-bold text-slate-700">{selectedDoc?.type}</span>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-1">Catatan / Alasan (Jika ditolak)</label>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                rows={3}
                                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-bold text-slate-700 resize-none"
                                placeholder="..."
                            />
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={handleReject}
                                disabled={isActionLoading || !comment}
                                className="flex-1 py-4 bg-rose-50 text-rose-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                <XCircle className="w-5 h-5" />
                                Tolak
                            </button>
                            <button
                                onClick={handleApprove}
                                disabled={isActionLoading}
                                className="flex-[2] py-4 bg-primary-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-primary-500/30 hover:bg-primary-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isActionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                                Tanda Tangani
                            </button>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};
