import { useState, useEffect } from 'react';
import {
    Calendar,
    Plus,
    Search,
    Trash2,
    Loader2,
    Building2,
    Type,
    Hexagon,
    PlusCircle,
    ChevronDown,
    ChevronRight,
    Edit2
} from 'lucide-react';
import api from '../../utils/api';
import { Modal } from '../../components/ui/Modal';
import { motion, AnimatePresence } from 'framer-motion';

export const Departments = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [departments, setDepartments] = useState<any[]>([]);
    const [faculties, setFaculties] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [showNewFaculty, setShowNewFaculty] = useState(false);
    const [expandedFaculties, setExpandedFaculties] = useState<string[]>([]);
    const [editingDept, setEditingDept] = useState<any>(null);

    const [formData, setFormData] = useState({
        name: '',
        faculty_id: '',
        new_faculty_name: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [dRes, fRes] = await Promise.all([
                api.get('/admin/departments'),
                api.get('/admin/faculties')
            ]);
            setDepartments(dRes.data);
            setFaculties(fRes.data);
            // Expand all by default
            setExpandedFaculties(fRes.data.map((f: any) => f.id));
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setIsFetching(false);
        }
    };

    const toggleFaculty = (id: string) => {
        setExpandedFaculties(prev =>
            prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
        );
    };

    const handleAddDepartment = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (editingDept) {
                const res = await api.put(`/admin/departments/${editingDept.id}`, formData);
                setDepartments(departments.map(d => d.id === editingDept.id ? res.data : d));
                alert('Jurusan berhasil diperbarui!');
            } else {
                const res = await api.post('/admin/departments', formData);
                setDepartments([...departments, res.data]);

                // Auto expand the faculty of the new jurusan
                if (!expandedFaculties.includes(res.data.faculty_id)) {
                    setExpandedFaculties([...expandedFaculties, res.data.faculty_id]);
                }
                alert('Jurusan berhasil ditambahkan!');
            }

            setIsModalOpen(false);
            setFormData({ name: '', faculty_id: '', new_faculty_name: '' });
            setShowNewFaculty(false);
            setEditingDept(null);

            const fRes = await api.get('/admin/faculties');
            setFaculties(fRes.data);
        } catch (err: any) {
            alert(err.response?.data?.message || 'Gagal menyimpan data');
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = (dept: any) => {
        setEditingDept(dept);
        setFormData({
            name: dept.name,
            faculty_id: dept.faculty_id,
            new_faculty_name: ''
        });
        setShowNewFaculty(false);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Hapus jurusan ini?')) return;
        try {
            await api.delete(`/admin/departments/${id}`);
            setDepartments(departments.filter(d => d.id !== id));
        } catch (err) {
            alert('Gagal menghapus');
        }
    };

    const filteredDepartments = departments.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Grouping logic
    const groupedData = faculties.map(faculty => ({
        ...faculty,
        prodis: filteredDepartments.filter(d => d.faculty_id === faculty.id)
    })).filter(f => f.prodis.length > 0 || !searchTerm);

    return (
        <div className="space-y-8 pb-12">
            {/* Top Info Banner - Modern Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-emerald-600/20 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-3xl font-black tracking-tight">Manajemen Jurusan</h2>
                        <p className="text-emerald-500 font-bold mt-1 opacity-80 uppercase tracking-widest text-xs bg-white/20 px-3 py-1 rounded-full w-fit">Struktur Akademik • {faculties.length} Fakultas</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-white text-emerald-700 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-black/10 hover:bg-emerald-50 transition-all active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        Tambah Jurusan
                    </button>
                </div>
            </motion.div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col">
                <div className="p-8 border-b border-slate-50 flex items-center bg-slate-50/30">
                    <div className="relative w-full md:w-96 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
                        <input
                            type="text"
                            placeholder="Cari nama jurusan..."
                            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500/30 transition-all font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="p-8 space-y-6">
                    {isFetching ? (
                        <div className="py-24 text-center">
                            <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-emerald-200" />
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Sinkronisasi Struktur...</p>
                        </div>
                    ) : groupedData.length > 0 ? (
                        groupedData.map((faculty) => (
                            <div key={faculty.id} className="border border-slate-100 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl hover:border-emerald-100 transition-all duration-300">
                                <button
                                    onClick={() => toggleFaculty(faculty.id)}
                                    className="w-full px-8 py-5 bg-slate-50/50 flex items-center justify-between group"
                                >
                                    <div className="flex items-center gap-5">
                                        <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center group-hover:rotate-6 transition-transform">
                                            <Building2 className="w-6 h-6" />
                                        </div>
                                        <div className="text-left">
                                            <h3 className="font-black text-slate-800 tracking-tight text-lg">{faculty.name}</h3>
                                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-0.5">{faculty.prodis.length} Jurusan Terdaftar</p>
                                        </div>
                                    </div>
                                    <div className={`p-2 rounded-xl transition-colors ${expandedFaculties.includes(faculty.id) ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                        {expandedFaculties.includes(faculty.id) ?
                                            <ChevronDown className="w-5 h-5" /> :
                                            <ChevronRight className="w-5 h-5" />
                                        }
                                    </div>
                                </button>

                                <AnimatePresence>
                                    {expandedFaculties.includes(faculty.id) && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="px-8 py-2 divide-y divide-slate-50">
                                                {faculty.prodis.length > 0 ? (
                                                    faculty.prodis.map((dept: any, idx: number) => (
                                                        <div key={dept.id} className="py-5 flex items-center justify-between group/row">
                                                            <div className="flex items-center gap-6">
                                                                <span className="text-[10px] font-black text-slate-300 w-4">{idx + 1}</span>
                                                                <div className="flex items-center gap-4">
                                                                    <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover/row:bg-emerald-50 group-hover/row:text-emerald-500 transition-all border border-slate-100 shadow-sm">
                                                                        <Hexagon className="w-5 h-5" />
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <span className="font-black text-slate-700 text-sm uppercase tracking-tight">{dept.name}</span>
                                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">ID: #{dept.id.toString().padStart(3, '0')}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 opacity-0 group-hover/row:opacity-100 transition-all translate-x-4 group-hover/row:translate-x-0">
                                                                <button
                                                                    onClick={() => handleEdit(dept)}
                                                                    className="p-2.5 text-indigo-500 hover:bg-indigo-50 rounded-xl transition-all shadow-sm bg-white border border-slate-100"
                                                                >
                                                                    <Edit2 className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(dept.id)}
                                                                    className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-all shadow-sm bg-white border border-slate-100"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="py-12 text-center">
                                                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">Belum ada jurusan yang terdaftar</p>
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
                            <Calendar className="w-16 h-16 mx-auto mb-6 opacity-10 text-slate-400" />
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Data struktur tidak ditemukan</p>
                        </div>
                    )}
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingDept(null);
                }}
                title={editingDept ? "Edit Jurusan Academik" : "Tambah Jurusan Baru"}
            >
                <form onSubmit={handleAddDepartment} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nama Jurusan Resmi</label>
                        <div className="relative">
                            <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all text-sm font-bold"
                                placeholder="Masukkan nama jurusan"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                    </div>

                    {!showNewFaculty ? (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between px-1">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Pilih Fakultas Induk</label>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowNewFaculty(true);
                                        setFormData({ ...formData, faculty_id: '' });
                                    }}
                                    className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1 uppercase tracking-tighter"
                                >
                                    <PlusCircle className="w-3 h-3" />
                                    Buat Fakultas Baru
                                </button>
                            </div>
                            <div className="relative group">
                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
                                <select
                                    required={!showNewFaculty}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all text-sm font-bold appearance-none"
                                    value={formData.faculty_id}
                                    onChange={(e) => setFormData({ ...formData, faculty_id: e.target.value })}
                                >
                                    <option value="">Pilih Fakultas</option>
                                    {faculties.map(fac => (
                                        <option key={fac.id} value={fac.id}>{fac.name}</option>
                                    ))}
                                </select>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between px-1">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Identitas Fakultas Baru</label>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowNewFaculty(false);
                                        setFormData({ ...formData, new_faculty_name: '' });
                                    }}
                                    className="text-[10px] font-black text-slate-400 hover:text-rose-600 uppercase tracking-tighter underline underline-offset-4"
                                >
                                    Batal
                                </button>
                            </div>
                            <div className="relative">
                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    required={showNewFaculty}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all text-sm font-bold"
                                    placeholder="Masukkan nama fakultas baru"
                                    value={formData.new_faculty_name}
                                    onChange={(e) => setFormData({ ...formData, new_faculty_name: e.target.value })}
                                />
                            </div>
                        </div>
                    )}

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
                            className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 active:scale-95"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                            Simpan Struktur
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
