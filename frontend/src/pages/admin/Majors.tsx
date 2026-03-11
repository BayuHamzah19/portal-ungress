import { useState, useEffect } from 'react';
import {
    Plus,
    Search,
    Trash2,
    Loader2,
    Type,
    Layers,
    ChevronDown,
    ChevronRight,
    Map as MapIcon
} from 'lucide-react';
import api from '../../utils/api';
import { Modal } from '../../components/ui/Modal';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

export const Majors = () => {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [majors, setMajors] = useState<any[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [expandedJurusan, setExpandedJurusan] = useState<string[]>([]);

    const [formData, setFormData] = useState({
        name: '',
        department_id: user?.role === 'PENGELOLA' ? (user.department_id || '') : ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [mRes, dRes] = await Promise.all([
                api.get('/admin/majors'),
                api.get('/admin/departments')
            ]);
            setMajors(mRes.data);
            setDepartments(dRes.data);

            // Auto expand if only one jurusan (for managers)
            if (user?.role === 'PENGELOLA' && user.department_id) {
                setExpandedJurusan([user.department_id]);
            } else {
                setExpandedJurusan(dRes.data.map((d: any) => d.id).slice(0, 3));
            }
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setIsFetching(false);
        }
    };

    const toggleJurusan = (id: string) => {
        setExpandedJurusan(prev =>
            prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
        );
    };

    const handleQuickAdd = (jurusanId: string) => {
        setFormData({
            name: '',
            department_id: jurusanId
        });
        setIsModalOpen(true);
    };

    const handleAddMajor = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await api.post('/admin/majors', formData);
            setMajors([...majors, res.data]);
            setIsModalOpen(false);
            setFormData({
                name: '',
                department_id: user?.role === 'PENGELOLA' ? (user.department_id || '') : ''
            });

            if (!expandedJurusan.includes(res.data.department_id)) {
                setExpandedJurusan([...expandedJurusan, res.data.department_id]);
            }
            alert('Program Studi berhasil ditambahkan!');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal menambahkan jurusan');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Hapus program studi ini?')) return;
        try {
            await api.delete(`/admin/majors/${id}`);
            setMajors(majors.filter(m => m.id !== id));
        } catch (err) {
            alert('Gagal menghapus');
        }
    };

    const filteredMajors = majors.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Grouping by Prodi (Department)
    const groupedData = departments
        .filter(dept => user?.role !== 'PENGELOLA' || dept.id === user.department_id)
        .map(dept => ({
            ...dept,
            majors: filteredMajors.filter(m => m.department_id === dept.id)
        }))
        .filter(d => d.majors.length > 0 || !searchTerm);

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
                        <h2 className="text-3xl font-black tracking-tight">Program Studi</h2>
                        <p className="text-indigo-100 font-bold mt-1 opacity-80 uppercase tracking-widest text-xs">
                            {user?.role === 'PENGELOLA' ? 'Unit Jurusan Anda' : 'Seluruh Fakultas'} • Total {majors.length} Prodi
                        </p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-white text-indigo-700 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-black/10 hover:bg-indigo-50 transition-all active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        Tambah Prodi
                    </button>
                </div>
            </motion.div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col">
                <div className="p-8 border-b border-slate-50 flex items-center bg-slate-50/30">
                    <div className="relative w-full md:w-96 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                        <input
                            type="text"
                            placeholder="Cari nama prodi..."
                            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/30 transition-all font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="p-8 space-y-6">
                    {isFetching ? (
                        <div className="py-24 text-center">
                            <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-indigo-200" />
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Sinkronisasi Prodi...</p>
                        </div>
                    ) : groupedData.length > 0 ? (
                        groupedData.map((jurusan) => (
                            <div key={jurusan.id} className="border border-slate-100 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300">
                                <button
                                    onClick={() => toggleJurusan(jurusan.id)}
                                    className="w-full px-8 py-5 bg-slate-50/50 flex items-center justify-between group"
                                >
                                    <div className="flex items-center gap-5">
                                        <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center group-hover:rotate-6 transition-transform">
                                            <Layers className="w-6 h-6" />
                                        </div>
                                        <div className="text-left">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-black text-slate-800 tracking-tight text-lg">{jurusan.name}</h3>
                                                <span className="text-[10px] bg-indigo-500 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-widest">Jurusan</span>
                                            </div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                                                {jurusan.faculty?.name || 'Fakultas'} • {jurusan.majors.length} Program Studi
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleQuickAdd(jurusan.id);
                                            }}
                                            className="w-10 h-10 bg-white border border-slate-200 text-indigo-600 rounded-xl flex items-center justify-center hover:bg-indigo-50 hover:border-indigo-200 transition-all shadow-sm active:scale-90"
                                            title="Tambah Prodi Baru"
                                        >
                                            <Plus className="w-5 h-5" />
                                        </button>
                                        <div className={`p-2 rounded-xl transition-colors ${expandedJurusan.includes(jurusan.id) ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                                            {expandedJurusan.includes(jurusan.id) ?
                                                <ChevronDown className="w-5 h-5" /> :
                                                <ChevronRight className="w-5 h-5" />
                                            }
                                        </div>
                                    </div>
                                </button>

                                <AnimatePresence>
                                    {expandedJurusan.includes(jurusan.id) && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="px-8 py-2 divide-y divide-slate-50">
                                                {jurusan.majors.length > 0 ? (
                                                    jurusan.majors.map((prodi: any, idx: number) => (
                                                        <div key={prodi.id} className="py-5 flex items-center justify-between group/row">
                                                            <div className="flex items-center gap-6">
                                                                <span className="text-[10px] font-black text-slate-300 w-4">{idx + 1}</span>
                                                                <div className="flex items-center gap-4">
                                                                    <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover/row:bg-indigo-50 group-hover/row:text-indigo-500 transition-all border border-slate-100 shadow-sm">
                                                                        <MapIcon className="w-5 h-5" />
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <span className="font-black text-slate-700 text-sm uppercase tracking-tight">{prodi.name}</span>
                                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Terdaftar Aktif</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <button
                                                                onClick={() => handleDelete(prodi.id)}
                                                                className="opacity-0 group-hover/row:opacity-100 p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-all shadow-sm bg-white border border-slate-100 translate-x-4 group-hover/row:translate-x-0"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="py-12 text-center">
                                                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">Belum ada program studi yang terdaftar</p>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))
                    ) : (
                        <div className="py-24 text-center">
                            <Layers className="w-16 h-16 mx-auto mb-6 opacity-10 text-slate-400" />
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Data program studi tidak ditemukan</p>
                        </div>
                    )}
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Tambah Program Studi Baru"
            >
                <form onSubmit={handleAddMajor} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nama Program Studi Resmi</label>
                        <div className="relative">
                            <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all text-sm font-bold"
                                placeholder="Cth: S1 Teknik Informatika"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Jurusan Induk</label>
                        <div className="relative group">
                            <Layers className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                            <select
                                required
                                disabled={user?.role === 'PENGELOLA'}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all text-sm font-bold appearance-none disabled:opacity-75 disabled:cursor-not-allowed"
                                value={formData.department_id}
                                onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                            >
                                <option value="">Pilih Jurusan</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <ChevronDown className="w-4 h-4 text-slate-400" />
                            </div>
                        </div>
                        {user?.role === 'PENGELOLA' && (
                            <p className="text-[10px] text-slate-400 font-extrabold ml-1 uppercase tracking-widest italic mt-2 flex items-center gap-1">
                                <span className="w-1 h-1 bg-indigo-400 rounded-full"></span>
                                Prodi akan ditambahkan di bawah unit jurusan Anda
                            </p>
                        )}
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
                            Simpan Prodi
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
