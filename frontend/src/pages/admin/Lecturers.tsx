import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
    UserCircle,
    Plus,
    Search,
    Download,
    Trash2,
    Mail,
    User,
    Lock,
    Shield,
    Loader2,
    ChevronLeft,
    ChevronRight,
    Phone,
    Building2,
    Hexagon
} from 'lucide-react';
import api from '../../utils/api';
import { Modal } from '../../components/ui/Modal';

export const Lecturers = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [paginationData, setPaginationData] = useState<any>(null);
    const [lecturers, setLecturers] = useState<any[]>([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);

    const [formData, setFormData] = useState({
        name: '',
        nidn: '',
        email: '',
        phone: '',
        faculty_id: '',
        department_id: '',
        major_id: '',
        password: 'password123'
    });

    const [faculties, setFaculties] = useState<any[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [majors, setMajors] = useState<any[]>([]);

    useEffect(() => {
        api.get('/admin/faculties').then(res => setFaculties(res.data));
        api.get('/admin/departments').then(res => setDepartments(res.data));
        api.get('/admin/majors').then(res => setMajors(res.data));
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchData = useCallback(async () => {
        setIsFetching(true);
        try {
            const res = await api.get('/admin/lecturers', {
                params: {
                    search: debouncedSearch,
                    page: currentPage
                }
            });
            setLecturers(res.data.data);
            setPaginationData(res.data);
        } catch (err) {
            console.error('Failed to fetch lecturers:', err);
        } finally {
            setIsFetching(false);
        }
    }, [debouncedSearch, currentPage]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleAddLecturer = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await api.post('/admin/lecturers', formData);
            setLecturers([res.data, ...lecturers]);
            setIsModalOpen(false);
            setFormData({
                name: '',
                nidn: '',
                email: '',
                phone: '',
                faculty_id: '',
                department_id: '',
                major_id: '',
                password: 'password123'
            });
            fetchData(); // Refresh list to maintain order/pagination
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal menambahkan dosen');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Yakin ingin menghapus dosen ini?')) return;
        try {
            await api.delete(`/admin/lecturers/${id}`);
            setLecturers(lecturers.filter(l => l.id !== id));
            if (lecturers.length === 1 && currentPage > 1) setCurrentPage(prev => prev - 1);
        } catch (err) {
            alert('Gagal menghapus dosen');
        }
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Top Info Banner - Modern Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-r from-indigo-600 to-violet-700 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-600/20 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-3xl font-black tracking-tight">Manajemen Tenaga Pengajar</h2>
                        <p className="text-indigo-100 font-bold mt-1 opacity-80 uppercase tracking-widest text-xs">Informasi Dosen • Total {paginationData?.total || 0} Terdaftar</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-white/20 transition-all active:scale-95">
                            <Download className="w-4 h-4" />
                            Export Data
                        </button>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center gap-2 px-6 py-3 bg-white text-indigo-700 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-black/10 hover:bg-indigo-50 transition-all active:scale-95"
                        >
                            <Plus className="w-4 h-4" />
                            Tambah Dosen
                        </button>
                    </div>
                </div>
            </motion.div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden min-h-[500px] flex flex-col relative">
                <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/30">
                    <div className="relative w-full md:w-96 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                        <input
                            type="text"
                            placeholder="Cari NIDN atau nama dosen..."
                            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/30 transition-all font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto flex-1 relative">
                    {isFetching && (
                        <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
                            <div className="flex flex-col items-center gap-3">
                                <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
                                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Memuat Data...</p>
                            </div>
                        </div>
                    )}
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">NIDN / Kode</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Dosen Pengajar</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Kontak & WA</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Akses Sistem</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {lecturers.length > 0 ? (
                                lecturers.map((lecturer) => (
                                    <tr key={lecturer.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col">
                                                <span className="font-black text-slate-700 text-sm tracking-tight">{lecturer.nidn}</span>
                                                <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mt-0.5">Dosen Tetap</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center font-black text-lg shadow-lg shadow-indigo-500/20 ring-4 ring-white group-hover:scale-105 transition-transform">
                                                    {lecturer.name.charAt(0)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-black text-slate-800 text-sm uppercase tracking-tight">{lecturer.name}</span>
                                                    <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-tighter">
                                                        {lecturer.major?.name || lecturer.department?.name || lecturer.faculty?.name || 'BELUM DIATUR'}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            <div className="flex flex-col gap-1 items-center">
                                                <div className="flex items-center gap-2 text-slate-500 font-bold text-xs italic">
                                                    <Mail className="w-3.5 h-3.5 text-slate-300" />
                                                    {lecturer.user?.email}
                                                </div>
                                                {lecturer.phone && (
                                                    <a href={`https://wa.me/${lecturer.phone.replace(/[^0-9]/g, '')}`} target="_blank" className="flex items-center gap-2 text-emerald-600 font-black text-[10px] hover:underline uppercase">
                                                        <Phone className="w-3.5 h-3.5" />
                                                        {lecturer.phone}
                                                    </a>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            <div className="flex items-center justify-center gap-2 text-rose-500 font-black text-xs">
                                                <Lock className="w-3.5 h-3.5 text-rose-300" />
                                                {lecturer.user?.password_plain || '-'}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                                                    <Shield className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(lecturer.id)}
                                                    className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-all active:scale-90"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                !isFetching && (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-24 text-center">
                                            <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6">
                                                <UserCircle className="w-12 h-12 text-slate-200" />
                                            </div>
                                            <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Data dosen tidak ditemukan dalam sistem.</p>
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                </div>

                {paginationData && paginationData.last_page > 1 && (
                    <div className="p-8 border-t border-slate-50 bg-slate-50/30 flex items-center justify-between">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                            HLM <span className="text-slate-800">{paginationData.current_page}</span> / {paginationData.last_page}
                        </p>
                        <div className="flex items-center gap-3">
                            <button
                                disabled={currentPage === 1 || isFetching}
                                onClick={() => setCurrentPage(prev => prev - 1)}
                                className="p-2.5 bg-white border border-slate-200 rounded-xl disabled:opacity-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-600 hover:text-indigo-600 transition-all shadow-sm active:scale-95"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button
                                disabled={currentPage === paginationData.last_page || isFetching}
                                onClick={() => setCurrentPage(prev => prev + 1)}
                                className="p-2.5 bg-white border border-slate-200 rounded-xl disabled:opacity-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-600 hover:text-indigo-600 transition-all shadow-sm active:scale-95"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Tambah Dosen Baru"
            >
                <form onSubmit={handleAddLecturer} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap & Gelar</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all text-sm font-bold"
                                placeholder="Contoh: Dr. Ahmad Fauzi, M.T."
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">NIDN</label>
                            <div className="relative">
                                <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all text-sm font-bold"
                                    placeholder="Masukkan NIDN"
                                    value={formData.nidn}
                                    onChange={(e) => setFormData({ ...formData, nidn: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">No. HP (WhatsApp)</label>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all text-sm font-bold"
                                    placeholder="Contoh: 0812345..."
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email Resmi</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="email"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all text-sm font-bold"
                                placeholder="dosen@ungres.ac.id"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Fakultas</label>
                        <div className="relative">
                            <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all text-sm font-bold appearance-none"
                                value={formData.faculty_id}
                                onChange={(e) => setFormData({ ...formData, faculty_id: e.target.value, department_id: '' })}
                            >
                                <option value="">Pilih Fakultas</option>
                                {faculties.map(f => (
                                    <option key={f.id} value={f.id}>{f.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Jurusan (Homebase)</label>
                        <div className="relative">
                            <Hexagon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select
                                required
                                disabled={!formData.faculty_id}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all text-sm font-bold appearance-none disabled:opacity-50"
                                value={formData.department_id}
                                onChange={(e) => setFormData({ ...formData, department_id: e.target.value, major_id: '' })}
                            >
                                <option value="">Pilih Jurusan</option>
                                {departments
                                    .filter(d => d.faculty_id === formData.faculty_id)
                                    .map(d => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Program Studi (Prodi)</label>
                        <div className="relative">
                            <Hexagon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select
                                required
                                disabled={!formData.department_id}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all text-sm font-bold appearance-none disabled:opacity-50"
                                value={formData.major_id}
                                onChange={(e) => setFormData({ ...formData, major_id: e.target.value })}
                            >
                                <option value="">Pilih Prodi</option>
                                {majors
                                    .filter(m => m.department_id === formData.department_id)
                                    .map(m => (
                                        <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">KATA SANDI AKTIVASI</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all text-sm font-bold"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="pt-6 flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            disabled={isLoading}
                            className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 active:scale-95"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                            Simpan Data
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
