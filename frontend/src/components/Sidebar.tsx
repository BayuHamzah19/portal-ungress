import {
    LayoutDashboard,
    UserCircle,
    BookOpen,
    GraduationCap,
    Calendar,
    Bell,
    Settings,
    LogOut,
    ChevronRight,
    CreditCard,
    Shield,
    Map as MapIcon,
    Layers,
    Activity,
    Clock,
    Users,
    ClipboardCheck,
    FileBadge,
    UserCheck,
    X
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../utils/cn';
import { useAuth } from '../context/AuthContext';

const studentMenu = [
    {
        title: 'UTAMA',
        items: [
            { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        ]
    },
    {
        title: 'AKADEMIK',
        items: [
            { icon: BookOpen, label: 'KRS Online', path: '/krs' },
            { icon: GraduationCap, label: 'KHS & Nilai', path: '/khs' },
            { icon: Calendar, label: 'Jadwal Kuliah', path: '/jadwal' },
        ]
    },
    {
        title: 'KEUANGAN',
        items: [
            { icon: CreditCard, label: 'Tagihan UKT', path: '/tagihan' },
            { icon: FileBadge, label: 'Layanan E-Surat', path: '/e-surat' },
        ]
    },
    {
        title: 'INFORMASI',
        items: [
            { icon: Bell, label: 'Pengumuman', path: '/pengumuman' },
            { icon: UserCircle, label: 'Profil Saya', path: '/profil' },
            { icon: Settings, label: 'Pengaturan', path: '/settings' },
        ]
    }
];

const adminMenu = [
    {
        title: 'UTAMA',
        items: [
            { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        ]
    },
    {
        title: 'DATA MASTER',
        items: [
            { icon: GraduationCap, label: 'Data Mahasiswa', path: '/admin/students' },
            { icon: UserCircle, label: 'Data Pengajar', path: '/admin/lecturers' },
            { icon: Layers, label: 'Unit Jurusan', path: '/admin/departments' },
            { icon: MapIcon, label: 'Program Studi', path: '/admin/majors' },
        ]
    },
    {
        title: 'KEUANGAN',
        items: [
            { icon: CreditCard, label: 'Manajemen UKT', path: '/admin/finance' },
            { icon: FileBadge, label: 'Laporan Keuangan', path: '/admin/reports' },
        ]
    },
    {
        title: 'SISTEM',
        items: [
            { icon: Shield, label: 'Manajemen Pengelola', path: '/admin/managers' },
            { icon: Bell, label: 'Pusat Berita', path: '/admin/announcements' },
            { icon: Settings, label: 'Konfigurasi', path: '/settings' },
        ]
    }
];

const pengelolaMenu = [
    {
        title: 'UTAMA',
        items: [
            { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        ]
    },
    {
        title: 'AKADEMIK',
        items: [
            { icon: BookOpen, label: 'Mata Kuliah', path: '/admin/courses' },
            { icon: Clock, label: 'Tahun Ajaran', path: '/admin/academic-years' },
            { icon: Activity, label: 'Semester Aktif', path: '/admin/semesters' },
            { icon: FileBadge, label: 'Validasi Kelulusan', path: '/admin/graduation-requests' },
            { icon: FileBadge, label: 'Validasi E-Surat', path: '/admin/e-surat-validation' },
            { icon: Shield, label: 'Persetujuan DPA', path: '/admin/dpa-approval' },
            { icon: MapIcon, label: 'Program Studi', path: '/admin/majors' },
        ]
    },
    {
        title: 'KEPEMUDAAN / MHS',
        items: [
            { icon: Users, label: 'Mahasiswa Aktif', path: '/admin/students?status=AKTIF' },
            { icon: GraduationCap, label: 'Mahasiswa Lulus', path: '/admin/students?status=LULUS' },
        ]
    },
    {
        title: 'UMUM',
        items: [
            { icon: Bell, label: 'Pengumuman', path: '/pengumuman' },
            { icon: UserCircle, label: 'Profil Saya', path: '/profil' },
            { icon: Settings, label: 'Pengaturan', path: '/settings' },
        ]
    }
];

const dosenMenu = [
    {
        title: 'UTAMA',
        items: [
            { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        ]
    },
    {
        title: 'AKADEMIK',
        items: [
            { icon: Calendar, label: 'Jadwal Mengajar', path: '/dosen/schedule' },
            { icon: BookOpen, label: 'Matkul Diampu', path: '/dosen/courses' },
            { icon: ClipboardCheck, label: 'Validasi KRS', path: '/dosen/krs-validation' },
            { icon: Shield, label: 'Status DPA', path: '/dosen/dpa-request' },
            { icon: GraduationCap, label: 'Input Nilai', path: '/dosen/grades' },
            { icon: UserCheck, label: 'Data Perwalian', path: '/dosen/mentorship' },
            { icon: FileBadge, label: 'Validasi E-Surat', path: '/admin/e-surat-validation' },
        ]
    },
    {
        title: 'PERSONAL',
        items: [
            { icon: Bell, label: 'Pengumuman', path: '/pengumuman' },
            { icon: UserCircle, label: 'Profil Saya', path: '/profil' },
            { icon: Settings, label: 'Pengaturan', path: '/settings' },
        ]
    }
];

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
    const location = useLocation();
    const { user, logout } = useAuth();

    // Determine menu items based on role
    const role = user?.role?.toUpperCase();
    let menuItems = studentMenu; // Default
    if (role === 'ADMIN') menuItems = adminMenu;
    else if (role === 'DOSEN') menuItems = dosenMenu;
    else if (role === 'PENGELOLA') menuItems = pengelolaMenu;

    return (
        <aside className={cn(
            "w-80 h-screen bg-white border-r border-slate-100 flex flex-col fixed left-0 top-0 z-50 transition-transform duration-300 ease-in-out lg:translate-x-0",
            isOpen ? "translate-x-0" : "-translate-x-full"
        )}>
            <div className="p-8 sm:p-10 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 p-1 bg-white border border-slate-100 rounded-xl flex items-center justify-center shadow-lg shadow-slate-200/50 transform rotate-3 overflow-hidden shrink-0">
                        <img src="/logo-campus.png" alt="GU Logo" className="w-full h-full object-contain" />
                    </div>
                    <div>
                        <h1 className="text-xs sm:text-sm font-black text-slate-900 tracking-tighter leading-none italic uppercase">GRESIK</h1>
                        <p className="text-sm sm:text-base font-black text-primary-600 tracking-tighter italic uppercase leading-none">UNIVERSITY</p>
                        <p className="text-[7px] sm:text-[8px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Cyber Campus</p>
                    </div>
                </div>

                {/* Mobile Close Button */}
                <button
                    onClick={onClose}
                    className="p-2 lg:hidden text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            <nav className="flex-1 px-4 sm:px-6 space-y-6 sm:space-y-8 overflow-y-auto custom-scrollbar pb-10">
                {(menuItems as any).map((section: any) => (
                    <div key={section.title} className="space-y-3">
                        <h3 className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                            {section.title}
                        </h3>
                        <div className="space-y-1">
                            {section.items.map((item: any) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link
                                        key={item.label}
                                        to={item.path}
                                        onClick={() => {
                                            if (window.innerWidth < 1024 && onClose) onClose();
                                        }}
                                        className={cn(
                                            "flex items-center gap-4 px-4 py-3 sm:py-3.5 rounded-2xl transition-all duration-300 group relative",
                                            isActive
                                                ? "bg-indigo-600 text-white shadow-xl shadow-indigo-200"
                                                : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                                        )}
                                    >
                                        {isActive && (
                                            <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-white rounded-r-full" />
                                        )}
                                        <item.icon className={cn(
                                            "w-5 h-5",
                                            isActive ? "text-white" : "text-slate-400 group-hover:text-indigo-600 transition-colors"
                                        )} />
                                        <span className="font-black text-[10px] sm:text-xs uppercase tracking-widest">{item.label}</span>
                                        {!isActive && <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="p-4 sm:p-6">
                <div className="p-4 sm:p-6 bg-slate-50 rounded-[1.5rem] sm:rounded-[2rem] border border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-5">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white flex items-center justify-center overflow-hidden border border-slate-200 shadow-sm relative group shrink-0">
                            <img
                                src={`https://ui-avatars.com/api/?name=${user?.name || user?.role || 'User'}&background=4f46e5&color=fff&bold=true&font-size=0.4`}
                                alt="Avatar"
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] sm:text-xs font-black text-slate-900 truncate uppercase tracking-tight">{user?.name || 'Admin System'}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                <p className="text-[8px] sm:text-[10px] font-bold text-slate-400 truncate uppercase tracking-tighter">
                                    {(user?.role?.toUpperCase()) === 'ADMIN' ? 'SUPER ADMIN' : user?.role || 'PERSONNEL'}
                                </p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full flex items-center justify-center gap-2 sm:gap-3 py-2.5 sm:py-3 px-4 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] text-rose-600 bg-white hover:bg-rose-600 hover:text-white rounded-xl transition-all duration-300 border border-slate-200 hover:border-rose-600 shadow-sm active:scale-95"
                    >
                        <LogOut className="w-4 h-4" />
                        Keluar
                    </button>
                </div>
            </div>
        </aside>
    );
};

