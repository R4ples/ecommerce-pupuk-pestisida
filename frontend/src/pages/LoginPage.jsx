import React, { useState, useEffect } from 'react';
import { Lock, Mail, ArrowRight, ShieldCheck, KeyRound, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import CompanyLogo from '../components/CompanyLogo';
import { authenticateUser } from '../utils/storage';

export default function LoginPage({ 
  onLoginSuccess, 
  onNavigateToRegister, 
  onNavigateToHome,
  registeredEmail = ''
}) {
  const [email, setEmail] = useState(registeredEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  useEffect(() => {
    if (registeredEmail) {
      setEmail(registeredEmail);
    }
  }, [registeredEmail]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Harap masukkan alamat email dan kata sandi Anda.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      const authResult = authenticateUser(email, password);

      if (!authResult.success) {
        setErrorMsg(authResult.message);
        return;
      }

      onLoginSuccess(authResult.authData);
    }, 450);
  };

  const handleForgotPasswordSubmit = (e) => {
    e.preventDefault();
    if (!forgotEmail) return;
    setForgotSuccess(true);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-[#faf8f5] py-10">
      <div className="max-w-md w-full bg-white rounded-xl shadow-card border border-[#ded7c8] p-6 sm:p-8 space-y-6">
        
        {/* Header Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-14 h-14 rounded-lg bg-agro-50 border border-agro-200 p-1 items-center justify-center shadow-subtle">
            <CompanyLogo className="w-full h-full" alt="PT Cahya Agro Niaga Tumbuh Indah Kurnia" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-agro-950">Masuk Portal Mitra Tani</h1>
          <p className="text-xs text-earth-600 font-medium max-w-xs mx-auto leading-relaxed">
            PT Cahya Agro Niaga Tumbuh Indah Kurnia • Distributor Resmi Pupuk & Pestisida Kementan RI
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3 rounded-lg bg-pesticide-50 border border-pesticide-300 text-pesticide-900 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-pesticide-700" />
            <span className="leading-relaxed font-medium">{errorMsg}</span>
          </div>
        )}

        {/* Form Login */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono font-bold text-earth-700 uppercase tracking-wider mb-1.5">
              Alamat Email Terdaftar *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#ded7c8] text-xs font-medium focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-mono font-bold text-earth-700 uppercase tracking-wider">
                Kata Sandi *
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowForgotModal(true);
                  setForgotSuccess(false);
                  setForgotEmail(email);
                }}
                className="text-xs font-semibold text-agro-700 hover:text-agro-900 hover:underline"
              >
                Lupa Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-[#ded7c8] text-xs font-medium focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 transition-all font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-earth-500 hover:text-earth-700 p-0.5"
                title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-agro-700 hover:bg-agro-800 text-white font-bold text-xs sm:text-sm shadow-card flex items-center justify-center gap-2 transition-all touch-press disabled:opacity-70"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <span>Masuk Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Registrasi Akun Baru */}
        <div className="text-center pt-3 border-t border-[#ded7c8] space-y-2">
          <p className="text-xs text-earth-600">
            Belum memiliki akun kemitraan tani?{' '}
            <button
              type="button"
              onClick={onNavigateToRegister}
              className="font-bold text-agro-700 hover:text-agro-900 hover:underline"
            >
              Registrasi Akun Baru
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

      {/* Modal Lupa Password */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-agro-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-float border border-[#ded7c8] space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-10 h-10 rounded-lg bg-harvest-100 text-harvest-800 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-agro-950">Pemulihan Kata Sandi</h3>
              <p className="text-xs text-earth-600 mt-1">
                Masukkan alamat email terdaftar untuk menerima tautan instruksi reset akun.
              </p>
            </div>

            {forgotSuccess ? (
              <div className="p-3 bg-agro-50 border border-agro-200 rounded-lg space-y-2">
                <div className="flex items-center gap-2 text-agro-900 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-agro-600 shrink-0" />
                  <span>Tautan Reset Berhasil Dikirim!</span>
                </div>
                <p className="text-[11px] text-earth-600">
                  Silakan periksa kotak masuk email <strong>{forgotEmail}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="w-full mt-2 py-2 bg-agro-700 hover:bg-agro-800 text-white rounded-lg text-xs font-bold shadow-card transition-all touch-press"
                >
                  Kembali ke Halaman Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-3">
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Masukkan alamat email Anda"
                  className="w-full px-3 py-2 rounded-lg border border-[#ded7c8] text-xs focus:ring-2 focus:ring-agro-600 font-medium bg-[#faf8f5] focus:bg-white text-agro-950"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="flex-1 py-2 text-xs font-semibold rounded-lg bg-earth-100 hover:bg-earth-200 text-earth-800 transition-colors touch-press"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 text-xs font-bold rounded-lg bg-agro-700 hover:bg-agro-800 text-white shadow-card transition-colors touch-press"
                  >
                    Kirim Instruksi
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
