import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Receipt,
    Clock,
    CheckCircle2,
    Copy,
    ExternalLink,
    ShieldCheck,
    ArrowRight,
    Wallet,
    Banknote,
    Download,
    Info,
    AlertCircle,
    Smartphone,
    Monitor,
    Building2
} from 'lucide-react';
import api from '../utils/api';
import { cn } from '../utils/cn';

interface Bill {
    id: string;
    semester: string;
    amount: number;
    status: string;
    va_number: string;
    payment_channel: string;
    paid_at: string | null;
}

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1
    }
};

export const Tagihan = () => {
    const [bills, setBills] = useState<Bill[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedMethod, setSelectedMethod] = useState<'va' | 'cash' | 'transfer'>('va');
    const [activeTab, setActiveTab] = useState<'unpaid' | 'history'>('unpaid');

    useEffect(() => {
        fetchBills();
    }, []);

    const fetchBills = async () => {
        try {
            const response = await api.get('/academic/tuition-bills');
            setBills(response.data);
        } catch (error) {
            console.error('Error fetching bills:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePay = async (id: string) => {
        try {
            await api.post(`/academic/tuition-bills/${id}/pay`);
            fetchBills(); // Refresh after payment
            setActiveTab('history');
        } catch (error) {
            console.error('Error paying bill:', error);
            alert('Gagal melakukan transaksi. Coba lagi nanti.');
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        // Toast logic could go here
    };

    if (loading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-6">
            <div className="relative">
                <div className="w-20 h-20 border-4 border-primary-100 rounded-full"></div>
                <div className="w-20 h-20 border-4 border-primary-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
            </div>
            <div className="space-y-2 text-center">
                <p className="text-xl font-black text-slate-900 tracking-tight uppercase italic">Menyiapkan Data Finansial</p>
                <div className="flex gap-1 justify-center">
                    {[0, 1, 2].map(i => (
                        <motion.div
                            key={i}
                            animate={{ opacity: [0, 1, 0] }}
                            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                            className="w-1.5 h-1.5 bg-primary-500 rounded-full"
                        />
                    ))}
                </div>
            </div>
        </div>
    );

    const unpaidBills = Array.isArray(bills) ? bills.filter(b => b.status === 'unpaid') : [];
    const paidBills = Array.isArray(bills) ? bills.filter(b => b.status === 'paid') : [];
    const currentBill = unpaidBills.length > 0 ? unpaidBills[0] : null;

    return (
        <div className="max-w-7xl mx-auto space-y-12 pb-20">
            {/* Ultra Premium Header */}
            <motion.section
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-[3.5rem] bg-slate-900 p-12 md:p-16 text-white shadow-2xl shadow-primary-900/40"
            >
                {/* Abstract Background Decoration */}
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-primary-600/30 to-indigo-600/30 rounded-full blur-[120px] -mr-64 -mt-64 animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-500/10 rounded-full blur-[100px] -ml-32 -mb-32"></div>

                <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
                    <div className="space-y-8">
                        <motion.div
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="inline-flex items-center gap-3 px-6 py-2.5 bg-white/10 backdrop-blur-md rounded-full border border-white/20"
                        >
                            <ShieldCheck className="w-5 h-5 text-emerald-400" />
                            <span className="text-xs font-black tracking-[0.2em] uppercase">Security Verified Payment</span>
                        </motion.div>

                        <div className="space-y-4">
                            <h2 className="text-5xl md:text-7xl font-black leading-[1.1] tracking-tight">
                                Portal <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-indigo-300 italic">Pembayaran UKT.</span>
                            </h2>
                            <p className="text-slate-400 text-lg font-medium max-w-md leading-relaxed">
                                Selesaikan kewajiban administrasi Anda dengan berbagai metode pembayaran digital yang aman dan otomatis.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4 pt-4">
                            <div className="flex items-center gap-3 px-6 py-4 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-sm">
                                <Wallet className="w-6 h-6 text-primary-400" />
                                <div>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Total Tagihan</p>
                                    <p className="text-xl font-black tracking-tight leading-none italic">
                                        Rp {unpaidBills.reduce((acc, b) => acc + b.amount, 0).toLocaleString('id-ID')}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 px-6 py-4 bg-white/5 border border-white/10 rounded-3xl backdrop-blur-sm">
                                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                                <div>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Status Lunas</p>
                                    <p className="text-xl font-black tracking-tight leading-none italic">
                                        {paidBills.length} Semester
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        {currentBill ? (
                            <motion.div
                                key="unpaid"
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="bg-white/10 backdrop-blur-2xl border border-white/20 p-10 rounded-[3rem] shadow-2xl relative group overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Banknote className="w-32 h-32 rotate-12" />
                                </div>
                                <div className="relative z-10 space-y-8">
                                    <div className="flex justify-between items-center">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-primary-300 uppercase tracking-[0.3em]">Tagihan Semester</p>
                                            <h3 className="text-2xl font-black tracking-tight uppercase">{currentBill.semester}</h3>
                                        </div>
                                        <span className="px-4 py-1.5 bg-amber-500 text-white text-[10px] font-black rounded-full uppercase tracking-widest shadow-lg shadow-amber-500/30">
                                            Pending
                                        </span>
                                    </div>

                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Total Nominal</p>
                                        <h4 className="text-5xl font-black tracking-tighter italic">Rp {currentBill.amount.toLocaleString('id-ID')}</h4>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="p-6 bg-slate-900/50 rounded-3xl border border-white/10 space-y-4">
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <p className="text-[10px] font-black text-primary-400 uppercase tracking-widest mb-1">Standard VA Number</p>
                                                    <p className="text-2xl font-black tracking-[0.2em]">{currentBill.va_number}</p>
                                                </div>
                                                <button
                                                    onClick={() => copyToClipboard(currentBill.va_number)}
                                                    className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all active:scale-90"
                                                >
                                                    <Copy className="w-5 h-5" />
                                                </button>
                                            </div>
                                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                                                <Info className="w-3 h-3" />
                                                Bank: {currentBill.payment_channel}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => handlePay(currentBill.id)}
                                            className="w-full py-6 bg-white text-slate-900 rounded-3xl font-black text-sm shadow-2xl shadow-white/10 flex items-center justify-center gap-3 hover:bg-primary-50 hover:scale-[1.02] active:scale-95 transition-all"
                                        >
                                            Konfirmasi Bayar
                                            <ExternalLink className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="paid"
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="bg-emerald-500/10 border border-emerald-500/20 p-12 rounded-[3rem] text-center space-y-8 backdrop-blur-xl"
                            >
                                <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/40 relative">
                                    <CheckCircle2 className="w-12 h-12 text-white" />
                                    <div className="absolute inset-0 rounded-full animate-ping bg-emerald-500/30"></div>
                                </div>
                                <div className="space-y-4">
                                    <h3 className="text-4xl font-black tracking-tight italic">Status: Aman!</h3>
                                    <p className="text-emerald-100/70 font-medium text-lg leading-relaxed">
                                        Selamat! Anda tidak memiliki tagihan aktif saat ini. <br /> Tetap fokus pada studimu, Hero!
                                    </p>
                                </div>
                                <div className="pt-4">
                                    <button
                                        onClick={() => setActiveTab('history')}
                                        className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-black uppercase tracking-widest border border-white/10 transition-all"
                                    >
                                        Lihat Riwayat Lunas
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.section>

            {/* Navigation Tabs */}
            <div className="flex justify-center">
                <div className="bg-slate-100 p-1.5 rounded-3xl flex items-center gap-2 shadow-inner border border-slate-200">
                    <button
                        onClick={() => setActiveTab('unpaid')}
                        className={cn(
                            "px-8 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all",
                            activeTab === 'unpaid' ? "bg-white text-slate-900 shadow-xl shadow-slate-200" : "text-slate-400 hover:text-slate-600"
                        )}
                    >
                        Tagihan Aktif
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={cn(
                            "px-8 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all",
                            activeTab === 'history' ? "bg-white text-slate-900 shadow-xl shadow-slate-200" : "text-slate-400 hover:text-slate-600"
                        )}
                    >
                        Riwayat Transaksi
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <AnimatePresence mode="wait">
                {activeTab === 'unpaid' ? (
                    <motion.div
                        key="tab-unpaid"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        className="grid lg:grid-cols-3 gap-10"
                    >
                        {/* Selected Bill Breakdown */}
                        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-8">
                            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
                                <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase italic">Rincian Komponen Biaya</h3>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Estimasi biaya semester berjalan</p>
                                    </div>
                                    <div className="p-3 bg-white shadow-sm border border-slate-100 rounded-2xl text-slate-400">
                                        <Receipt className="w-6 h-6" />
                                    </div>
                                </div>

                                <div className="p-10 space-y-6">
                                    <div className="space-y-4">
                                        {[
                                            { label: 'Uang Kuliah Tunggal (UKT)', amount: currentBill?.amount || 0, desc: 'Biaya operasional pendidikan per semester' },
                                            { label: 'Biaya Kemahasiswaan', amount: 0, desc: 'Asuransi & Iuran organisasi (Termasuk di UKT)', free: true },
                                            { label: 'Pajak & Administrasi Bank', amount: 0, desc: 'Sudah ditanggung Universitas', free: true },
                                        ].map((item) => (
                                            <div key={item.label} className="flex items-start justify-between p-6 rounded-3xl border border-slate-50 hover:bg-slate-50/50 transition-all group">
                                                <div className="space-y-1">
                                                    <p className="font-black text-slate-800 uppercase tracking-tight">{item.label}</p>
                                                    <p className="text-xs text-slate-500 font-medium italic">{item.desc}</p>
                                                </div>
                                                <p className={cn(
                                                    "text-lg font-black tracking-tight",
                                                    item.free ? "text-emerald-500 uppercase text-xs" : "text-slate-900"
                                                )}>
                                                    {item.free ? 'FREE' : `Rp ${item.amount.toLocaleString('id-ID')}`}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="pt-6 border-t border-dashed border-slate-200 flex justify-between items-center px-6">
                                        <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Total Pembayaran</p>
                                        <p className="text-3xl font-black text-primary-600 tracking-tighter italic">Rp {currentBill?.amount.toLocaleString('id-ID') || 0}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Method Selector UI */}
                            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50 p-10 space-y-8">
                                <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tight">Pilih Metode Pembayaran</h3>
                                <div className="grid sm:grid-cols-3 gap-4">
                                    {[
                                        { id: 'va', label: 'Virtual Account', icon: Smartphone, color: 'blue' },
                                        { id: 'transfer', label: 'Transfer Manual', icon: Building2, color: 'purple' },
                                        { id: 'cash', label: 'Tunai di Bank', icon: Banknote, color: 'amber' },
                                    ].map((method) => (
                                        <button
                                            key={method.id}
                                            onClick={() => setSelectedMethod(method.id as any)}
                                            className={cn(
                                                "p-6 rounded-3xl border transition-all flex flex-col items-center gap-4 group relative overflow-hidden",
                                                selectedMethod === method.id
                                                    ? "border-primary-600 bg-primary-50/50"
                                                    : "border-slate-100 hover:border-primary-200 bg-white"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                                                selectedMethod === method.id
                                                    ? "bg-primary-600 text-white shadow-xl shadow-primary-500/20"
                                                    : "bg-slate-50 text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-600"
                                            )}>
                                                <method.icon className="w-6 h-6" />
                                            </div>
                                            <p className={cn(
                                                "text-[10px] font-black uppercase tracking-widest",
                                                selectedMethod === method.id ? "text-primary-700" : "text-slate-500"
                                            )}>
                                                {method.label}
                                            </p>
                                            {selectedMethod === method.id && (
                                                <div className="absolute top-2 right-2">
                                                    <CheckCircle2 className="w-4 h-4 text-primary-600" />
                                                </div>
                                            )}
                                        </button>
                                    ))}
                                </div>

                                {selectedMethod === 'va' && (
                                    <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white flex items-center justify-between group overflow-hidden relative">
                                        <div className="absolute inset-0 bg-gradient-to-r from-primary-600/20 to-transparent"></div>
                                        <div className="relative z-10 flex items-center gap-6">
                                            <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 shrink-0">
                                                <Monitor className="w-8 h-8 text-primary-400" />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selected Channel</p>
                                                <h4 className="text-xl font-black italic">Simulasi Virtual Account (Mitra Kampus)</h4>
                                            </div>
                                        </div>
                                        <div className="relative z-10 hidden sm:block">
                                            <span className="px-4 py-2 bg-primary-600 rounded-xl text-[10px] font-black uppercase tracking-widest">Active</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        {/* Payment Guides Sidebar */}
                        <motion.div variants={itemVariants} className="space-y-8">
                            <div className="bg-primary-600 rounded-[3rem] p-10 text-white shadow-2xl shadow-primary-600/30 relative overflow-hidden flex flex-col min-h-[400px]">
                                <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -mb-20 -mr-20"></div>
                                <div className="relative z-10 space-y-8 flex-1">
                                    <div className="space-y-3">
                                        <h4 className="text-2xl font-black tracking-tight italic">Panduan Bayar 📖</h4>
                                        <p className="text-primary-100/70 text-sm font-medium leading-relaxed">Pilih channel yang ingin Anda lihat instruksinya.</p>
                                    </div>

                                    <div className="space-y-3">
                                        {['ATM', 'M-BANKING', 'INTERNET BANKING', 'TELLER'].map((item) => (
                                            <button
                                                key={item}
                                                className="w-full p-5 bg-white/5 hover:bg-white text-white hover:text-primary-700 rounded-3xl border border-white/10 transition-all flex items-center justify-between group"
                                            >
                                                <span className="text-[10px] font-black tracking-[0.2em]">{item}</span>
                                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="relative z-10 mt-10 pt-8 border-t border-white/10">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                            <AlertCircle className="w-5 h-5" />
                                        </div>
                                        <p className="text-[10px] font-bold text-primary-100 uppercase tracking-tight">Bantuan Pembayaran? <br /> <span className="underline cursor-pointer">Hubungi Keuangan</span></p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/50 space-y-6">
                                <h4 className="text-sm font-black text-slate-900 uppercase italic tracking-widest flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-primary-600" />
                                    Batas Waktu
                                </h4>
                                <div className="space-y-2">
                                    <p className="text-3xl font-black text-slate-800 tracking-tighter">12 Jan 2026</p>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">23:59 WIB — Akhir KRS</p>
                                </div>
                                <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-amber-400 to-rose-500 w-[80%]"></div>
                                </div>
                                <p className="text-[10px] font-medium text-slate-400 italic">Harap selesaikan pembayaran sebelum KRS berakhir untuk menghindari penangguhan status aktif.</p>
                            </div>
                        </motion.div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="tab-history"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 30 }}
                        className="bg-white rounded-[3.5rem] border border-slate-100 shadow-2xl shadow-slate-200/50 overflow-hidden"
                    >
                        <div className="p-12 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
                            <div className="space-y-1">
                                <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase italic">Log Transaksi Selesai</h3>
                                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Daftar pembayaran UKT yang telah divalidasi sistem</p>
                            </div>
                            <div className="p-4 bg-white shadow-xl border border-slate-100 rounded-3xl text-primary-600">
                                <ShieldCheck className="w-8 h-8" />
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50">
                                        <th className="px-12 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Semester</th>
                                        <th className="px-12 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Nominal</th>
                                        <th className="px-12 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Channel</th>
                                        <th className="px-12 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Tanggal Lunas</th>
                                        <th className="px-12 py-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] text-right">Invoice</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {paidBills.length > 0 ? paidBills.map((bill, idx) => (
                                        <motion.tr
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            key={bill.id}
                                            className="hover:bg-slate-50/30 transition-colors group"
                                        >
                                            <td className="px-12 py-8">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 font-black text-xs shadow-sm shadow-emerald-200/50 ring-4 ring-white border border-emerald-100/50">
                                                        {idx + 1}
                                                    </div>
                                                    <span className="font-black text-slate-800 uppercase tracking-tight">{bill.semester}</span>
                                                </div>
                                            </td>
                                            <td className="px-12 py-8 font-black text-slate-700 italic">Rp {bill.amount.toLocaleString('id-ID')}</td>
                                            <td className="px-12 py-8">
                                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-2xl">
                                                    <Smartphone className="w-3 h-3 text-slate-400" />
                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{bill.payment_channel}</span>
                                                </div>
                                            </td>
                                            <td className="px-12 py-8">
                                                <div className="space-y-1">
                                                    <p className="text-sm font-black text-slate-800">
                                                        {bill.paid_at ? new Date(bill.paid_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
                                                    </p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Berhasil Terverifikasi</p>
                                                </div>
                                            </td>
                                            <td className="px-12 py-8 text-right">
                                                <button className="p-4 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-primary-600 hover:border-primary-100 hover:bg-primary-50 transition-all shadow-sm active:scale-90 group-hover:shadow-md">
                                                    <Download className="w-5 h-5" />
                                                </button>
                                            </td>
                                        </motion.tr>
                                    )) : (
                                        <tr>
                                            <td colSpan={5} className="py-32 text-center">
                                                <div className="space-y-6">
                                                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto ring-8 ring-slate-50/50">
                                                        <Receipt className="w-12 h-12 text-slate-200" />
                                                    </div>
                                                    <p className="text-xl font-black text-slate-300 uppercase italic tracking-widest">Belum ada riwayat lunas.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
