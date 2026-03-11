import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
    BookOpen,
    Plus,
    Search,
    Trash2,
    Loader2,
    Code,
    Layers,
    Type,
    ChevronLeft,
    ChevronRight,
    Map as MapIcon,
    ChevronDown
} from 'lucide-react';
import api from '../../utils/api';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';

export const Courses = () => {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [paginationData, setPaginationData] = useState<any>(null);
    const [courses, setCourses] = useState<any[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [allMajors, setAllMajors] = useState<any[]>([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);

    const [formData, setFormData] = useState({
        code: '',
        name: '',
        sks: 3,
        department_id: '',
        major_id: ''
    });

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchData = useCallback(async () => {
        setIsFetching(true);
        try {
            const [cRes, dRes, mRes] = await Promise.all([
                api.get('/admin/courses', {
                    params: {
                        search: debouncedSearch,
                        page: currentPage,
                    }
                }),
                api.get('/admin/departments'),
                api.get('/admin/majors')
            ]);
            setCourses(cRes.data.data);
            setPaginationData(cRes.data);
            setDepartments(dRes.data || []);
            setAllMajors(mRes.data || []);
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setIsFetching(false);
        }
    }, [debouncedSearch, currentPage]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        if (isModalOpen && user?.role === 'PENGELOLA' && user.department_id) {
            setFormData(prev => ({ ...prev, department_id: user.department_id || '' }));
        }
    }, [isModalOpen, user]);

    const handleAddCourse = async (e: React.FormEvent) => {
        e.preventDefault();

        // Final safety check for department_id
        const finalData = { ...formData };
        if (!finalData.department_id && user?.role === 'PENGELOLA') {
            finalData.department_id = user.department_id || '';
        }

        if (!finalData.department_id) {
            alert('Silahkan pilih Program Studi terlebih dahulu');
            return;
        }

        setIsLoading(true);
        try {
            await api.post('/admin/courses', finalData);
            alert('Mata kuliah berhasil disimpan!');
            setIsModalOpen(false);
            setFormData({
                code: '',
                name: '',
                sks: 3,
                department_id: user?.role === 'PENGELOLA' ? (user.department_id || '') : '',
                major_id: ''
            });
            fetchData();
        } catch (err: any) {
            console.error('Save error:', err.response?.data);
            const msg = err.response?.data?.message || 'Gagal menambahkan mata kuliah';
            const errors = err.response?.data?.errors;
            if (errors) {
                const detailedMsg = Object.values(errors).flat().join('\n');
                alert(`${msg}:\n${detailedMsg}`);
            } else {
                alert(msg);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Hapus mata kuliah ini?')) return;
        try {
            await api.delete(`/admin/courses/${id}`);
            setCourses(courses.filter(c => c.id !== id));
            if (courses.length === 1 && currentPage > 1) setCurrentPage(prev => prev - 1);
        } catch (err) {
            alert('Gagal menghapus');
        }
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Top Info Banner - Modern Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-amber-600/20 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-3xl font-black tracking-tight">Katalog Mata Kuliah</h2>
                        <p className="text-amber-100 font-bold mt-1 opacity-80 uppercase tracking-widest text-xs">Kurikulum Akademik • Total {paginationData?.total || 0} Mata Kuliah</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-white text-amber-700 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-black/10 hover:bg-amber-50 transition-all active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        Tambah Mata Kuliah
                    </button>
                </div>
            </motion.div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col relative min-h-[500px]">
                <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/30">
                    <div className="relative w-full md:w-96 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-amber-600 transition-colors" />
                        <input
                            type="text"
                            placeholder="Cari kode atau nama mata kuliah..."
                            className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-sm outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500/30 transition-all font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto flex-1 relative">
                    {isFetching && (
                        <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
                            <div className="flex flex-col items-center gap-3">
                                <Loader2 className="w-10 h-10 animate-spin text-amber-500" />
                                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Memuat Kurikulum...</p>
                            </div>
                        </div>
                    )}
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Kode Modul</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mata Kuliah</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit Akademik</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Bobot</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {courses.length > 0 ? (
                                courses.map((course) => (
                                    <tr key={course.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-5 font-black text-slate-700 text-sm uppercase tracking-tight">{course.code}</td>
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col">
                                                <span className="font-black text-slate-800 text-sm uppercase tracking-tight">{course.name}</span>
                                                <span className="text-[10px] font-bold text-amber-600 uppercase tracking-tighter mt-0.5">Wajib Universitas</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-slate-500 tracking-tight">{course.department?.name || '-'}</span>
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{course.major?.name || 'Umum'}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="px-4 py-1.5 bg-amber-100/50 text-amber-700 rounded-xl text-[10px] font-black uppercase tracking-widest border border-amber-200/50">
                                                {course.sks} SKS
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            {(user?.role === 'ADMIN' || (user?.role === 'PENGELOLA' && course.department_id === user.department_id)) ? (
                                                <button
                                                    onClick={() => handleDelete(course.id)}
                                                    className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-all shadow-sm bg-white border border-slate-100 group-hover:bg-rose-500 group-hover:text-white"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            ) : (
                                                <div className="flex items-center justify-end gap-1.5 text-slate-300">
                                                    <Code className="w-3.5 h-3.5" />
                                                    <span className="text-[10px] font-black uppercase tracking-widest">Locked</span>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                !isFetching && (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-24 text-center">
                                            <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6">
                                                <BookOpen className="w-12 h-12 text-slate-200" />
                                            </div>
                                            <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Mata kuliah tidak ditemukan dalam sistem.</p>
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
                                className="p-2.5 bg-white border border-slate-200 rounded-xl disabled:opacity-50 hover:bg-amber-50 hover:border-amber-200 text-slate-600 hover:text-amber-600 transition-all shadow-sm active:scale-95"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button
                                disabled={currentPage === paginationData.last_page || isFetching}
                                onClick={() => setCurrentPage(prev => prev + 1)}
                                className="p-2.5 bg-white border border-slate-200 rounded-xl disabled:opacity-50 hover:bg-amber-50 hover:border-amber-200 text-slate-600 hover:text-amber-600 transition-all shadow-sm active:scale-95"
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
                title="Tambah Mata Kuliah Baru"
            >
                <form onSubmit={handleAddCourse} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nama Mata Kuliah Resmi</label>
                        <div className="relative">
                            <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-amber-500/10 focus:bg-white transition-all text-sm font-bold"
                                placeholder="Masukkan nama mata kuliah"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Kode Modul</label>
                            <div className="relative">
                                <Code className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 outline-none focus:ring-4 focus:ring-amber-500/10 focus:bg-white transition-all text-sm font-bold uppercase"
                                    placeholder="Cth: MK01"
                                    value={formData.code}
                                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Bobot SKS</label>
                            <div className="relative">
                                <select
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-4 outline-none focus:ring-4 focus:ring-amber-500/10 focus:bg-white transition-all text-sm font-bold appearance-none"
                                    value={formData.sks}
                                    onChange={(e) => setFormData({ ...formData, sks: parseInt(e.target.value) })}
                                >
                                    {[1, 2, 3, 4, 6].map(num => (
                                        <option key={num} value={num}>{num} SKS</option>
                                    ))}
                                </select>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Jurusan Induk</label>
                        <div className="relative group">
                            <Layers className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-focus-within:text-amber-600 transition-colors" />
                            <select
                                required
                                disabled={user?.role === 'PENGELOLA'}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-10 outline-none focus:ring-4 focus:ring-amber-500/10 focus:bg-white transition-all text-sm font-bold disabled:opacity-100 disabled:cursor-not-allowed disabled:text-slate-900 appearance-none"
                                value={formData.department_id || (user?.role === 'PENGELOLA' ? user.department_id : '')}
                                onChange={(e) => setFormData({ ...formData, department_id: e.target.value, major_id: '' })}
                            >
                                <option value="" disabled>{departments.length === 0 ? 'Memuat Jurusan...' : 'Pilih Jurusan'}</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                <ChevronDown className="w-4 h-4 text-slate-400" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Program Studi (Prodi)</label>
                        <div className="relative group">
                            <MapIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-focus-within:text-amber-600 transition-colors" />
                            <select
                                required
                                disabled={!formData.department_id}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-11 pr-10 outline-none focus:ring-4 focus:ring-amber-500/10 focus:bg-white transition-all text-sm font-bold disabled:opacity-50 appearance-none"
                                value={formData.major_id}
                                onChange={(e) => setFormData({ ...formData, major_id: e.target.value })}
                            >
                                <option value="">Pilih Program Studi</option>
                                {allMajors
                                    .filter(m => m.department_id === formData.department_id)
                                    .map(major => (
                                        <option key={major.id} value={major.id}>{major.name}</option>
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
                            className="flex-1 py-4 bg-amber-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-amber-500/20 hover:bg-amber-700 transition-all flex items-center justify-center gap-3 active:scale-95"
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
