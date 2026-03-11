import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Calendar as CalendarIcon,
    Clock,
    MapPin
} from 'lucide-react';
import api from '../../utils/api';

export const Schedule = () => {
    const [schedules, setSchedules] = useState<any[]>([]);
    const [isFetching, setIsFetching] = useState(true);

    useEffect(() => {
        const fetchSchedule = async () => {
            try {
                const res = await api.get('/academic/schedule/me');
                setSchedules(res.data);
            } catch (err) {
                console.error('Failed to fetch schedules:', err);
            } finally {
                setIsFetching(false);
            }
        };
        fetchSchedule();
    }, []);

    const days = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU', 'MINGGU'];
    const filteredSchedules = (day: string) => schedules.filter(s => s.day.toUpperCase() === day);

    return (
        <div className="space-y-8 pb-12">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-slate-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[120px] translate-x-1/2 -translate-y-1/2 rotate-45"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div>
                        <h2 className="text-4xl font-black tracking-tight uppercase italic leading-none">Jadwal Mengajar</h2>
                        <p className="text-slate-400 font-bold mt-4 uppercase tracking-[0.3em] text-[10px] opacity-80">Agenda Perkuliahan Tatap Muka & Online • Semester Ganjil</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Hari Ini</p>
                            <p className="text-xl font-black text-white uppercase italic">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                        </div>
                        <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 shadow-xl">
                            <CalendarIcon className="w-8 h-8 text-indigo-400" />
                        </div>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
                {days.map((day, idx) => {
                    const daySchedules = filteredSchedules(day);
                    return (
                        <div key={day} className="flex flex-col gap-4">
                            <div className="px-6 py-4 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{day}</span>
                                <div className={`w-2 h-2 rounded-full ${daySchedules.length > 0 ? 'bg-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-slate-200'}`}></div>
                            </div>

                            <div className="space-y-4">
                                {isFetching ? (
                                    Array(2).fill(0).map((_, itemIdx) => (
                                        <div key={itemIdx} className="h-32 bg-slate-100 rounded-[2rem] animate-pulse"></div>
                                    ))
                                ) : daySchedules.map((item, sIdx) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: idx * 0.05 + sIdx * 0.1 }}
                                        className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-md hover:shadow-xl hover:border-indigo-500/20 transition-all group relative overflow-hidden"
                                    >
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full translate-x-1/2 -translate-y-1/2 group-hover:scale-150 transition-transform duration-500"></div>

                                        <div className="relative z-10">
                                            <div className="flex items-center gap-2 mb-4">
                                                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[8px] font-black uppercase tracking-widest border border-indigo-100">
                                                    {item.course?.code}
                                                </span>
                                            </div>
                                            <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight leading-tight mb-4 group-hover:text-indigo-600 transition-colors line-clamp-2">
                                                {item.course?.name}
                                            </h4>

                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2 text-slate-400">
                                                    <Clock className="w-3 h-3" />
                                                    <span className="text-[10px] font-black uppercase tracking-tighter">{item.start_time} - {item.end_time}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-slate-400">
                                                    <MapPin className="w-3 h-3" />
                                                    <span className="text-[10px] font-black uppercase tracking-tighter">{item.room}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                                {!isFetching && daySchedules.length === 0 && (
                                    <div className="px-6 py-10 rounded-[2rem] border border-dashed border-slate-100 flex items-center justify-center">
                                        <p className="text-[9px] font-bold text-slate-300 uppercase italic tracking-widest">Kosong</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
