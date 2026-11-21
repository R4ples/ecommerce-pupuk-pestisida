import React, { useState } from 'react';
import { 
  User, 
  Users, 
  Mail, 
  Lock, 
  Phone, 
  MapPin, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Sprout, 
  Layers, 
  ShieldCheck, 
  Eye, 
  EyeOff,
  Check,
  Building
} from 'lucide-react';
import CompanyLogo from '../components/CompanyLogo';
import { saveNewUser, findUserByEmail } from '../utils/storage';

export default function RegisterPage({ onRegisterSuccess, onNavigateToLogin, onNavigateToHome }) {
  const [fullName, setFullName] = useState('');
  const [groupName, setGroupName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [primaryCommodity, setPrimaryCommodity] = useState('Padi Sawah & Palawija');
  const [landArea, setLandArea] = useState('2.0 Ha');
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [registeredUserResult, setRegisteredUserResult] = useState(null);

  // Helper kalkulasi kekuatan kata sandi
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd) || /[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 1) return { score: 1, label: 'Lemah', color: 'bg-pesticide-500 text-pesticide-700' };
    if (score === 2) return { score: 2, label: 'Cukup', color: 'bg-harvest-500 text-harvest-700' };
    return { score: 3, label: 'Kuat', color: 'bg-agro-600 text-agro-800' };
  };

  const pwdStrength = getPasswordStrength(password);

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (fullName.trim().length < 3) {
      setErrorMsg('Nama lengkap minimal 3 karakter.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg('Format alamat email tidak valid (contoh: petani@gmail.com).');
      return;
    }

    const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Nomor WhatsApp / telepon minimal 10 digit angka aktif.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok dengan kata sandi baru.');
      return;
    }

    if (!address.trim() || !city.trim()) {
      setErrorMsg('Harap lengkapi alamat lengkap lahan dan kota/kabupaten.');
      return;
    }

    if (!agreeTerms) {
      setErrorMsg('Anda harus menyetujui pernyataan keabsahan data kemitraan.');
      return;
    }

    // Cek duplikasi email
    const existing = findUserByEmail(email);
    if (existing) {
      setErrorMsg('Alamat email sudah terdaftar dalam sistem. Silakan gunakan email lain atau langsung masuk.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      const result = saveNewUser({
        fullName: fullName.trim(),
        groupName: groupName.trim() || 'Mitra Mandiri',
        email: email.trim().toLowerCase(),
        phoneNumber: cleanPhone,
        password,
        address: address.trim(),
        city: city.trim(),
        primaryCommodity,
        landArea,
        role: 'Pelanggan',
        status: 'VERIFIED',
      });

      if (!result.success) {
        setErrorMsg(result.message);
        return;
      }

      // Beritahu parent (App.jsx) segera agar database Admin dan Kepala Cabang langsung tersinkronisasi
      if (onRegisterSuccess) {
        onRegisterSuccess(result.user, false);
      }

      setRegisteredUserResult(result.user);
    }, 600);
  };

  const handleProceedToLogin = () => {
    if (registeredUserResult && onRegisterSuccess) {
      onRegisterSuccess(registeredUserResult, true);
    } else {
      onNavigateToLogin();
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-[#faf8f5] py-10">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-card border border-[#ded7c8] p-6 sm:p-8 space-y-6">
        
        {/* Header Identitas Perusahaan */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-14 h-14 rounded-lg bg-agro-50 border border-agro-200 p-1 items-center justify-center shadow-subtle">
            <CompanyLogo className="w-full h-full" alt="PT Cahya Agro Niaga Tumbuh Indah Kurnia" />
          </div>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-agro-950 mt-1">
              Daftar Akun Mitra Tani & Pembeli Produk
            </h1>
            <p className="text-xs text-earth-600 font-medium max-w-md mx-auto mt-1 leading-relaxed">
              PT Cahya Agro Niaga Tumbuh Indah Kurnia • Distributor Resmi Pupuk & Pestisida Kementan RI
            </p>
          </div>
        </div>

        {/* Notifikasi Error */}
        {errorMsg && (
          <div className="p-3.5 rounded-lg bg-pesticide-50 border border-pesticide-300 text-pesticide-900 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-pesticide-700" />
            <span className="leading-relaxed font-medium">{errorMsg}</span>
          </div>
        )}

        {/* Form Pendaftaran Mandiri */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* 1. Nama Lengkap & Poktan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-mono font-bold text-earth-700 uppercase tracking-wider mb-1">
                Nama Lengkap Petani / Pemilik *
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: H. Sudirman"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#ded7c8] font-medium focus:outline-none focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono font-bold text-earth-700 uppercase tracking-wider mb-1">
                Kelompok Tani (Poktan) / Kios
              </label>
              <div className="relative">
                <Users className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Contoh: Poktan Tani Jaya (Opsional)"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#ded7c8] font-medium focus:outline-none focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950"
                />
              </div>
            </div>
          </div>

          {/* 2. Email & No. HP WhatsApp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-mono font-bold text-earth-700 uppercase tracking-wider mb-1">
                Alamat Email Aktif *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="petani@gmail.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#ded7c8] font-medium focus:outline-none focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono font-bold text-earth-700 uppercase tracking-wider mb-1">
                No. WhatsApp / HP Aktif *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="081298457812"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#ded7c8] font-medium focus:outline-none focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 font-mono"
                />
              </div>
            </div>
          </div>

          {/* 3. Komoditas & Estimasi Luas Lahan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-mono font-bold text-earth-700 uppercase tracking-wider mb-1">
                Komoditas Pertanian Utama
              </label>
              <div className="relative">
                <Sprout className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
                <select
                  value={primaryCommodity}
                  onChange={(e) => setPrimaryCommodity(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#ded7c8] font-medium focus:outline-none focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950"
                >
                  <option value="Padi Sawah & Palawija">Padi Sawah & Palawija</option>
                  <option value="Jagung Hibrida & Kedelai">Jagung Hibrida & Kedelai</option>
                  <option value="Cabai, Bawang & Sayuran">Cabai, Bawang & Sayuran Hortikultura</option>
                  <option value="Perkebunan Kelapa Sawit">Perkebunan Kelapa Sawit</option>
                  <option value="Buah-buahan Semusim">Buah-buahan Semusim (Melon, Semangka)</option>
                  <option value="Tanaman Campuran / Lainnya">Tanaman Campuran / Lainnya</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono font-bold text-earth-700 uppercase tracking-wider mb-1">
                Estimasi Luas Lahan Garapan
              </label>
              <div className="relative">
                <Layers className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
                <select
                  value={landArea}
                  onChange={(e) => setLandArea(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-[#ded7c8] font-medium focus:outline-none focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950"
                >
                  <option value="< 1.0 Ha">&lt; 1.0 Hektar</option>
                  <option value="1.0 - 2.5 Ha">1.0 - 2.5 Hektar</option>
                  <option value="2.5 - 5.0 Ha">2.5 - 5.0 Hektar</option>
                  <option value="5.0 - 10.0 Ha">5.0 - 10.0 Hektar</option>
                  <option value="> 10.0 Ha">&gt; 10.0 Hektar (Kelompok / Gapoktan)</option>
                </select>
              </div>
            </div>
          </div>

          {/* 4. Kata Sandi & Konfirmasi dengan Meter Indikator */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block font-mono font-bold text-earth-700 uppercase tracking-wider">
                  Kata Sandi Baru *
                </label>
                {password && (
                  <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${pwdStrength.color}`}>
                    {pwdStrength.label}
                  </span>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-[#ded7c8] font-medium focus:outline-none focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-earth-500 hover:text-earth-700 p-0.5"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block font-mono font-bold text-earth-700 uppercase tracking-wider">
                  Konfirmasi Sandi *
                </label>
                {confirmPassword && (
                  <span className={`text-[10px] font-mono font-bold ${password === confirmPassword ? 'text-agro-700' : 'text-pesticide-600'}`}>
                    {password === confirmPassword ? '✓ Sesuai' : '✕ Tidak sesuai'}
                  </span>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi"
                  className={`w-full pl-10 pr-11 py-2.5 rounded-lg border font-medium focus:outline-none focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 font-mono ${
                    confirmPassword && password !== confirmPassword ? 'border-pesticide-300 bg-pesticide-50/40' : 'border-[#ded7c8]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-earth-500 hover:text-earth-700 p-0.5"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* 5. Alamat Lengkap & Kota */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block font-mono font-bold text-earth-700 uppercase tracking-wider mb-1">
                Alamat Lengkap Lahan / Posko Kelompok Tani *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3.5 top-3 text-earth-500" />
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Dusun, RT/RW, Desa, Kecamatan (Titik tujuan mobil operasional kantor)"
                  className="w-full pl-10 pr-3.5 py-2 rounded-lg border border-[#ded7c8] font-medium focus:outline-none focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono font-bold text-earth-700 uppercase tracking-wider mb-1">
                Kota / Kabupaten *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Contoh: Jambi"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#ded7c8] font-medium focus:outline-none focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950"
              />
            </div>
          </div>

          {/* Checkbox Syarat & Ketentuan */}
          <label className="flex items-start gap-2.5 p-3 rounded-lg bg-agro-50/70 border border-agro-200 cursor-pointer">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 rounded text-agro-700 focus:ring-agro-600"
            />
            <span className="text-[11px] text-earth-800 leading-relaxed">
              Saya menyatakan bahwa data yang diisi adalah benar untuk keperluan pemesanan pupuk & pestisida resmi, pengiriman mobil operasional kantor, dan kepatuhan regulasi Kementerian Pertanian RI <strong>PT Cahya Agro Niaga Tumbuh Indah Kurnia</strong>.
            </span>
          </label>

          {/* Tombol Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-lg bg-agro-700 hover:bg-agro-800 text-white font-bold text-xs sm:text-sm shadow-card flex items-center justify-center gap-2 transition-all touch-press disabled:opacity-70"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Daftarkan Akun Mitra Tani Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer Navigasi */}
        <div className="text-center pt-3 border-t border-[#ded7c8] space-y-2">
          <p className="text-xs text-earth-600">
            Sudah memiliki akun terdaftar?{' '}
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="font-bold text-agro-700 hover:text-agro-900 hover:underline"
            >
              Masuk Sekarang
            </button>
          </p>

          <div>
            <button
              type="button"
              onClick={onNavigateToHome}
              className="text-xs font-semibold text-earth-500 hover:text-agro-800 transition-colors"
            >
              ← Kembali ke Profil Korporasi & Beranda
            </button>
          </div>
        </div>

      </div>

      {/* Modal Sukses Pendaftaran */}
      {registeredUserResult && (
        <div className="fixed inset-0 z-50 bg-agro-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 sm:p-7 shadow-float border border-[#ded7c8] text-center space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-14 h-14 rounded-xl bg-agro-100 text-agro-700 flex items-center justify-center mx-auto border border-agro-200">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-agro-100 text-agro-900">
                Pendaftaran Berhasil
              </span>
              <h3 className="font-serif text-lg font-bold text-agro-950 mt-1.5">
                Selamat Bergabung di Cahya Agro Niaga!
              </h3>
              <p className="text-xs text-earth-600 mt-1">
                Akun mitra tani Anda telah aktif di sistem distribusi resmi <strong>PT Cahya Agro Niaga Tumbuh Indah Kurnia</strong>.
              </p>
            </div>

            {/* Ringkasan Akun */}
            <div className="p-3.5 bg-[#faf8f5] rounded-lg border border-[#e7e2d7] text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-earth-600">Nama Petani:</span>
                <span className="font-bold text-agro-950">{registeredUserResult.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-earth-600">Email:</span>
                <span className="font-mono font-bold text-agro-900">{registeredUserResult.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-earth-600">Kelompok Tani:</span>
                <span className="font-medium text-earth-800">{registeredUserResult.groupName || 'Mitra Mandiri'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-earth-600">Domisili Lahan:</span>
                <span className="font-medium text-earth-800">{registeredUserResult.city}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-[#e7e2d7]">
                <span className="text-earth-600">Status Akses:</span>
                <span className="font-bold text-agro-800 font-mono">Aktif (Mitra Petani)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedToLogin}
              className="w-full py-2.5 px-4 rounded-lg bg-agro-700 hover:bg-agro-800 text-white font-bold text-xs shadow-card flex items-center justify-center gap-2 transition-all touch-press"
            >
              <span>Lanjut Masuk Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
