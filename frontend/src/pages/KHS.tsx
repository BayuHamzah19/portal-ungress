import { useState, useEffect } from 'react';

import { Award, FileText, Download, TrendingUp, Loader2, BookOpen } from 'lucide-react';
import api from '../utils/api';

const gradeToPoint = (grade: string | null): number => {
    if (!grade) return 0;
    const g = grade.toUpperCase();
    if (g === 'A') return 4.0;
    if (g === 'A-') return 3.7;
    if (g === 'B+') return 3.3;
    if (g === 'B') return 3.0;
    if (g === 'B-') return 2.7;
    if (g === 'C+') return 2.3;
    if (g === 'C') return 2.0;
    if (g === 'D') return 1.0;
    return 0;
};

export const KHS = () => {
    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchGrades();
    }, []);

    const fetchGrades = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/academic/grades/me');
            setEnrollments(res.data);
        } catch (err) {
            console.error('Failed to fetch grades:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // Group by semester
    const groupedBySemester = enrollments.reduce((acc: any, curr: any) => {
        const sem = curr.schedule?.course?.semester || 1;
        if (!acc[sem]) acc[sem] = [];
        acc[sem].push(curr);
        return acc;
    }, {});

    const semesters = Object.keys(groupedBySemester).sort((a, b) => parseInt(b) - parseInt(a));

    const calculateGPA = (items: any[]) => {
        let totalPoints = 0;
        let totalSks = 0;
        items.forEach(item => {
            const sks = item.schedule?.course?.sks || 0;
            const point = gradeToPoint(item.grade);
            if (item.grade) { // Only count if graded
                totalPoints += point * sks;
                totalSks += sks;
            }
        });
        return totalSks > 0 ? (totalPoints / totalSks).toFixed(2) : "0.00";
    };

    const totalCalculatedSks = enrollments.reduce((sum, e) => sum + (e.schedule?.course?.sks || 0), 0);
    const overallGPA = calculateGPA(enrollments);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="w-12 h-12 text-primary-600 animate-spin" />
                <p className="font-black text-slate-400 uppercase tracking-widest text-xs italic">Menyusun Laporan Nilai...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-7xl mx-auto pb-20">
            {/* GPA Banner */}
            <section className="bg-gradient-to-br from-primary-700 via-indigo-800 to-indigo-950 rounded-[3.5rem] p-10 md:p-16 text-white relative overflow-hidden shadow-2xl shadow-primary-900/20">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/10 rounded-full blur-[120px] -mr-32 -mt-32"></div>
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-8">
                        <div className="inline-flex items-center gap-3 px-6 py-2.5 bg-white/10 backdrop-blur-xl rounded-full border border-white/20">
                            <Award className="w-5 h-5 text-amber-400" />
                            <span className="text-[10px] font-black tracking-[0.2em] uppercase">Akademik Portal • UNGRES</span>
                        </div>
                        <h2 className="text-5xl md:text-6xl font-black leading-none uppercase italic tracking-tighter">Capaian Hasil <br />Studi Akademik.</h2>
                        <div className="flex flex-wrap gap-4">
                            <button className="px-8 py-4 bg-white text-primary-950 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl flex items-center gap-3 hover:scale-105 transition-all active:scale-95 group">
                                <Download className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
                                Cetak Transkrip
                            </button>
                            <button className="px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white/20 transition-all">
                                Lihat Riwayat
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] group hover:bg-white hover:text-primary-950 transition-all duration-500">
                            <p className="text-[10px] font-black uppercase tracking-widest mb-4 opacity-60">IPK Kumulatif</p>
                            <div className="flex items-end gap-3">
                                <h3 className="text-5xl font-black italic">{overallGPA}</h3>
                                <TrendingUp className="w-8 h-8 text-emerald-400 mb-1" />
                            </div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] group hover:bg-white hover:text-primary-950 transition-all duration-500">
                            <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-60">Total SKS</p>
                            <h3 className="text-5xl font-black italic">{totalCalculatedSks}</h3>
                        </div>
                        <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] group hover:bg-white hover:text-primary-950 transition-all duration-500">
                            <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-60">Status</p>
                            <h3 className="text-2xl font-black uppercase italic tracking-tight">AKTIF</h3>
                        </div>
                        <div className="bg-white/10 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] group hover:bg-white hover:text-primary-950 transition-all duration-500">
                            <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-60">Tahun</p>
                            <h3 className="text-2xl font-black italic">2025/1</h3>
                        </div>
                    </div>
                </div>
            </section>

            {enrollments.length === 0 ? (
                <div className="bg-white rounded-[3.5rem] p-24 text-center border border-slate-100 shadow-xl shadow-slate-200/50 space-y-8">
                    <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto text-slate-200 border-2 border-dashed border-slate-200">
                        <BookOpen className="w-12 h-12" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-slate-900 uppercase italic">Belum Ada Data Nilai</h3>
                        <p className="text-slate-400 font-medium max-w-sm mx-auto mt-4 leading-relaxed">
                            Data KHS Anda akan muncul di sini setelah Anda menyelesaikan perkuliahan dan Dosen telah menginputkan nilai akhir.
                        </p>
                    </div>
                    <button
                        onClick={() => window.location.href = '/krs'}
                        className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary-600 transition-all"
                    >
                        Ke Pengisian KRS
                    </button>
                </div>
            ) : (
                <div className="space-y-12">
                    {/* Multi-semester view */}
                    {semesters.map((sem) => (
                        <div key={sem} className="space-y-6">
                            <div className="flex items-center gap-6 px-4">
                                <h3 className="text-2xl font-black text-slate-900 uppercase italic">Semester {sem}</h3>
                                <div className="h-px flex-1 bg-slate-100"></div>
                                <div className="px-5 py-2 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                                    IPS: {calculateGPA(groupedBySemester[sem])}
                                </div>
                            </div>

                            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-slate-50/50">
                                                <th className="px-10 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Kode MBKM</th>
                                                <th className="px-10 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Mata Kuliah Dasar / Inti</th>
                                                <th className="px-10 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">SKS</th>
                                                <th className="px-10 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Mutu</th>
                                                <th className="px-10 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Bobot</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50">
                                            {groupedBySemester[sem].map((item: any) => (
                                                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                                                    <td className="px-10 py-6">
                                                        <span className="px-3 py-1 bg-slate-100 text-[10px] font-black text-slate-500 rounded-full uppercase tracking-tighter">
                                                            {item.schedule?.course?.code}
                                                        </span>
                                                    </td>
                                                    <td className="px-10 py-6">
                                                        <p className="font-black text-slate-800 uppercase italic group-hover:text-primary-600 transition-colors">
                                                            {item.schedule?.course?.name}
                                                        </p>
                                                    </td>
                                                    <td className="px-10 py-6 text-center font-black text-slate-600 italic">
                                                        {item.schedule?.course?.sks}
                                                    </td>
                                                    <td className="px-10 py-6 text-center">
                                                        {item.grade ? (
                                                            <span className={`inline-flex items-center justify-center w-12 h-12 rounded-[1.25rem] font-black text-sm shadow-sm ${item.grade.startsWith('A') ? 'bg-emerald-600 text-white' : 'bg-primary-600 text-white'
                                                                }`}>
                                                                {item.grade}
                                                            </span>
                                                        ) : (
                                                            <span className="text-[10px] font-black text-slate-300 uppercase italic">Belum Ada</span>
                                                        )}
                                                    </td>
                                                    <td className="px-10 py-6 text-center font-black text-slate-900 italic">
                                                        {item.grade ? gradeToPoint(item.grade).toFixed(1) : '-'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {enrollments.length > 0 && (
                <div className="bg-slate-900 rounded-[3.5rem] p-12 text-white relative overflow-hidden flex flex-col md:flex-row items-center gap-10">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-primary-600/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
                    <div className="w-20 h-20 bg-white/10 rounded-[1.5rem] flex items-center justify-center backdrop-blur-xl">
                        <FileText className="w-10 h-10 text-primary-400" />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h4 className="text-xl font-black uppercase italic tracking-tight">Keterangan Validasi Nilai</h4>
                        <p className="text-xs text-slate-400 mt-4 leading-relaxed font-bold uppercase tracking-widest">
                            Nilai yang tertera adalah nilai hasil evaluasi akhir yang telah divalidasi oleh Biro Administrasi Akademik (BAA).
                            Jika terdapat ketidaksesuaian, silahkan hubungi dosen pengampu mata kuliah terkait dalam masa sanggah.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};
