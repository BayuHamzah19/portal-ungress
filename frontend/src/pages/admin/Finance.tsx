import { useState, useEffect } from 'react';
import {
    CreditCard,
    Search,
    Download,
    CheckCircle2,
    Clock,
    TrendingUp,
    Activity,
    Trash2,
    Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { cn } from '../../utils/cn';

export const Finance = () => {
    const [stats, setStats] = useState<any>(null);
    const [bills, setBills] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [fetching, setFetching] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [semesterFilter, setSemesterFilter] = useState('ALL');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState<any>(null);

    useEffect(() => {
        fetchStats();
        fetchBills();
    }, [page, statusFilter, semesterFilter]);

    const fetchStats = async () => {
        try {
            const res = await api.get('/admin/finance/stats');
            setStats(res.data);
        } catch (err) {
            console.error('Failed to fetch finance stats:', err);
        }
    };

    const fetchBills = async () => {
        setFetching(true);
        try {
            const res = await api.get('/admin/finance/bills', {
                params: {
                    search: searchTerm,
                    status: statusFilter,
                    semester: semesterFilter,
                    page: page
                }
            });
            setBills(res.data.data);
            setPagination(res.data);
        } catch (err) {
            console.error('Failed to fetch bills:', err);
        } finally {
            setLoading(false);
            setFetching(false);
        }
    };

    const handleUpdateStatus = async (id: string, currentStatus: string) => {
        const newStatus = currentStatus === 'paid' ? 'unpaid' : 'paid';
        if (!confirm(`Ubah status menjadi ${newStatus.toUpperCase()}?`)) return;

        try {
            await api.patch(`/admin/finance/bills/${id}/status`, { status: newStatus });
            fetchBills();
            fetchStats();
        } catch (err) {
            alert('Gagal memperbarui status');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Hapus tagihan ini? Tindakan ini tidak dapat dibatalkan.')) return;
        try {
            await api.delete(`/admin/finance/bills/${id}`);
            fetchBills();
            fetchStats();
        } catch (err) {
            alert('Gagal menghapus tagihan');
        }
    };

    const statCards = [
        { label: 'Total Pendapatan', value: `Rp ${(stats?.total_income || 0).toLocaleString('id-ID')}`, icon: TrendingUp, color: 'emerald' },
        { label: 'Tagihan Pending', value: `Rp ${(stats?.pending_amount || 0).toLocaleString('id-ID')}`, icon: Clock, color: 'amber' },
        { label: 'Lunas', value: stats?.paid_count || 0, icon: CheckCircle2, color: 'indigo' },
        { label: 'Belum Bayar', value: stats?.unpaid_count || 0, icon: Activity, color: 'rose' },
    ];

    if (loading) return (
        <div className="p-20 text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary-500 mx-auto mb-4" />
            <p className="font-black text-slate-400 uppercase tracking-widest italic">Memuat Data Keuangan...</p>
        </div>
    );

    return (
        <div className="space-y-10 pb-20">
            {/* Header Section */}
            <motion.section
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-slate-900/20"
            >
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary-600/20 rounded-full blur-[100px] -mr-32 -mt-32"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div>
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full border border-white/10 mb-6">
                            <CreditCard className="w-4 h-4 text-emerald-400" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Finance Management System</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black italic tracking-tight">Manajemen <br /> Pembayaran UKT.</h2>
                        <p className="text-slate-400 mt-4 text-sm font-medium max-w-lg">Monitoring arus kas UKT mahasiswa, verifikasi pembayaran manual, dan pengelolaan tagihan semester Universitas Gresik.</p>
                    </div>
                </div>
            </motion.section>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, i) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={stat.label}
                        className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm group hover:shadow-xl hover:-translate-y-1 transition-all"
                    >
                        <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center mb-6 shadow-lg transition-transform group-hover:scale-110",
                            stat.color === 'emerald' ? "bg-emerald-50 text-emerald-600 shadow-emerald-500/10" :
                                stat.color === 'amber' ? "bg-amber-50 text-amber-600 shadow-amber-500/10" :
                                    stat.color === 'indigo' ? "bg-indigo-50 text-indigo-600 shadow-indigo-500/10" :
                                        "bg-rose-50 text-rose-600 shadow-rose-500/10"
                        )}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">{stat.value}</h3>
                    </motion.div>
                ))}
            </div>

            {/* List Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden"
            >
                <div className="p-8 border-b border-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-slate-50/30">
                    <div className="flex-1 max-w-md relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Cari NIM atau Nama Mahasiswa..."
                            className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-11 pr-4 text-sm font-bold outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500/50 transition-all shadow-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && fetchBills()}
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm shrink-0">
                            {['ALL', 'UNPAID', 'PAID'].map(s => (
                                <button
                                    key={s}
                                    onClick={() => setStatusFilter(s)}
                                    className={cn(
                                        "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                        statusFilter === s ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:text-slate-600"
                                    )}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                        <select
                            className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-widest outline-none focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm cursor-pointer"
                            value={semesterFilter}
                            onChange={(e) => setSemesterFilter(e.target.value)}
                        >
                            <option value="ALL">Semua Semester</option>
                            <option value="2023/2024 Genap">2023/2024 Genap</option>
                            <option value="2024/2025 Ganjil">2024/2025 Ganjil</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[400px]">
                    <div className={cn("transition-opacity duration-300", fetching ? "opacity-40" : "opacity-100")}>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50">
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Identitas Mahasiswa</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Semester</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nominal</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Metode / VA</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {bills.map((bill) => (
                                    <tr key={bill.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center font-black text-sm uppercase">
                                                    {bill.student?.name?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-800 text-sm italic uppercase tracking-tight">{bill.student?.name}</p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-[10px] font-black text-primary-600 uppercase tracking-widest">{bill.student?.nim}</span>
                                                        <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{bill.student?.department?.name}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-black text-slate-600 uppercase">
                                                {bill.semester}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 font-black text-slate-800 italic text-sm">
                                            Rp {bill.amount.toLocaleString('id-ID')}
                                        </td>
                                        <td className="px-8 py-5">
                                            <button
                                                onClick={() => handleUpdateStatus(bill.id, bill.status)}
                                                className={cn(
                                                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm transition-all hover:scale-105 active:scale-95",
                                                    bill.status === 'paid'
                                                        ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                                        : "bg-amber-50 text-amber-600 border border-amber-100"
                                                )}
                                            >
                                                {bill.status === 'paid' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                                                {bill.status === 'paid' ? 'Lunas' : 'Belum Bayar'}
                                            </button>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black text-slate-800 tracking-widest">{bill.va_number || '-'}</p>
                                                <p className="text-[9px] font-bold text-slate-400 uppercase">{bill.payment_channel || 'BANK TRANSFER'}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button className="p-2.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all">
                                                    <Download className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(bill.id)}
                                                    className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {pagination && pagination.last_page > 1 && (
                    <div className="p-8 border-t border-slate-50 flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                            Showing Page <span className="text-slate-800">{pagination.current_page}</span> of {pagination.last_page}
                        </p>
                        <div className="flex gap-2">
                            <button
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                                className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black disabled:opacity-50 hover:bg-slate-50 transition-all"
                            >
                                Previous
                            </button>
                            <button
                                disabled={page === pagination.last_page}
                                onClick={() => setPage(page + 1)}
                                className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black disabled:opacity-50 hover:bg-slate-50 transition-all"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};
