import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    BookOpen,
    Calendar,
    TrendingUp,
    CheckCircle2,
    ArrowUpRight,
    Bookmark,
    Bell,
    UserCircle,
    ShieldCheck,
    GraduationCap,
    LayoutDashboard,
    Settings,
    ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export const Dashboard = () => {
    const { user } = useAuth();
    const role = user?.role?.toUpperCase();

    if (role === 'ADMIN') return <AdminDashboard />;
    if (role === 'PENGELOLA') return <ManagerDashboard />;
    if (role === 'DOSEN') return <LecturerDashboard />;
    return <StudentDashboard />;
};

const StudentDashboard = () => {
    const { user } = useAuth();
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [schedule, setSchedule] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [annRes, schedRes] = await Promise.all([
                    api.get('/academic/announcements'),
                    api.get('/academic/schedule/me')
                ]);
                setAnnouncements(annRes.data || []);
                setSchedule(schedRes.data || []);
            } catch (err) {
                console.error('Failed to fetch dashboard data:', err);
            }
        };
        fetchData();
    }, []);

    const stats = [
        { label: 'IPK Kumulatif', value: '3.85', icon: TrendingUp, gradient: 'from-emerald-500 to-teal-600' },
        { label: 'SKS Ditempuh', value: '84', icon: BookOpen, gradient: 'from-blue-500 to-indigo-600' },
        { label: 'SKS Semester Ini', value: '24', icon: Bookmark, gradient: 'from-amber-400 to-orange-500' },
        { label: 'Kehadiran', value: '98%', icon: CheckCircle2, gradient: 'from-violet-500 to-fuchsia-600' },
    ];

    return (
        <div className="space-y-8 pb-12">
            <motion.section
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
                <div>
                    <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                        Selamat Datang, <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-indigo-600 font-black">{user?.name?.split(' ')[0] || 'Mahasiswa'}!</span> 👋
                    </h2>
                    <p className="text-slate-500 mt-2 font-medium text-base sm:text-lg">Ini ringkasan aktivitas akademik Anda hari ini.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="px-4 sm:px-6 py-2 sm:py-3 bg-white border border-slate-100 rounded-2xl shadow-sm backdrop-blur-xl bg-white/50">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5 text-[8px] sm:text-[10px]">Tahun Akademik</p>
                        <p className="text-xs sm:text-sm font-black text-slate-800">2025/2026 Ganjil</p>
                    </div>
                </div>
            </motion.section>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        key={stat.label}
                        className="p-1 rounded-[2rem] bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group overflow-hidden relative"
                    >
                        <div className="p-6 relative z-10">
                            <div className="flex items-center justify-between mb-6">
                                <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.gradient} text-white shadow-lg shadow-primary-500/20 group-hover:scale-110 transition-transform duration-500`}>
                                    <stat.icon className="w-6 h-6" />
                                </div>
                                <ArrowUpRight className="w-5 h-5 text-slate-300 group-hover:text-primary-500 group-hover:rotate-45 transition-all" />
                            </div>
                            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">{stat.label}</p>
                            <h3 className="text-3xl font-black text-slate-900 mt-2">{stat.value}</h3>
                        </div>
                        <div className={`absolute -bottom-6 -right-6 w-24 h-24 bg-gradient-to-br ${stat.gradient} opacity-5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700`}></div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden group">
                        <div className="p-6 sm:p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                            <div className="flex items-center gap-4">
                                <div className="p-2 sm:p-3 bg-primary-600 text-white rounded-2xl shadow-lg shadow-primary-500/30">
                                    <Calendar className="w-5 h-5 sm:w-6 sm:h-6" />
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-900 text-base sm:text-lg">Jadwal Kuliah Hari Ini</h3>
                                    <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Senin, 12 Januari 2026</p>
                                </div>
                            </div>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {schedule && schedule.length > 0 ? schedule.map((item: any, idx: number) => (
                                <div key={idx} className="p-6 sm:p-8 hover:bg-slate-50/50 transition-all flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 group/item">
                                    <div className="flex sm:flex-col items-center sm:w-24 flex-shrink-0 text-center gap-3 sm:gap-0">
                                        <p className="text-sm sm:text-base font-black text-slate-900">{item.start_time}</p>
                                        <div className="hidden sm:block h-4 w-px bg-slate-200 mx-auto my-1"></div>
                                        <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest">{item.room}</p>
                                    </div>
                                    <div className="flex-1">
                                        <div className="inline-block px-2 py-0.5 bg-primary-50 text-primary-600 rounded text-[8px] sm:text-[10px] font-black uppercase tracking-widest mb-2">
                                            {item.course?.code}
                                        </div>
                                        <h4 className="font-black text-slate-800 text-base sm:text-lg group-hover/item:text-primary-600 transition-colors uppercase">{item.course?.name}</h4>
                                        <p className="text-xs sm:text-sm text-slate-500 font-bold flex items-center gap-2 mt-1">
                                            <UserCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                                            {item.lecturer?.name}
                                        </p>
                                    </div>
                                    <div className="flex sm:block mt-2 sm:mt-0">
                                        <button className="w-full sm:w-auto px-5 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-600 transition-all shadow-lg shadow-slate-900/10 active:scale-95">
                                            Materi KM
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="p-12 sm:p-24 text-center">
                                    <div className="w-16 h-16 sm:w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Calendar className="w-8 h-8 sm:w-10 sm:h-10 text-slate-200" />
                                    </div>
                                    <p className="text-base sm:text-lg font-black text-slate-300">Libur! Tidak ada jadwal hari ini.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 flex flex-col h-full relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <h3 className="font-black text-slate-900 text-lg">Berita Kampus</h3>
                            <div className="p-2 bg-slate-50 rounded-xl text-slate-400 group-hover:text-primary-600 transition-colors">
                                <Bell className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="space-y-6 relative z-10 flex-1">
                            {announcements && announcements.map((item: any, idx: number) => (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 + (idx * 0.1) }}
                                    key={item.id}
                                    className="relative pl-6 before:absolute before:left-0 before:top-1.5 before:w-1.5 before:h-1.5 before:bg-primary-500 before:rounded-full group/news cursor-pointer"
                                >
                                    <div className="flex flex-col">
                                        <h4 className="text-sm font-black text-slate-800 group-hover/news:text-primary-600 transition-colors line-clamp-2 uppercase tracking-tight leading-snug">
                                            {item.title}
                                        </h4>
                                        <p className="text-[10px] font-black text-slate-400 uppercase mt-2 tracking-widest flex items-center gap-2">
                                            {item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '-'}
                                            <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                                            Oleh Admin
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                            {(!announcements || announcements.length === 0) && (
                                <p className="text-center py-10 text-slate-300 font-bold uppercase text-xs">Belum ada berita</p>
                            )}
                        </div>
                        <button className="w-full mt-8 py-4 bg-slate-50 text-slate-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-100 transition-all border border-slate-100">
                            Lihat Semua Pengumuman
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        api.get('/academic/dashboard/admin').then(res => setStats(res.data)).catch(console.error);
    }, []);

    const statCards = [
        { label: 'Mahasiswa Aktif', value: stats?.total_students || 0, icon: Users, gradient: 'from-blue-500 to-indigo-600', shadow: 'shadow-blue-500/20' },
        { label: 'Tenaga Pengajar', value: stats?.total_lecturers || 0, icon: UserCircle, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/20' },
        { label: 'Mata Kuliah', value: stats?.total_courses || 0, icon: BookOpen, gradient: 'from-amber-400 to-orange-500', shadow: 'shadow-orange-500/20' },
        { label: 'Program Studi', value: stats?.total_departments || 0, icon: LayoutDashboard, gradient: 'from-fuchsia-500 to-purple-600', shadow: 'shadow-fuchsia-500/20' },
    ];

    return (
        <div className="space-y-10 pb-20 overflow-hidden">
            {/* Top Info Banner - From User Screenshots */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-r from-primary-600 to-indigo-700 rounded-[1.5rem] sm:rounded-[2.5rem] p-6 sm:p-8 text-white shadow-2xl shadow-primary-600/20 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 animate-pulse"></div>
                <div className="relative z-10">
                    <h2 className="text-xl sm:text-3xl font-black tracking-tight">Hai, selamat datang kembali!</h2>
                    <p className="text-primary-100 font-bold mt-1 opacity-80 uppercase tracking-widest text-[8px] sm:text-xs">Akses Panel Utama • Semester Ganjil 2025/2026</p>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Modern Greeting Card with illustration */}
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-1 modern-card flex flex-col items-center justify-center relative overflow-hidden text-center bg-gradient-to-b from-white to-slate-50/50"
                >
                    <div className="relative w-48 h-48 mb-8 group">
                        <div className="absolute inset-0 bg-primary-500/10 rounded-full blur-2xl scale-125 group-hover:scale-150 transition-transform duration-700"></div>
                        <img
                            src="/dashboard_owl.png"
                            alt="Illustration"
                            className="w-full h-full object-contain relative z-10 drop-shadow-2xl animate-float"
                        />
                    </div>
                    <div className="space-y-3 relative z-10">
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
                            Halo, Admin <br /> Portal Akademik
                        </h3>
                        <p className="text-sm text-slate-500 font-medium max-w-[240px] leading-relaxed italic border-t border-slate-100 pt-3">
                            Selamat Datang di fasilitas layanan Sistem Informasi Kemahasiswaan dan Akademik UNGRES.
                        </p>
                    </div>
                </motion.div>

                {/* Grid of modern stat cards */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
                    {statCards.map((stat, index) => (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            key={stat.label}
                            className="modern-card relative overflow-hidden group border-none shadow-slate-200/30"
                        >
                            <div className="flex items-center justify-between relative z-10">
                                <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.gradient} text-white shadow-xl ${stat.shadow} group-hover:rotate-6 transition-transform duration-500`}>
                                    <stat.icon className="w-8 h-8" />
                                </div>
                                <div className="text-right">
                                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                                    <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{stat.value}</h3>
                                </div>
                            </div>
                            <div className="mt-8 flex items-center justify-between relative z-10">
                                <div className="flex -space-x-2 overflow-hidden">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-100 flex items-center justify-center">
                                            <div className="w-full h-full bg-slate-200 animate-pulse rounded-full"></div>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-center h-6 w-6 rounded-full ring-2 ring-white bg-slate-50 text-[8px] font-black text-slate-400">
                                        +
                                    </div>
                                </div>
                                <button className="text-[10px] font-black text-primary-600 uppercase tracking-tighter hover:underline flex items-center gap-1">
                                    Detail Data <ArrowUpRight className="w-3 h-3" />
                                </button>
                            </div>
                            <div className={`absolute -bottom-12 -right-12 w-32 h-32 bg-gradient-to-br ${stat.gradient} opacity-5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000`}></div>
                        </motion.div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Modernized Table/List */}
                <div className="modern-card p-0 overflow-hidden bg-white/80 backdrop-blur-xl border-none">
                    <div className="p-8 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">BERITA & PENGUMUMAN</h3>
                            <div className="h-1 w-12 bg-primary-600 rounded-full mt-1.5 shadow-lg shadow-primary-600/30"></div>
                        </div>
                        <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-primary-600 transition-all shadow-sm">
                            <TrendingUp className="w-5 h-5 font-black" />
                        </button>
                    </div>
                    <div className="divide-y divide-slate-50">
                        {stats?.recent_announcements && stats.recent_announcements.length > 0 ? stats.recent_announcements.slice(0, 4).map((ann: any, idx: number) => (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 + (idx * 0.1) }}
                                key={ann.id}
                                className="p-8 hover:bg-white transition-all group cursor-pointer flex items-start gap-6"
                            >
                                <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 font-black text-xs shrink-0 group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors border border-slate-100">
                                    {new Date(ann.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-lg font-black text-slate-800 uppercase tracking-tight group-hover:text-primary-600 transition-colors line-clamp-1">{ann.title}</h4>
                                    <p className="text-sm text-slate-500 font-medium mt-1 line-clamp-2 leading-relaxed italic">{ann.content}</p>
                                </div>
                                <ArrowUpRight className="w-5 h-5 text-slate-300 opacity-0 group-hover:opacity-100 transition-all rotate-45 translate-y-2 group-hover:translate-y-0" />
                            </motion.div>
                        )) : (
                            <div className="p-20 text-center opacity-20">
                                <Bell className="w-16 h-16 mx-auto mb-4 stroke-[3]" />
                                <p className="font-black uppercase tracking-widest text-xs">Belum ada aktivitas</p>
                            </div>
                        )}
                    </div>
                    <button className="w-full py-5 bg-slate-50 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:bg-slate-100 transition-colors border-t border-slate-100">
                        Buka Manajemen Berita
                    </button>
                </div>

                {/* Quick Actions Panel - Modernized */}
                <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl shadow-slate-900/40 relative overflow-hidden flex flex-col min-h-[500px]">
                    <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.15),transparent)]"></div>
                    <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
                        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                            <pattern id="grid-admin" width="40" height="40" patternUnits="userSpaceOnUse">
                                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
                            </pattern>
                            <rect width="100%" height="100%" fill="url(#grid-admin)" />
                        </svg>
                    </div>

                    <div className="relative z-10 flex flex-col h-full">
                        <div className="mb-10 text-center lg:text-left">
                            <h3 className="text-3xl font-black mb-3 italic tracking-tight">MANAJEMEN DATA 🌏</h3>
                            <p className="text-slate-400 font-bold text-sm tracking-wide">Pilih modul untuk mengelola operasional kampus secara efisien.</p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 flex-1">
                            {[
                                { label: 'Data Mahasiswa', desc: 'Verifikasi & Biodata', path: '/admin/students', icon: GraduationCap, color: 'hover:bg-blue-600' },
                                { label: 'Data Pengajar', desc: 'Arsip & Kinerja Dosen', path: '/admin/lecturers', icon: UserCircle, color: 'hover:bg-emerald-600' },
                                { label: 'Manajemen Jurusan', desc: 'Struktur Fakultas', path: '/admin/departments', icon: LayoutDashboard, color: 'hover:bg-indigo-600' },
                                { label: 'Pengaturan', desc: 'Konfigurasi Sistem', path: '/settings', icon: Settings, color: 'hover:bg-slate-700' }
                            ].map((action, i) => (
                                <motion.button
                                    whileHover={{ x: 10 }}
                                    key={i}
                                    onClick={() => navigate(action.path)}
                                    className={`p-6 bg-white/5 rounded-[2rem] text-left transition-all border border-white/5 group flex items-center justify-between ${action.color}`}
                                >
                                    <div className="flex items-center gap-6">
                                        <div className="p-3.5 bg-white/10 rounded-2xl group-hover:bg-white group-hover:text-slate-900 transition-all duration-300">
                                            <action.icon className="w-7 h-7" />
                                        </div>
                                        <div>
                                            <p className="font-black text-xl tracking-tight leading-none group-hover:translate-x-1 transition-transform">{action.label}</p>
                                            <p className="text-[10px] text-white/40 mt-1 uppercase tracking-widest font-black group-hover:text-white/70">{action.desc}</p>
                                        </div>
                                    </div>
                                    <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-slate-900 group-hover:border-white transition-all">
                                        <ChevronRight className="w-5 h-5" />
                                    </div>
                                </motion.button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Attendance Chart - Represented as a modern card */}
            <div className="modern-card p-10 bg-gradient-to-br from-white to-slate-50/50 relative overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">AKTIVITAS SISTEM TAHUN 2026</h3>
                        <p className="text-slate-500 font-bold text-sm italic mt-1 font-medium">Tren grafik akses user harian Universitas Gresik.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5 mr-6">
                            <span className="w-3 h-3 bg-primary-600 rounded-full"></span>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mahasiswa</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-3 h-3 bg-slate-200 rounded-full"></span>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dosen</span>
                        </div>
                    </div>
                </div>

                <div className="h-64 flex items-end justify-between gap-2 md:gap-4 relative px-4">
                    {/* Placeholder Chart with animated bars */}
                    {['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'].map((month, i) => (
                        <div key={month} className="flex-1 flex flex-col items-center gap-4 group cursor-help">
                            <div className="w-full flex flex-col items-center justify-end h-48 relative">
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${20 + (Math.random() * 80)}%` }}
                                    transition={{ duration: 1, delay: i * 0.05 }}
                                    className="w-full max-w-[24px] bg-gradient-to-t from-primary-600 to-indigo-500 rounded-t-lg shadow-lg shadow-primary-500/10 group-hover:brightness-110 transition-all relative"
                                >
                                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                                        {(Math.random() * 1000).toFixed(0)}
                                    </div>
                                </motion.div>
                                <div className="absolute inset-0 bg-slate-50/50 -z-10 rounded-t-lg h-[90%] border-x border-t border-slate-100/50 border-dashed"></div>
                            </div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{month}</span>
                        </div>
                    ))}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none py-1.5 opacity-30">
                        <div className="border-t border-slate-100 w-full h-px"></div>
                        <div className="border-t border-slate-100 w-full h-px"></div>
                        <div className="border-t border-slate-100 w-full h-px"></div>
                        <div className="border-t border-slate-100 w-full h-px"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};


const ManagerDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        api.get('/academic/dashboard/manager').then(res => setStats(res.data)).catch(console.error);
    }, []);

    const statCards = [
        { label: 'Mahasiswa Prodi', value: stats?.total_students || 0, icon: Users, gradient: 'from-indigo-500 to-blue-600' },
        { label: 'Mata Kuliah', value: stats?.total_courses || 0, icon: BookOpen, gradient: 'from-amber-400 to-orange-500' },
    ];

    return (
        <div className="space-y-10 pb-12">
            <motion.section
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                className="relative p-6 sm:p-12 bg-white rounded-[2rem] sm:rounded-[3.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden"
            >
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-indigo-700 opacity-[0.03]"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="space-y-4 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary-100 text-primary-600 rounded-full text-[10px] font-black uppercase tracking-widest leading-none mx-auto md:mx-0">
                            <ShieldCheck className="w-3 h-3" />
                            Admin Program Studi
                        </div>
                        <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                            Halo, <span className="text-primary-600 italic">{user?.name || 'Pengelola'}</span>
                        </h2>
                        <p className="text-base sm:text-lg text-slate-500 font-bold max-w-lg">
                            Kelola operasional akademik <span className="text-slate-900 font-black">{stats?.department_info?.name || 'Prodi Anda'}</span> dari satu dashboard.
                        </p>
                    </div>
                    <div className="flex flex-col items-center md:items-end gap-3">
                        <div className="p-6 bg-slate-900 text-white rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl shadow-slate-900/20 text-center md:text-right min-w-full sm:min-w-[280px]">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Lokasi Kampus</p>
                            <h4 className="text-lg sm:text-xl font-black">{stats?.department_info?.faculty?.name || 'Universitas Gresik'}</h4>
                            <p className="text-[10px] sm:text-xs font-bold text-primary-400 uppercase mt-4">UNGRES • PUSAT</p>
                        </div>
                    </div>
                </div>
            </motion.section>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {statCards.map((stat, index) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        key={stat.label}
                        className="p-10 bg-white rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/30 group relative transition-all hover:-translate-y-2"
                    >
                        <div className={`w-20 h-20 rounded-[2rem] bg-gradient-to-br ${stat.gradient} text-white flex items-center justify-center mb-8 shadow-2xl shadow-primary-500/10`}>
                            <stat.icon className="w-10 h-10" />
                        </div>
                        <p className="text-[12px] font-black text-slate-400 uppercase tracking-[0.25em]">{stat.label}</p>
                        <h3 className="text-5xl font-black text-slate-900 mt-2">{stat.value}</h3>
                    </motion.div>
                ))}

                <div className="p-10 bg-primary-600 rounded-[3rem] text-white flex flex-col justify-between shadow-2xl shadow-primary-500/30 relative overflow-hidden group hover:scale-[1.02] transition-transform">
                    <div className="relative z-10">
                        <TrendingUp className="w-12 h-12 mb-6 opacity-40 group-hover:scale-110 transition-transform" />
                        <h3 className="text-2xl font-black mb-2">Manajemen <br />Kurikulum</h3>
                        <p className="text-primary-100/70 font-bold text-sm">Update mata kuliah prodi Anda secara real-time.</p>
                    </div>
                    <button className="relative z-10 mt-10 p-4 bg-white/20 hover:bg-white text-white hover:text-primary-600 rounded-2xl text-xs font-black uppercase tracking-widest transition-all backdrop-blur-md font-bold">
                        Buka Manajemen MK
                    </button>
                    <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white/5 rounded-full blur-3xl"></div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 bg-white rounded-[3rem] border border-slate-100 shadow-xl p-10">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 uppercase">Aktivitas Terkini</h3>
                            <div className="h-1 w-10 bg-primary-600 rounded-full mt-1"></div>
                        </div>
                    </div>
                    <div className="space-y-6">
                        {stats?.recent_announcements && stats.recent_announcements.map((ann: any) => (
                            <div key={ann.id} className="p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all group">
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global News • {new Date(ann.created_at).toLocaleDateString()}</p>
                                    </div>
                                    <h4 className="text-lg font-black text-slate-800 uppercase leading-snug group-hover:text-primary-600 transition-colors">{ann.title}</h4>
                                    <p className="text-sm text-slate-500 font-medium mt-3 line-clamp-2">{ann.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-slate-50 rounded-[3rem] border border-slate-200 border-dashed p-10 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-white rounded-[2rem] shadow-xl flex items-center justify-center mb-6">
                        <Users className="w-10 h-10 text-primary-200" />
                    </div>
                    <h4 className="text-lg font-black text-slate-800 uppercase tracking-tight">Butuh Laporan Prodi?</h4>
                    <p className="text-sm text-slate-500 font-bold max-w-[200px] mt-2 mb-8 italic">Export data mahasiswa & kurikulum dalam format Excel.</p>
                    <button className="px-8 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-600 hover:text-white hover:border-primary-600 transition-all shadow-sm font-bold">
                        Request Rekap Data
                    </button>
                </div>
            </div>
        </div>
    );
};

const LecturerDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        api.get('/academic/dashboard/lecturer').then(res => setStats(res.data)).catch(console.error);
    }, []);

    return (
        <div className="space-y-10 pb-12">
            <motion.section
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 rounded-[2rem] sm:rounded-[3.5rem] p-6 sm:p-12 text-white relative overflow-hidden shadow-2xl shadow-indigo-900/20"
            >
                <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
                    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                        <pattern id="grid-lecturer" width="60" height="60" patternUnits="userSpaceOnUse">
                            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" />
                        </pattern>
                        <rect width="100%" height="100%" fill="url(#grid-lecturer)" />
                    </svg>
                </div>
                <div className="relative z-10 md:flex items-center justify-between gap-10">
                    <div className="flex-1 text-center md:text-left">
                        <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">Selamat Bertugas, <span className="text-primary-400 italic">{user?.name?.split(',')[0]}</span> 📝</h2>
                        <p className="text-indigo-200 mt-4 font-bold text-base sm:text-xl max-w-lg leading-relaxed mx-auto md:mx-0">
                            Membentuk masa depan melalui pengabdian hari ini. Ada {stats?.today_schedules?.length || 0} agenda mengajar hari ini.
                        </p>
                    </div>
                    <div className="hidden lg:flex items-center gap-6">
                        <div className="w-16 h-16 rounded-full border-4 border-indigo-400/30 flex items-center justify-center animate-spin-slow">
                            <TrendingUp className="w-8 h-8 text-indigo-400" />
                        </div>
                    </div>
                </div>
            </motion.section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-10 bg-white rounded-[3rem] border border-slate-100 shadow-xl group"
                >
                    <div className="flex items-center gap-6 mb-8">
                        <div className="p-5 bg-blue-50 text-blue-600 rounded-[1.5rem] shadow-lg shadow-blue-500/10 group-hover:scale-110 transition-transform">
                            <Users className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="text-[12px] font-black text-slate-400 uppercase tracking-widest">Mahasiswa Perwalian</p>
                            <h3 className="text-4xl font-black text-slate-900">{stats?.total_students_mentored || 0} <span className="text-base font-bold text-slate-400 uppercase">Orang</span></h3>
                        </div>
                    </div>
                    <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-[70%] rounded-full"></div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-10 bg-white rounded-[3rem] border border-slate-100 shadow-xl group"
                >
                    <div className="flex items-center gap-6 mb-8">
                        <div className="p-5 bg-purple-50 text-purple-600 rounded-[1.5rem] shadow-lg shadow-purple-500/10 group-hover:scale-110 transition-transform">
                            <Calendar className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="text-[12px] font-black text-slate-400 uppercase tracking-widest">Kelas Diampu</p>
                            <h3 className="text-4xl font-black text-slate-900">{stats?.total_classes || 0} <span className="text-base font-bold text-slate-400 uppercase">Matkul</span></h3>
                        </div>
                    </div>
                    <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 w-[45%] rounded-full"></div>
                    </div>
                </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-xl overflow-hidden min-h-[400px]">
                        <div className="p-10 border-b border-slate-50 bg-slate-50/20 flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Agenda Mengajar Hari Ini</h3>
                                <p className="text-xs text-slate-400 font-bold uppercase mt-1">Status Kehadiran & Jurnal Kelas</p>
                            </div>
                            <div className="hidden sm:block">
                                <button className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-slate-900/20 hover:bg-slate-800 active:scale-95 transition-all font-bold">
                                    Cetak Jurnal
                                </button>
                            </div>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {stats?.today_schedules && stats.today_schedules.length > 0 ? stats.today_schedules.map((item: any, idx: number) => (
                                <div key={idx} className="p-10 flex flex-col md:flex-row md:items-center justify-between gap-8 group hover:bg-slate-50/50 transition-colors">
                                    <div className="flex items-center gap-8">
                                        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex flex-col items-center justify-center font-black text-slate-400 text-xs">
                                            <span className="text-slate-800 text-lg">{idx + 1}</span>
                                            PROG
                                        </div>
                                        <div>
                                            <div className="inline-block px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase tracking-widest mb-2 border border-indigo-100">
                                                {item.course?.code}
                                            </div>
                                            <h4 className="text-xl font-black text-slate-800 uppercase tracking-tight group-hover:text-primary-600 transition-colors leading-none">{item.course?.name}</h4>
                                            <p className="text-xs text-slate-400 font-bold uppercase mt-3 tracking-widest">
                                                {item.start_time} — {item.end_time} • RUANG {item.room}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button className="px-8 py-4 bg-primary-600 text-white rounded-[1.5rem] text-xs font-black uppercase tracking-[0.1em] shadow-xl shadow-primary-500/20 hover:bg-primary-700 active:scale-95 transition-all flex items-center gap-3 font-bold">
                                            <CheckCircle2 className="w-4 h-4" />
                                            Presensi
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="p-24 text-center">
                                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
                                        <Calendar className="w-12 h-12 text-slate-200" />
                                    </div>
                                    <p className="text-xl font-black text-slate-300 uppercase italic">Tidak ada jadwal aktif.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-1">
                    <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl p-8 flex flex-col h-full relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <h3 className="font-black text-slate-900 text-lg uppercase tracking-tight">Berita Kampus</h3>
                            <div className="p-2 bg-slate-50 rounded-xl text-slate-400 group-hover:text-primary-600 transition-colors">
                                <Bell className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="space-y-6 relative z-10 flex-1">
                            {stats?.recent_announcements && stats.recent_announcements.length > 0 ? stats.recent_announcements.map((item: any, idx: number) => (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 + (idx * 0.1) }}
                                    key={item.id}
                                    className="relative pl-6 before:absolute before:left-0 before:top-1.5 before:w-1.5 before:h-1.5 before:bg-primary-500 before:rounded-full group/news cursor-pointer"
                                >
                                    <div className="flex flex-col">
                                        <h4 className="text-sm font-black text-slate-800 group-hover/news:text-primary-600 transition-colors line-clamp-2 uppercase tracking-tight leading-snug">
                                            {item.title}
                                        </h4>
                                        <p className="text-[10px] font-black text-slate-400 uppercase mt-2 tracking-widest flex items-center gap-2">
                                            {item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '-'}
                                            <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                                            Oleh Admin
                                        </p>
                                    </div>
                                </motion.div>
                            )) : (
                                <div className="text-center py-20 opacity-20">
                                    <Bell className="w-12 h-12 mx-auto mb-4" />
                                    <p className="font-black uppercase tracking-widest text-[10px]">Belum ada berita</p>
                                </div>
                            )}
                        </div>
                        <button className="w-full mt-8 py-4 bg-slate-50 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all border border-slate-100 font-bold">
                            Lihat Semua Pengumuman
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
