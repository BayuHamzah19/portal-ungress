import { useState, useEffect } from 'react';
import { FileText, FilePlus, Clock, CheckCircle, Download, Info, Loader2 } from 'lucide-react';
import api from '../utils/api';
import { Modal } from '../components/ui/Modal';

export const ESurat = () => {
    const [requests, setRequests] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [lecturers, setLecturers] = useState<any[]>([]);
    const [managers, setManagers] = useState<any[]>([]);

    const [form, setForm] = useState({
        type: '',
        approver_id: '',
        file: null as File | null
    });

    const fetchRequests = async () => {
        try {
            const res = await api.get('/academic/documents');
            setRequests(res.data);
        } catch (err) {
            console.error('Failed to fetch document requests');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchApprovers = async () => {
        try {
            const [lectRes, manRes] = await Promise.all([
                api.get('/academic/approvers/lecturers'),
                api.get('/academic/approvers/managers')
            ]);
            setLecturers(lectRes.data.data || lectRes.data);
            setManagers(manRes.data.data || manRes.data);
        } catch (err) {
            console.error('Failed to fetch approvers');
        }
    };

    useEffect(() => {
        fetchRequests();
        fetchApprovers();
    }, []);

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.file || !form.approver_id || !form.type) return alert('Lengkapi semua data');

        setIsSubmitting(true);
        const formData = new FormData();
        formData.append('type', form.type);
        formData.append('approver_id', form.approver_id);
        formData.append('file', form.file);

        try {
            await api.post('/academic/documents', formData);
            setIsUploadModalOpen(false);
            setForm({ type: '', approver_id: '', file: null });
            fetchRequests();
            alert('Permohonan surat berhasil dikirim!');
        } catch (err) {
            alert('Gagal mengirim permohonan.');
        } finally {
            setIsSubmitting(false);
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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tight italic uppercase">Layanan E-Surat</h1>
                    <p className="text-slate-500 font-medium">Ajukan surat menyurat secara digital dengan validasi QR Code.</p>
                </div>
                <button
                    onClick={() => setIsUploadModalOpen(true)}
                    className="flex items-center justify-center gap-3 px-8 py-4 bg-primary-600 text-white rounded-[1.5rem] font-black uppercase tracking-widest text-sm shadow-xl shadow-primary-500/20 hover:bg-primary-700 transition-all hover:-translate-y-1 active:scale-95"
                >
                    <FilePlus className="w-5 h-5" />
                    Ajukan Surat Baru
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Total Pengajuan', value: requests.length, icon: FileText, color: 'primary' },
                    { label: 'Menunggu', value: requests.filter((r: any) => r.status === 'pending').length, icon: Clock, color: 'amber' },
                    { label: 'Selesai', value: requests.filter((r: any) => r.status === 'approved').length, icon: CheckCircle, color: 'emerald' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6">
                        <div className={`w-14 h-14 rounded-2xl bg-${stat.color === 'primary' ? 'primary-50' : stat.color + '-50'} flex items-center justify-center text-${stat.color === 'primary' ? 'primary-600' : stat.color + '-600'} shadow-inner`}>
                            <stat.icon className="w-7 h-7" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                            <p className="text-2xl font-black text-slate-800">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Template Download Section */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[3rem] p-8 md:p-12 text-white relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
                <div className="relative z-10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div className="max-w-xl">
                            <h2 className="text-2xl font-black uppercase italic tracking-tight mb-2">Pusat Template Surat</h2>
                            <p className="text-slate-400 text-sm font-medium leading-relaxed">
                                Silakan unduh template surat di bawah ini, isi data Anda secara manual/digital, lalu unggah kembali melalui tombol <span className="text-white font-bold">"Ajukan Surat Baru"</span> untuk divalidasi oleh Dosen atau Rektorat.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-3 shrink-0">
                            {[
                                { name: 'Magang', file: 'magang.pdf' },
                                { name: 'Aktif Kuliah', file: 'aktif.pdf' },
                                { name: 'Cuti', file: 'cuti.pdf' },
                                { name: 'Beasiswa', file: 'beasiswa.pdf' },
                            ].map((temp) => (
                                <a
                                    key={temp.file}
                                    href={`http://localhost:8000/storage/templates/${temp.file}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-4 py-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-2xl flex items-center justify-center gap-2 transition-all group"
                                >
                                    <Download className="w-4 h-4 text-primary-400 group-hover:scale-110 transition-transform" />
                                    <span className="text-[10px] font-black uppercase tracking-widest">{temp.name}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                    <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Riwayat Pengajuan</h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Jenis Surat</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Penandatangan</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tgl Pengajuan</th>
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
                                        <p className="font-black text-slate-400 uppercase text-xs tracking-tighter">Belum ada riwayat pengajuan surat.</p>
                                    </td>
                                </tr>
                            ) : (
                                requests.map((req: any) => (
                                    <tr key={req.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                                                    <FileText className="w-5 h-5" />
                                                </div>
                                                <span className="font-bold text-slate-700">{req.type}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-slate-700">{req.approver?.name || 'Unknown'}</span>
                                            </div>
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
                                                {req.status === 'approved' ? (
                                                    <a
                                                        href={`http://localhost:8000/storage/${req.signed_file_path}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                                                        title="Download Surat"
                                                    >
                                                        <Download className="w-5 h-5" />
                                                    </a>
                                                ) : req.status === 'rejected' ? (
                                                    <button
                                                        onClick={() => alert(`Alasan Penolakan: ${req.comment}`)}
                                                        className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white transition-all shadow-sm"
                                                        title="Lihat Alasan"
                                                    >
                                                        <Info className="w-5 h-5" />
                                                    </button>
                                                ) : (
                                                    <div className="p-2 text-slate-300">
                                                        <Clock className="w-5 h-5" />
                                                    </div>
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

            <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title="Ajukan Surat">
                <div className="p-8">
                    <form onSubmit={handleUpload} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-1">Jenis Surat</label>
                            <select
                                value={form.type}
                                onChange={(e) => setForm({ ...form, type: e.target.value })}
                                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-bold text-slate-700 appearance-none"
                            >
                                <option value="">Pilih Jenis Surat</option>
                                <option value="Surat Pengantar Magang">Surat Pengantar Magang</option>
                                <option value="Surat Keterangan Aktif Kuliah">Surat Keterangan Aktif Kuliah</option>
                                <option value="Surat Permohonan Cuti">Surat Permohonan Cuti</option>
                                <option value="Surat Rekomendasi Beasiswa">Surat Rekomendasi Beasiswa</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-1">Penandatangan</label>
                            <select
                                value={form.approver_id}
                                onChange={(e) => setForm({ ...form, approver_id: e.target.value })}
                                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-bold text-slate-700 appearance-none"
                            >
                                <option value="">Pilih Penandatangan</option>
                                <optgroup label="DOSEN">
                                    {lecturers.map((l: any) => (
                                        <option key={l.user_id} value={l.user_id}>{l.name} - {l.nidn}</option>
                                    ))}
                                </optgroup>
                                <optgroup label="REKTORAT / PENGELOLA">
                                    {managers.map((m: any) => (
                                        <option key={m.user_id} value={m.user_id}>{m.name}</option>
                                    ))}
                                </optgroup>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-1">File Draft Surat (PDF)</label>
                            <input
                                type="file"
                                accept="application/pdf"
                                onChange={(e) => setForm({ ...form, file: e.target.files?.[0] || null })}
                                className="w-full"
                            />
                        </div>

                        <div className="pt-4 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setIsUploadModalOpen(false)}
                                className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-200"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex-1 py-4 bg-primary-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest disabled:opacity-50"
                            >
                                {isSubmitting ? 'Mengirim...' : 'Kirim Pengajuan'}
                            </button>
                        </div>
                    </form>
                </div>
            </Modal>
        </div>
    );
};
