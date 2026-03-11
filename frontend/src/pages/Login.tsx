import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Mail,
    Lock,
    ArrowRight,
    ShieldCheck,
    Loader2
} from 'lucide-react';
import api from '../utils/api';

export const Login = () => {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const { login: authLogin } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/login', { login, password });
            const { access_token, user } = response.data;

            if (!access_token || !user) {
                throw new Error('Server mengirimkan data yang tidak valid.');
            }

            authLogin(user, access_token);
            navigate('/');
        } catch (err: any) {
            console.error('Login failed:', err);
            setError(err.response?.data?.message || 'Email atau password salah. Silahkan coba lagi.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center p-4 lg:p-6 overflow-hidden bg-slate-900">
            {/* Real Background Image */}
            <div className="absolute inset-0 z-0">
                <img
                    src="/login-bg.jpg"
                    alt="Campus"
                    className="w-full h-full object-cover opacity-50 scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-900/50"></div>
                <div className="absolute inset-0 bg-primary-900/20 backdrop-blur-[2px]"></div>
            </div>

            {/* Abstract Background Shapes */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-[1]">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-500/10 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }}></div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-2 bg-white/95 backdrop-blur-xl rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] overflow-hidden relative z-10 border border-white/20"
            >
                {/* Left Side: Branding/Visual */}
                <div className="hidden lg:flex flex-col justify-between p-12 bg-slate-900 text-white relative">
                    <div className="absolute inset-0 opacity-20 pointer-events-none">
                        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
                                    <circle cx="2" cy="2" r="1" fill="white" />
                                </pattern>
                            </defs>
                            <rect width="100%" height="100%" fill="url(#dots)" />
                        </svg>
                    </div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-16">
                            <div className="w-16 h-16 p-2 bg-white rounded-2xl flex items-center justify-center shadow-2xl transform rotate-3 overflow-hidden ring-4 ring-white/10">
                                <img src="/logo-campus.png" alt="GU Logo" className="w-full h-full object-contain" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black tracking-tighter italic uppercase text-white leading-none">GRESIK</h1>
                                <p className="text-xl font-black tracking-tighter italic uppercase text-primary-400 -mt-1 leading-none">UNIVERSITY</p>
                                <p className="text-[9px] text-white/50 font-black tracking-[0.3em] uppercase mt-2">CYBER CAMPUS PORTAL</p>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <h2 className="text-5xl font-black leading-[1.1] italic tracking-tight">
                                Gerbang Digital <br />
                                <span className="bg-gradient-to-r from-primary-400 to-indigo-400 bg-clip-text text-transparent italic">
                                    Akademik Unggul.
                                </span>
                            </h2>
                            <p className="text-slate-300 max-w-sm leading-relaxed font-medium text-lg">
                                Selamat datang di ekosistem digital Universitas Gresik. Kelola masa depan akademik Anda hari ini.
                            </p>
                        </div>
                    </div>

                    <div className="relative z-10 space-y-4">
                        <div className="flex items-center gap-4 p-5 bg-white/5 backdrop-blur-md rounded-[2rem] border border-white/10 shadow-inner">
                            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <p className="text-[11px] font-bold text-slate-300 leading-snug">Data Anda terlindungi oleh sistem enkripsi tingkat tinggi universitas.</p>
                        </div>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest pl-2">© 2026 GRESIK UNIVERSITY CYBER CAMPUS</p>
                    </div>
                </div>

                {/* Right Side: Login Form */}
                <div className="p-10 lg:p-20 flex flex-col justify-center bg-white">
                    <div className="mb-12">
                        <h3 className="text-4xl font-black text-slate-900 tracking-tight italic uppercase">Sign In</h3>
                        <p className="text-slate-500 mt-2 font-bold uppercase text-xs tracking-widest">Akses Portal Civitas Akademika</p>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="mb-8 p-5 bg-rose-50 border border-rose-100 rounded-[1.5rem] text-rose-600 text-sm font-black flex items-center gap-4 shadow-sm"
                        >
                            <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse shadow-[0_0_12px_rgba(244,63,94,0.5)]"></div>
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-8">
                        <div className="space-y-3">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Email / NIM / Username</label>
                            <div className="relative group">
                                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600 transition-colors pointer-events-none">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <input
                                    type="text"
                                    value={login}
                                    onChange={(e) => setLogin(e.target.value)}
                                    placeholder="yourid@gucyber.ac.id"
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] py-4.5 pl-14 pr-6 outline-none focus:border-primary-500/50 focus:bg-white focus:ring-4 focus:ring-primary-500/5 transition-all font-bold text-slate-800"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center px-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Password</label>
                                <a href="#" className="text-[10px] font-black text-primary-600 hover:text-primary-700 transition-colors uppercase tracking-widest">Lupa?</a>
                            </div>
                            <div className="relative group">
                                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600 transition-colors pointer-events-none">
                                    <Lock className="w-5 h-5" />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] py-4.5 pl-14 pr-6 outline-none focus:border-primary-500/50 focus:bg-white focus:ring-4 focus:ring-primary-500/5 transition-all font-bold text-slate-800"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 ml-2">
                            <input type="checkbox" id="remember" className="w-5 h-5 rounded-lg border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer transition-all" />
                            <label htmlFor="remember" className="text-xs font-black text-slate-500 cursor-pointer uppercase tracking-widest">Simpan Sesi Saya</label>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-slate-900 group hover:bg-primary-600 disabled:bg-slate-400 text-white font-black py-5 rounded-[1.5rem] shadow-2xl shadow-slate-900/20 flex items-center justify-center gap-4 transition-all active:scale-[0.98] relative overflow-hidden"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                    <span className="uppercase tracking-[0.2em] text-xs">Authenticating...</span>
                                </>
                            ) : (
                                <>
                                    <span className="uppercase tracking-[0.2em] text-xs">Login Ke Portal</span>
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-12 text-center">
                        <p className="text-[10px] font-black text-slate-400 leading-relaxed uppercase tracking-widest">
                            Kesulitan Masuk? <br />
                            <span className="text-primary-600 hover:text-primary-700 cursor-pointer transition-colors">Hubungi Helpdesk Universitas</span>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
