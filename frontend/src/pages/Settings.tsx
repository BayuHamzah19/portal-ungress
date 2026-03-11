import { motion } from 'framer-motion';
import {
    Settings as SettingsIcon,
    User,
    Bell,
    Shield,
    Database,
    Globe,
    Lock,
    ChevronRight,
    Palette,
    Moon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Settings = () => {
    const { user } = useAuth();

    const sections = [
        {
            title: 'Profil & Akun',
            items: [
                { icon: User, label: 'Detail Personal', desc: 'Kelola informasi pribadi dan data identitas', color: 'bg-blue-50 text-blue-600' },
                { icon: Lock, label: 'Keamanan', desc: 'Ubah kata sandi dan aktifkan autentikasi dua faktor', color: 'bg-purple-50 text-purple-600' },
            ]
        },
        {
            title: 'Preferensi Sistem',
            items: [
                { icon: Palette, label: 'Tampilan', desc: 'Kustomisasi tema, mode gelap, dan aksen warna', color: 'bg-emerald-50 text-emerald-600' },
                { icon: Bell, label: 'Notifikasi', desc: 'Atur cara Anda menerima pembaruan informasi', color: 'bg-amber-50 text-amber-600' },
            ]
        },
        {
            title: 'Administrasi',
            role: 'ADMIN',
            items: [
                { icon: Database, label: 'Backup Data', desc: 'Ekspor dan cadangkan basis data sistem', color: 'bg-slate-100 text-slate-600' },
                { icon: Shield, label: 'Hak Akses', desc: 'Kelola peran dan izin akses pengguna', color: 'bg-rose-50 text-rose-600' },
                { icon: Globe, label: 'Konfigurasi Institusi', desc: 'Atur nama kampus, logo, dan identitas visual', color: 'bg-indigo-50 text-indigo-600' },
            ]
        }
    ];

    return (
        <div className="space-y-8 pb-12">
            {/* Header Banner */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-gradient-to-r from-slate-800 to-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                        <SettingsIcon className="w-6 h-6 text-slate-400" />
                        <h2 className="text-3xl font-black tracking-tight uppercase tracking-tighter italic">Pengaturan</h2>
                    </div>
                    <p className="text-slate-400 font-bold opacity-80 uppercase tracking-widest text-xs">
                        Konfigurasi Sistem & Preferensi Pengguna
                    </p>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {sections.map((section, idx) => (
                    (!section.role || section.role === user?.role) && (
                        <motion.div
                            key={section.title}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="space-y-4"
                        >
                            <h3 className="px-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                                {section.title}
                            </h3>
                            <div className="space-y-3">
                                {section.items.map((item) => (
                                    <button
                                        key={item.label}
                                        className="w-full text-left modern-card group hover:border-slate-200 p-6 flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-5">
                                            <div className={`p-4 rounded-2xl transition-all duration-500 group-hover:scale-110 ${item.color}`}>
                                                <item.icon className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h4 className="font-black text-slate-800 tracking-tight uppercase italic tracking-tighter">{item.label}</h4>
                                                <p className="text-slate-400 text-xs mt-0.5 font-medium">{item.desc}</p>
                                            </div>
                                        </div>
                                        <div className="p-2 bg-slate-50 rounded-xl text-slate-300 group-hover:text-slate-600 transition-colors">
                                            <ChevronRight className="w-5 h-5" />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )
                ))}

                {/* Theme Switch Card */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="p-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-[3rem] text-white shadow-2xl shadow-indigo-500/30 flex flex-col justify-between relative overflow-hidden"
                >
                    <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl animate-pulse" />
                    <div className="relative z-10">
                        <Moon className="w-12 h-12 mb-6" />
                        <h3 className="text-2xl font-black tracking-tight mb-2">Mode Gelap</h3>
                        <p className="text-indigo-100 text-sm font-medium opacity-80 leading-relaxed mb-8">Ubah pengalaman visual Anda ke tema yang lebih nyaman untuk mata di malam hari.</p>
                    </div>
                    <div className="relative z-10 flex items-center justify-between bg-white/10 p-2 rounded-2xl backdrop-blur-md">
                        <span className="px-4 text-[10px] font-black uppercase tracking-widest text-white/60">Coming Soon</span>
                        <div className="w-12 h-6 bg-white/20 rounded-full flex items-center px-1">
                            <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
