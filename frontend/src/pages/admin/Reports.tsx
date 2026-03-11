import {
    FileText,
    Download,
    BarChart3,
    PieChart,
    Calendar,
    ArrowUpRight
} from 'lucide-react';
import { motion } from 'framer-motion';

export const Reports = () => {
    return (
        <div className="space-y-8 pb-12">
            {/* Top Info Banner */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-r from-slate-700 to-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                        <FileText className="w-6 h-6 text-slate-400" />
                        <h2 className="text-3xl font-black tracking-tight uppercase">Pusat Pelaporan</h2>
                    </div>
                    <p className="text-slate-400 font-bold opacity-80 uppercase tracking-widest text-xs">
                        Intelijen Akademik & Rekapitulasi Data Terpadu
                    </p>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="modern-card group hover:border-blue-200"
                >
                    <div className="flex items-start justify-between mb-8">
                        <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-lg shadow-blue-100 group-hover:shadow-blue-500/30">
                            <BarChart3 className="w-7 h-7" />
                        </div>
                        <ArrowUpRight className="w-6 h-6 text-slate-200 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <h3 className="font-black text-slate-800 text-xl tracking-tight mb-2 uppercase italic tracking-tighter">Statistik Mahasiswa</h3>
                    <p className="text-slate-500 text-sm mb-8 leading-relaxed font-medium">Rekapitulasi komprehensif jumlah mahasiswa aktif per angkatan dan program studi.</p>
                    <button className="w-full flex items-center justify-center gap-3 py-4 bg-slate-50 text-slate-600 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-95">
                        <Download className="w-4 h-4" />
                        Generate PDF
                    </button>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="modern-card group hover:border-purple-200"
                >
                    <div className="flex items-start justify-between mb-8">
                        <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl group-hover:bg-purple-600 group-hover:text-white transition-all duration-500 shadow-lg shadow-purple-100 group-hover:shadow-purple-500/30">
                            <PieChart className="w-7 h-7" />
                        </div>
                        <ArrowUpRight className="w-6 h-6 text-slate-200 group-hover:text-purple-500 transition-colors" />
                    </div>
                    <h3 className="font-black text-slate-800 text-xl tracking-tight mb-2 uppercase italic tracking-tighter">Analisis Hasil Studi</h3>
                    <p className="text-slate-500 text-sm mb-8 leading-relaxed font-medium">Laporan capaian indeks prestasi kumulatif (IPK) rata-rata per semester dan fakultas.</p>
                    <button className="w-full flex items-center justify-center gap-3 py-4 bg-slate-50 text-slate-600 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-purple-600 hover:text-white transition-all shadow-sm active:scale-95">
                        <Download className="w-4 h-4" />
                        Export Excel
                    </button>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="modern-card group hover:border-amber-200"
                >
                    <div className="flex items-start justify-between mb-8">
                        <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl group-hover:bg-amber-600 group-hover:text-white transition-all duration-500 shadow-lg shadow-amber-100 group-hover:shadow-amber-500/30">
                            <Calendar className="w-7 h-7" />
                        </div>
                        <ArrowUpRight className="w-6 h-6 text-slate-200 group-hover:text-amber-500 transition-colors" />
                    </div>
                    <h3 className="font-black text-slate-800 text-xl tracking-tight mb-2 uppercase italic tracking-tighter">Beban Perkuliahan</h3>
                    <p className="text-slate-500 text-sm mb-8 leading-relaxed font-medium">Rekapitulasi penggunaan fasilitas ruang kelas dan beban jam mengajar tenaga pendidik.</p>
                    <button className="w-full flex items-center justify-center gap-3 py-4 bg-slate-50 text-slate-600 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-amber-600 hover:text-white transition-all shadow-sm active:scale-95">
                        <Download className="w-4 h-4" />
                        Download PDF
                    </button>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="bg-white p-12 rounded-[3.5rem] border-2 border-dashed border-slate-100 text-center relative overflow-hidden group"
            >
                <div className="absolute inset-0 bg-slate-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="relative z-10">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300 group-hover:scale-110 group-hover:rotate-12 transition-all duration-700 shadow-inner">
                        <BarChart3 className="w-10 h-10" />
                    </div>
                    <h4 className="text-slate-400 font-black uppercase tracking-[0.3em] text-xs">Modul Analitik Lanjutan</h4>
                    <p className="text-slate-300 font-bold text-sm mt-3 leading-relaxed max-w-md mx-auto italic">Power BI & Data Mining integration is currently being prepared for the next system update.</p>
                </div>
            </motion.div>
        </div>
    );
};
