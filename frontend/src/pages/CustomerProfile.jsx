import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Save, ShieldCheck, CheckCircle2, Sprout } from 'lucide-react';

export default function CustomerProfile({ currentUser, onUpdateProfile }) {
  const [fullName, setFullName] = useState(currentUser?.fullName || 'Petani Subur Mandiri');
  const [email] = useState(currentUser?.email || 'petani.subur@gmail.com');
  const [phoneNumber, setPhoneNumber] = useState(currentUser?.phoneNumber || '081234567890');
  const [address, setAddress] = useState(currentUser?.address || 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi');
  const [city, setCity] = useState(currentUser?.city || 'Jambi');
  const [cropFocus, setCropFocus] = useState('Padi Sawah & Bawang Merah');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      const updated = {
        ...currentUser,
        fullName,
        phoneNumber,
        address,
        city,
        cropFocus,
      };
      await onUpdateProfile(updated);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch {
      // Error ditangani oleh notifikasi global di App.jsx
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#ded7c8] shadow-card space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-agro-50 text-agro-800 border border-agro-200">
          <ShieldCheck className="w-3.5 h-3.5 text-agro-700" />
          <span>Profil Mitra Petani & Titik Distribusi Lahan</span>
        </div>
        <h1 className="font-serif text-2xl font-bold text-agro-950 mt-1">Identitas Mitra & Domisili Tani</h1>
        <p className="text-xs text-earth-600">
          Perbarui informasi kontak dan lokasi pengantaran armada mobil operasional kantor cabang.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-lg bg-agro-50 border border-agro-200 flex items-center gap-3 text-agro-900 text-xs font-semibold animate-in fade-in duration-150">
          <CheckCircle2 className="w-5 h-5 text-agro-600 shrink-0" />
          <span>Data profil dan domisili pengiriman lahan berhasil disimpan dan diperbarui!</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-xl border border-[#ded7c8] shadow-card space-y-5">
        
        {/* Full Name */}
        <div>
          <label className="block text-xs font-mono font-bold text-earth-700 uppercase mb-1.5">
            Nama Lengkap / Ketua Kelompok Tani *
          </label>
          <div className="relative">
            <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#ded7c8] text-xs focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 font-medium"
            />
          </div>
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono font-bold text-earth-700 uppercase mb-1.5">
              Alamat Email (Akun Utama)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-400" />
              <input
                type="email"
                disabled
                value={email}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#ded7c8] text-xs bg-earth-100/60 text-earth-500 font-mono cursor-not-allowed"
              />
            </div>
            <span className="text-[10px] text-earth-500 mt-1 block">Email terikat otentikasi login akun resmi.</span>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-earth-700 uppercase mb-1.5">
              Nomor WhatsApp / Telepon Aktif *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#ded7c8] text-xs focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Alamat Pengiriman Lahan */}
        <div>
          <label className="block text-xs font-mono font-bold text-earth-700 uppercase mb-1.5">
            Alamat Domisili / Titik Antar Lahan Tani *
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 absolute left-3.5 top-3 text-earth-500" />
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#ded7c8] text-xs focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 leading-relaxed font-medium"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono font-bold text-earth-700 uppercase mb-1.5">
              Kabupaten / Kota *
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-[#ded7c8] text-xs focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-earth-700 uppercase mb-1.5">
              Komoditas / Fokus Budidaya Tani
            </label>
            <div className="relative">
              <Sprout className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
              <input
                type="text"
                value={cropFocus}
                onChange={(e) => setCropFocus(e.target.value)}
                placeholder="Contoh: Padi Sawah, Cabai, Jagung"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#ded7c8] text-xs focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 font-medium"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#f0ede6] flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-agro-700 hover:bg-agro-800 text-white font-bold text-xs shadow-card transition-all touch-press"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Perubahan Data</span>
          </button>
        </div>

      </form>

    </div>
  );
}
