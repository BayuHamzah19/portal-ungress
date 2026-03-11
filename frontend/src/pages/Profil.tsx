import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Briefcase, GraduationCap, Shield, Camera, Edit3, Loader2, Building2, X, Save } from 'lucide-react';
import api from '../utils/api';
import { Modal } from '../components/ui/Modal';

export const Profil = () => {
    const [personalData, setPersonalData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const [editForm, setEditForm] = useState({
        phone: '',
        address: '',
        personal_email: ''
    });

    const fetchProfile = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/auth/profile');
            setPersonalData(res.data);
            setEditForm({
                phone: res.data.phone || '',
                address: res.data.address || '',
                personal_email: res.data.personal_email || ''
            });
        } catch (err) {
            console.error('Failed to fetch profile:', err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await api.patch('/auth/profile', editForm);
            setIsEditModalOpen(false);
            fetchProfile();
        } catch (err) {
            alert('Gagal memperbarui profil.');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return (
        <div className="flex flex-col items-center justify-center py-40">
            <Loader2 className="w-12 h-12 animate-spin text-primary-500 mb-4" />
            <p className="font-bold text-slate-400 font-black uppercase tracking-tighter">Memuat profil...</p>
        </div>
    );

    if (!personalData) return null;

    const isStudent = personalData.role === 'MAHASISWA';

    const academicItems = [
        { label: 'Fakultas', value: personalData.faculty, icon: Building2 },
        { label: 'Program Studi', value: personalData.department, icon: Briefcase },
    ];

    if (isStudent) {
        academicItems.push(
            { label: 'Tahun Masuk', value: personalData.admission_year, icon: User },
            { label: 'Semester Saat Ini', value: 'V (Ganjil)', icon: GraduationCap }
        );
    } else {
        academicItems.push(
            { label: 'Jabatan', value: personalData.status || 'Staff Akademik', icon: Shield },
            { label: 'Email Institusi', value: personalData.email, icon: Mail }
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-20">
            {/* Profile Banner */}
            <section className="bg-white rounded-[3rem] p-8 md:p-12 border border-slate-100 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/5 rounded-full blur-3xl -mr-32 -mt-32"></div>

                <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                    <div className="relative group">
                        <div className="w-40 h-40 rounded-[2.5rem] bg-slate-100 border-4 border-white shadow-2xl overflow-hidden">
                            <img
                                src={`https://ui-avatars.com/api/?name=${personalData.name}&background=3b82f6&color=fff&size=200`}
                                alt="Profile"
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <button className="absolute -bottom-2 -right-2 p-3 bg-primary-600 text-white rounded-2xl shadow-lg hover:scale-110 active:scale-95 transition-all">
                            <Camera className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="text-center md:text-left space-y-4">
                        <div>
                            <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider border mb-2 inline-block ${isStudent ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                                }`}>
                                {personalData.status || personalData.role}
                            </span>
                            <h2 className="text-4xl font-black text-slate-800 tracking-tight">{personalData.name}</h2>
                            <p className="text-lg font-bold text-slate-400 mt-1 uppercase tracking-widest">
                                {isStudent ? personalData.nim : (personalData.nidn || personalData.role)}
                            </p>
                        </div>

                        <div className="flex flex-wrap justify-center md:justify-start gap-4">
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-500 bg-slate-50 px-4 py-2 rounded-xl">
                                <Mail className="w-4 h-4 text-primary-500" />
                                {personalData.email}
                            </div>
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-500 bg-slate-50 px-4 py-2 rounded-xl">
                                <Phone className="w-4 h-4 text-primary-500" />
                                {personalData.phone || '-'}
                            </div>
                        </div>
                    </div>

                    <div className="md:ml-auto">
                        <button
                            onClick={() => setIsEditModalOpen(true)}
                            className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 font-black text-sm rounded-2xl shadow-sm hover:shadow-md hover:bg-slate-50 transition-all active:scale-95"
                        >
                            <Edit3 className="w-4 h-4" />
                            Edit Profil
                        </button>
                    </div>
                </div>
            </section>

            {/* Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Academic Details */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6"
                >
                    <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                        {isStudent ? (
                            <>
                                <GraduationCap className="w-6 h-6 text-primary-600" />
                                Detail Akademik
                            </>
                        ) : (
                            <>
                                <Shield className="w-6 h-6 text-primary-600" />
                                Informasi Jabatan
                            </>
                        )}
                    </h3>
                    <div className="space-y-4">
                        {academicItems.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-5 p-4 bg-slate-50/50 rounded-2xl hover:bg-slate-50 transition-colors">
                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-primary-600">
                                    <item.icon className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{item.label}</p>
                                    <p className="font-bold text-slate-700 leading-none">{item.value || '-'}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Contact info */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6"
                >
                    <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                        <MapPin className="w-6 h-6 text-primary-600" />
                        Informasi Pribadi
                    </h3>
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-1">Email Institusi</p>
                            <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl font-bold text-slate-700 italic">
                                {personalData.email}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-1">Nomor WhatsApp</p>
                            <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl font-bold text-slate-700">
                                {personalData.phone || '-'}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-1">Alamat Domisili</p>
                            <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl font-bold text-slate-700 leading-relaxed">
                                {personalData.address || '-'}
                            </div>
                        </div>
                        {isStudent && (
                            <div className="space-y-2">
                                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-1">Email Pribadi</p>
                                <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl font-bold text-slate-700">
                                    {personalData.personal_email || '-'}
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Digital Signature for Non-Students */}
                {!isStudent && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6 md:col-span-2"
                    >
                        <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                            <Edit3 className="w-6 h-6 text-primary-600" />
                            Tanda Tangan Digital
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center border-2 border-dashed border-slate-100 rounded-[2rem] p-8">
                            <div className="space-y-4">
                                <p className="text-sm font-medium text-slate-500">
                                    Upload tanda tangan Anda dalam format PNG transparan untuk digunakan pada sistem e-signature surat mahasiswa.
                                </p>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-black text-sm rounded-2xl shadow-lg shadow-primary-500/30 hover:bg-primary-700 cursor-pointer transition-all active:scale-95">
                                        <Camera className="w-5 h-5" />
                                        Upload TTD
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="image/png"
                                            onChange={async (e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    const formData = new FormData();
                                                    formData.append('signature', file);
                                                    try {
                                                        await api.post('/auth/signature', formData);
                                                        fetchProfile();
                                                        alert('Tanda tangan berhasil diunggah!');
                                                    } catch (err: any) {
                                                        const errorMsg = err.response?.data?.message || 'Gagal mengunggah tanda tangan.';
                                                        alert(errorMsg);
                                                    }
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                            <div className="flex justify-center">
                                <div className="w-64 h-32 bg-slate-50 border-2 border-slate-100 rounded-2xl flex items-center justify-center overflow-hidden relative group">
                                    {personalData.signature_url ? (
                                        <img
                                            src={personalData.signature_url}
                                            alt="E-Signature"
                                            className="max-w-full max-h-full object-contain p-4"
                                        />
                                    ) : (
                                        <span className="text-slate-300 font-black uppercase text-[10px] tracking-widest text-center px-8">BELUM ADA TANDA TANGAN</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Edit Modal */}
            <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Profil">
                <div className="p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 tracking-tight italic">PERBARUI PROFIL</h2>
                            <p className="text-slate-500 text-sm font-medium">Perbarui informasi kontak dan alamat aktif Anda.</p>
                        </div>
                        <button
                            onClick={() => setIsEditModalOpen(false)}
                            className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
                        >
                            <X className="w-6 h-6 text-slate-400" />
                        </button>
                    </div>

                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-1">Nomor WhatsApp</label>
                            <div className="relative group">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                                <input
                                    type="text"
                                    value={editForm.phone}
                                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-bold text-slate-700"
                                    placeholder="Contoh: 08123456789"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-1">Alamat Domisili</label>
                            <div className="relative group">
                                <MapPin className="absolute left-4 top-4 w-5 h-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                                <textarea
                                    value={editForm.address}
                                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                                    rows={3}
                                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-bold text-slate-700 resize-none"
                                    placeholder="Masukkan alamat lengkap Anda..."
                                />
                            </div>
                        </div>

                        {isStudent && (
                            <div className="space-y-2">
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest pl-1">Email Pribadi</label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                                    <input
                                        type="email"
                                        value={editForm.personal_email}
                                        onChange={(e) => setEditForm({ ...editForm, personal_email: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all font-bold text-slate-700"
                                        placeholder="email@pribadi.com"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="pt-4 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setIsEditModalOpen(false)}
                                className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-all active:scale-95"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="flex-1 py-4 bg-primary-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isSaving ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        <Save className="w-5 h-5" />
                                        Simpan Perubahan
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </Modal>
        </div>
    );
};


