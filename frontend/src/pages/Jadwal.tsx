import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, User, ChevronLeft, ChevronRight, Download, Loader2, BookX } from 'lucide-react';
import api from '../utils/api';

interface ScheduleClass {
    time: string;
    name: string;
    code: string;
    room: string;
    lecturer: string;
    color: string;
}

interface DaySchedule {
    day: string;
    classes: ScheduleClass[];
}

const colorSequence = [
    'bg-blue-500',
    'bg-indigo-500',
    'bg-emerald-500',
    'bg-amber-500',
    'bg-rose-500',
    'bg-violet-500',
    'bg-cyan-500'
];

export const Jadwal = () => {
    const [schedule, setSchedule] = useState<DaySchedule[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchSchedule();
    }, []);

    const fetchSchedule = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/academic/schedule/me');
            const rawData = res.data;

            const days = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];
            const dayLabels = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

            const formatted: DaySchedule[] = dayLabels.map((label, idx) => {
                const dayKey = days[idx];
                const dayClasses = rawData
                    .filter((item: any) => item.day.toUpperCase() === dayKey)
                    .map((item: any, cIdx: number) => ({
                        time: `${item.start_time.substring(0, 5)} - ${item.end_time.substring(0, 5)}`,
                        name: item.course?.name || 'Unknown',
                        code: item.course?.code || '-',
                        room: item.room,
                        lecturer: item.lecturer?.user?.name || 'TBA',
                        color: colorSequence[cIdx % colorSequence.length]
                    }));

                return {
                    day: label,
                    classes: dayClasses
                };
            });

            setSchedule(formatted);
        } catch (err) {
            console.error('Failed to fetch schedule:', err);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                <p className="font-black text-slate-400 uppercase tracking-widest text-xs italic">Memuat Jadwal Perkuliahan...</p>
            </div>
        );
    }

    const totalClasses = schedule.reduce((acc, curr) => acc + curr.classes.length, 0);

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Header Section */}
            <section className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic leading-none">Jadwal Perkuliahan</h2>
                    <p className="text-slate-500 mt-3 font-bold uppercase tracking-widest text-[10px]">
                        Semester Ganjil 2025/2026 - Universitas Gresik
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                        <ChevronLeft className="w-5 h-5 text-slate-600" />
                    </button>
                    <div className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 shadow-sm">
                        Minggu Ini
                    </div>
                    <button className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                        <ChevronRight className="w-5 h-5 text-slate-600" />
                    </button>
                    <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/30 active:scale-95 ml-2">
                        <Download className="w-4 h-4" />
                        Cetak Jadwal
                    </button>
                </div>
            </section>

            {totalClasses === 0 ? (
                <div className="bg-white rounded-[3.5rem] p-20 border border-slate-100 flex flex-col items-center text-center space-y-6">
                    <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 border-2 border-dashed border-slate-100">
                        <BookX className="w-12 h-12" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-slate-900 uppercase italic">Belum Ada Jadwal</h3>
                        <p className="text-slate-400 font-medium max-w-md mx-auto mt-2">
                            Sepertinya Anda belum melakukan pengisian KRS atau KRS Anda belum diverifikasi oleh Dosen Wali.
                        </p>
                    </div>
                    <button
                        onClick={() => window.location.href = '/krs'}
                        className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all"
                    >
                        Ke Pengisian KRS
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                    {schedule.map((dayPlan, idx) => (
                        <div key={dayPlan.day} className="space-y-4">
                            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                                <span className="font-black text-slate-900 uppercase tracking-widest text-[10px]">{dayPlan.day}</span>
                                <span className="w-6 h-6 bg-slate-50 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-400">
                                    {dayPlan.classes.length}
                                </span>
                            </div>

                            <div className="space-y-4">
                                {dayPlan.classes.length > 0 ? (
                                    dayPlan.classes.map((cls, cIdx) => (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: (idx * 0.05) + (cIdx * 0.05) }}
                                            key={`${cls.code}-${cIdx}`}
                                            className="group relative bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 overflow-hidden"
                                        >
                                            <div className={`absolute top-0 left-0 w-2 h-full ${cls.color}`}></div>

                                            <div className="space-y-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[8px] font-black uppercase tracking-widest">{cls.code}</span>
                                                </div>
                                                <h4 className="font-black text-slate-800 uppercase italic tracking-tight leading-tight group-hover:text-indigo-600 transition-colors">{cls.name}</h4>

                                                <div className="space-y-2 pt-2 border-t border-slate-50">
                                                    <div className="flex items-center gap-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                                        <Clock className="w-3.5 h-3.5 text-indigo-500" />
                                                        {cls.time}
                                                    </div>
                                                    <div className="flex items-center gap-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                                        <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                                                        {cls.room}
                                                    </div>
                                                    <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                        <User className="w-3.5 h-3.5 text-slate-300" />
                                                        <span className="truncate">{cls.lecturer}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="h-24 border-2 border-dashed border-slate-50 rounded-[2rem] flex items-center justify-center">
                                        <p className="text-[10px] font-black text-slate-200 uppercase tracking-widest">Kosong</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Footer Info */}
            <div className="bg-slate-900 text-white p-10 rounded-[3rem] flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="p-4 bg-white/10 rounded-[1.5rem] backdrop-blur-md">
                    <Calendar className="w-8 h-8 text-indigo-400" />
                </div>
                <div className="flex-1">
                    <h4 className="font-black uppercase italic text-lg tracking-tight">Informasi Perubahan Jadwal</h4>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed font-medium uppercase tracking-widest">
                        Jadwal di atas adalah jadwal reguler. Jika terdapat jadwal pengganti atau kuliah tambahan,
                        dosen pengampu akan memberikan notifikasi melalui menu <b className="text-white">Pengumuman</b> atau grup koordinasi mahasiswa.
                    </p>
                </div>
            </div>
        </div>
    );
};
