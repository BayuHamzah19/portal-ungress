import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Plus,
    Search,
    Trash2,
    User,
    Lock,
    Building2,
    Loader2,
    Shield,
    ChevronDown
} from 'lucide-react';
import api from '../../utils/api';
import { Modal } from '../../components/ui/Modal';

export const Managers = () => {
    const [managers, setManagers] = useState<any[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        username: '',
        password: '',
        department_id: ''
    });

    const fetchData = async () => {
        setIsFetching(true);
        try {
            const [mgrRes, deptRes] = await Promise.all([
                api.get('/admin/managers'),
                api.get('/admin/departments')
            ]);
            setManagers(mgrRes.data);
            setDepartments(deptRes.data);
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddManager = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await api.post('/admin/managers', formData);
            setManagers([res.data, ...managers]);
            setIsModalOpen(false);
            setFormData({ name: '', username: '', password: '', department_id: '' });
            alert('Pengelola berhasil ditambahkan!');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal menambahkan pengelola');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Yakin ingin menghapus pengelola ini?')) return;
        try {
            await api.delete(`/admin/managers/${id}`);
            setManagers(managers.filter(m => m.id !== id));
        } catch (err) {
            alert('Gagal menghapus pengelola');
        }
    };

    const filteredManagers = managers.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (m.user.username && m.user.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (m.user.email && m.user.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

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
                        <div className="flex items-center gap-3 mb-2">
                            <Shield className="w-6 h-6 text-indigo-200" />
                            <h2 className="text-3xl font-black tracking-tight">Manajemen Pengelola</h2>
                        </div>
                        <p className="text-indigo-100 font-bold opacity-80 uppercase tracking-widest text-xs">
                            Administrator Unit & Prodi • {managers.length} Personel Terdaftar
                        </p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-3 px-6 py-3 bg-white text-indigo-700 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-black/10 hover:bg-indigo-50 transition-all active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        Tambah Pengelola
                    </button>
                </div>
            </motion.div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col relative min-h-[500px]">
                <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/30">
                    <div className="relative w-full md:w-96 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                        <input
                            type="text"
                            placeholder="Cari nama atau email..."
                            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/30 transition-all font-bold"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[400px]">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Pengelola</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Program Studi</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Password</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 relative">
                            {isFetching ? (
                                <tr>
                                    <td colSpan={4} className="py-32 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <Loader2 className="w-10 h-10 animate-spin text-indigo-300" />
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sinkronisasi Personel...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredManagers.length > 0 ? (
                                filteredManagers.map((mgr, idx) => (
                                    <motion.tr
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={mgr.id}
                                        className="hover:bg-slate-50/50 transition-colors group"
                                    >
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-black text-lg shadow-lg shadow-indigo-500/20 ring-4 ring-white group-hover:scale-110 transition-transform">
                                                    {mgr.name.charAt(0)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-black text-slate-800 text-sm uppercase tracking-tight">{mgr.name}</span>
                                                    <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mt-0.5">@{mgr.user.username || mgr.user.email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col">
                                                <span className="font-black text-slate-700 text-sm uppercase tracking-tight">{mgr.department.name}</span>
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mt-0.5">
                                                    {mgr.department.faculty.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2 text-rose-500 font-black text-sm">
                                                <Lock className="w-3.5 h-3.5 text-rose-300" />
                                                {mgr.user?.password_plain || '-'}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <button
                                                onClick={() => handleDelete(mgr.id)}
                                                className="p-3 text-rose-500 hover:bg-rose-500 hover:text-white rounded-2xl transition-all shadow-sm bg-white border border-slate-100 hover:scale-110 active:scale-95"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-8 py-32 text-center">
                                        <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                                            <Shield className="w-10 h-10 text-slate-200" />
                                        </div>
                                        <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Belum ada pengelola yang terdaftar.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Tambah Pengelola Prodi"
            >
                <form onSubmit={handleAddManager} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 transition-all text-sm font-bold"
                                placeholder="Nama Pengelola"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Username</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 transition-all text-sm font-bold"
                                placeholder="Username"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="password"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-primary-500/10 transition-all text-sm font-bold"
                                placeholder="Min. 6 karakter"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Program Studi</label>
                        <div className="relative">
                            <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <select
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-10 outline-none focus:ring-4 focus:ring-primary-500/10 text-sm font-bold appearance-none transition-all"
                                value={formData.department_id}
                                onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                            >
                                <option value="">Pilih Prodi yang Dikelola</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>
                                        {dept.name} ({dept.faculty.name})
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <ChevronDown className="w-4 h-4 text-slate-400" />
                            </div>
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
                            className="flex-1 py-4 bg-primary-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-primary-500/20 hover:bg-primary-700 transition-all flex items-center justify-center gap-3 active:scale-95"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                            Simpan Pengelola
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
