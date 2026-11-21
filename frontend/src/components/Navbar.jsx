import React, { useState } from 'react';
import { 
  ShoppingCart, 
  User, 
  ShieldCheck, 
  LogOut, 
  ClipboardList, 
  UserCheck, 
  Layers, 
  TrendingUp, 
  LayoutGrid,
  Building2,
  Menu,
  X,
  Sprout,
  Warehouse,
  ChevronRight
} from 'lucide-react';
import CompanyLogo from './CompanyLogo';

export default function Navbar({
  activePage,
  setActivePage,
  currentUser,
  onLogout,
  cartCount = 0,
  onOpenCart,
  companySettings,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentRole = currentUser?.role || null;

  const roleConfigs = {
    Pelanggan: {
      badge: 'bg-agro-50 text-agro-800 border-agro-200/80',
      label: 'Mitra Petani',
      icon: Sprout,
    },
    Petugas_Gudang: {
      badge: 'bg-harvest-50 text-harvest-800 border-harvest-300/80',
      label: 'Logistik & FEFO',
      icon: Warehouse,
    },
    Admin_Penjualan: {
      badge: 'bg-stone-100 text-stone-800 border-stone-300',
      label: 'Admin Niaga',
      icon: TrendingUp,
    },
    Kepala_Cabang: {
      badge: 'bg-agro-950 text-harvest-300 border-agro-800',
      label: 'Pimpinan Cabang',
      icon: ShieldCheck,
    },
  };

  const RoleIcon = currentRole && roleConfigs[currentRole]?.icon ? roleConfigs[currentRole].icon : ShieldCheck;

  const navigateTo = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const handleBrandClick = () => {
    if (!currentUser) {
      navigateTo('home');
    } else if (currentUser.role === 'Pelanggan') {
      navigateTo('catalog');
    } else if (currentUser.role === 'Petugas_Gudang') {
      navigateTo('warehouse-dashboard');
    } else if (currentUser.role === 'Admin_Penjualan') {
      navigateTo('sales-dashboard');
    } else if (currentUser.role === 'Kepala_Cabang') {
      navigateTo('branch-dashboard');
    }
  };

  // Logika Visibilitas Menu Sesuai Regulasi & Kebutuhan Pengguna:
  // 1. Pada user mitra tani, user admin dan user petugas gudang: hapus profil korporasi (Req 6)
  // 2. Di menu home sebelum login dan register: hanya tampilkan login dan register (Req 5)
  // 3. Nama katalog selalu "Katalog Produk" (Req 4)
  const isExcludedRoleFromCorporateProfile = 
    currentRole === 'Pelanggan' || 
    currentRole === 'Admin_Penjualan' || 
    currentRole === 'Petugas_Gudang';

  const showCorporateProfile = !isExcludedRoleFromCorporateProfile && (
    currentUser 
      ? currentRole === 'Kepala_Cabang' 
      : activePage !== 'home'
  );

  const showCatalog = (!currentUser && activePage !== 'home') || currentRole === 'Pelanggan';
  const showCart = (!currentUser && activePage !== 'home') || currentRole === 'Pelanggan';
  const isHomeGuest = !currentUser && activePage === 'home';

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-[#e7e2d7] sticky top-0 z-40 shadow-subtle transition-all">
      {/* Top Regulatory Notice Strip */}
      <div className="bg-agro-950 text-[#e1efe6] text-[11px] py-1 px-3 sm:px-6 hidden sm:flex items-center justify-between border-b border-agro-900/60">
        <div className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-harvest-400 animate-pulse"></span>
          <span className="font-medium tracking-wide">
            Distributor Resmi Pupuk & Pestisida Legal Kementerian Pertanian RI
          </span>
          <span className="text-agro-400">•</span>
          <span className="text-agro-300 font-mono text-[10px]">Izin Kepmentan RI No. 448/Kpts/SR.320/M/08/2024</span>
        </div>
        <div className="flex items-center gap-3 text-agro-200 text-[10px]">
          <span>Gudang Standar K3 B3 Pertanian</span>
          <span>•</span>
          <span>Armada Mobil Operasional Kantor</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-18 gap-2">
          
          {/* Brand Identity: Agricultural Cooperative / Distributor Crest */}
          <div 
            onClick={handleBrandClick}
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group shrink-0"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-agro-50 border border-agro-200/80 p-1 flex items-center justify-center shadow-subtle group-hover:border-agro-400 transition-colors">
              <CompanyLogo className="w-full h-full" alt={companySettings?.name || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia'} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm sm:text-base font-extrabold tracking-tight text-agro-950 flex items-center gap-1">
                  {companySettings?.shortName ? (
                    companySettings.shortName
                  ) : (
                    <>CAHYA <span className="text-agro-600 font-bold">AGRO NIAGA</span></>
                  )}
                </span>
                <span className="hidden md:inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-harvest-100 text-harvest-800 border border-harvest-200">
                  Resmi Kementan
                </span>
              </div>
              <p className="text-[10px] text-earth-600 font-medium tracking-normal -mt-0.5 truncate max-w-[200px] xs:max-w-[280px] sm:max-w-none">
                {companySettings?.name || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia'}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
            
            {/* Profil Korporasi: Hanya jika diizinkan (Tidak untuk Mitra Tani, Admin, Gudang, atau Tamu di Home) */}
            {showCorporateProfile && (
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all touch-press ${
                  activePage === 'home'
                    ? 'bg-agro-50 text-agro-900 font-bold border border-agro-200/90 shadow-xs'
                    : 'text-earth-700 hover:text-agro-900 hover:bg-earth-100/60'
                }`}
              >
                <Building2 className={`w-4 h-4 ${activePage === 'home' ? 'text-agro-700' : 'text-earth-500'}`} />
                <span>Profil Korporasi</span>
              </button>
            )}

            {/* Katalog Produk: Dinamai "Katalog Produk" (Bukan Katalog Saprodi) */}
            {showCatalog && (
              <button
                type="button"
                onClick={() => navigateTo('catalog')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all touch-press ${
                  activePage === 'catalog'
                    ? 'bg-agro-50 text-agro-900 font-bold border border-agro-200/90 shadow-xs'
                    : 'text-earth-700 hover:text-agro-900 hover:bg-earth-100/60'
                }`}
              >
                <LayoutGrid className={`w-4 h-4 ${activePage === 'catalog' ? 'text-agro-700' : 'text-earth-500'}`} />
                <span>Katalog Produk</span>
              </button>
            )}

            {/* Khusus Pelanggan Login: Riwayat & Profil Domisili */}
            {currentUser && currentRole === 'Pelanggan' && (
              <>
                <button
                  type="button"
                  onClick={() => navigateTo('orders')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all touch-press ${
                    activePage === 'orders'
                      ? 'bg-agro-50 text-agro-900 font-bold border border-agro-200/90 shadow-xs'
                      : 'text-earth-700 hover:text-agro-900 hover:bg-earth-100/60'
                  }`}
                >
                  <ClipboardList className={`w-4 h-4 ${activePage === 'orders' ? 'text-agro-700' : 'text-earth-500'}`} />
                  <span>Riwayat Pesanan</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('profile')}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all touch-press ${
                    activePage === 'profile'
                      ? 'bg-agro-50 text-agro-900 font-bold border border-agro-200/90 shadow-xs'
                      : 'text-earth-700 hover:text-agro-900 hover:bg-earth-100/60'
                  }`}
                >
                  <UserCheck className={`w-4 h-4 ${activePage === 'profile' ? 'text-agro-700' : 'text-earth-500'}`} />
                  <span>Domisili Tani</span>
                </button>
              </>
            )}

            {/* Khusus Petugas Gudang */}
            {currentUser && currentRole === 'Petugas_Gudang' && (
              <button
                type="button"
                onClick={() => navigateTo('warehouse-dashboard')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all touch-press ${
                  activePage === 'warehouse-dashboard'
                    ? 'bg-harvest-100 text-harvest-950 border border-harvest-300 font-bold shadow-xs'
                    : 'bg-harvest-50 text-harvest-900 hover:bg-harvest-100 border border-harvest-200'
                }`}
              >
                <Layers className="w-4 h-4 text-harvest-700" />
                <span>Gudang & Audit FEFO</span>
              </button>
            )}

            {/* Khusus Admin Penjualan */}
            {currentUser && currentRole === 'Admin_Penjualan' && (
              <button
                type="button"
                onClick={() => navigateTo('sales-dashboard')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all touch-press ${
                  activePage === 'sales-dashboard'
                    ? 'bg-stone-200 text-stone-900 border border-stone-300 shadow-xs'
                    : 'bg-stone-100 text-stone-800 hover:bg-stone-200/80 border border-stone-200'
                }`}
              >
                <TrendingUp className="w-4 h-4 text-stone-700" />
                <span>Panel Niaga & Faktur</span>
              </button>
            )}

            {/* Khusus Kepala Cabang */}
            {currentUser && currentRole === 'Kepala_Cabang' && (
              <button
                type="button"
                onClick={() => navigateTo('branch-dashboard')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all touch-press ${
                  activePage === 'branch-dashboard'
                    ? 'bg-agro-950 text-harvest-300 border border-agro-800 shadow-sm'
                    : 'bg-agro-900 text-harvest-200 hover:bg-agro-950 border border-agro-800'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-harvest-400" />
                <span>Kendali Cabang</span>
              </button>
            )}

            {/* Keranjang Belanja (Jika Pelanggan & Bukan Tamu di Home) */}
            {showCart && (
              <button
                type="button"
                onClick={onOpenCart}
                className="relative p-2.5 rounded-lg border border-[#e7e2d7] hover:border-agro-400 text-agro-900 hover:bg-agro-50/60 transition-all touch-press ml-1"
                title="Keranjang Belanja Petani"
              >
                <ShoppingCart className="w-4 h-4 text-agro-800" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-agro-700 text-white font-mono text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-xs border border-white">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* Auth Section: Jika belum login, tampilkan Masuk & Daftar Mitra */}
            {!currentUser ? (
              <div className="flex items-center gap-2 pl-2 border-l border-[#e7e2d7] ml-1">
                <button
                  type="button"
                  onClick={() => navigateTo('login')}
                  className="px-3.5 py-2 rounded-lg bg-agro-700 hover:bg-agro-800 text-white text-xs font-bold shadow-subtle transition-all touch-press flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Masuk</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('register')}
                  className="px-3.5 py-2 rounded-lg border border-agro-700/80 text-agro-800 hover:bg-agro-50 text-xs font-bold transition-all touch-press"
                >
                  <span>Daftar Mitra</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-[#e7e2d7] ml-1">
                <div className="text-right">
                  <p className="text-xs font-bold text-agro-950 leading-tight">
                    {currentUser.fullName}
                  </p>
                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded border mt-0.5 ${roleConfigs[currentRole]?.badge}`}>
                    <RoleIcon className="w-2.5 h-2.5 shrink-0" />
                    <span>{roleConfigs[currentRole]?.label}</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-2 rounded-lg text-pesticide-700 hover:bg-pesticide-50 border border-pesticide-200/60 transition-colors touch-press"
                  title="Keluar dari akun"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}

          </nav>

          {/* Mobile Right Controls:
              Jika di Home sebelum login, HANYA tampilkan tombol Masuk & Daftar (Req 5)
              Selain itu, tampilkan Cart (jika relevan) dan tombol hamburger menu
          */}
          <div className="flex items-center gap-1.5 md:hidden">
            {isHomeGuest ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => navigateTo('login')}
                  className="px-3 py-1.5 rounded-lg bg-agro-700 hover:bg-agro-800 text-white text-xs font-bold shadow-subtle flex items-center gap-1 touch-press"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Masuk</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('register')}
                  className="px-3 py-1.5 rounded-lg border border-agro-700 text-agro-800 bg-white hover:bg-agro-50 text-xs font-bold touch-press"
                >
                  <span>Daftar</span>
                </button>
              </div>
            ) : (
              <>
                {showCart && (
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="relative p-2 rounded-lg border border-[#e7e2d7] text-agro-900 bg-white touch-press"
                    title="Buka Keranjang"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-agro-700 text-white font-mono text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-lg border border-[#e7e2d7] text-agro-900 hover:bg-earth-100 transition-colors touch-press"
                  aria-label="Toggle menu"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </>
            )}
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown / Drawer (Hanya aktif jika bukan mode tamu di home) */}
      {mobileMenuOpen && !isHomeGuest && (
        <div className="md:hidden border-t border-[#e7e2d7] bg-[#faf8f5] px-4 pt-3 pb-5 space-y-3 animate-in slide-in-from-top-2 duration-150 shadow-elevated">
          
          {/* User Info Bar if Logged In */}
          {currentUser && (
            <div className="p-3 rounded-lg bg-white border border-[#e7e2d7] flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-agro-950">{currentUser.fullName}</p>
                <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded border mt-0.5 ${roleConfigs[currentRole]?.badge}`}>
                  <RoleIcon className="w-2.5 h-2.5" />
                  <span>{roleConfigs[currentRole]?.label}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="px-2.5 py-1 rounded text-xs font-bold text-pesticide-700 bg-pesticide-50 border border-pesticide-200 touch-press"
              >
                Keluar
              </button>
            </div>
          )}

          {/* Navigation Links */}
          <div className="space-y-1">
            {showCorporateProfile && (
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between ${
                  activePage === 'home'
                    ? 'bg-agro-100 text-agro-950 font-bold border border-agro-300/80'
                    : 'text-earth-800 hover:bg-earth-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-agro-700" />
                  <span>Profil Korporasi & Visi Misi</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-50" />
              </button>
            )}

            {showCatalog && (
              <button
                type="button"
                onClick={() => navigateTo('catalog')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between ${
                  activePage === 'catalog'
                    ? 'bg-agro-100 text-agro-950 font-bold border border-agro-300/80'
                    : 'text-earth-800 hover:bg-earth-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-agro-700" />
                  <span>Katalog Produk</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-50" />
              </button>
            )}

            {currentUser && currentRole === 'Pelanggan' && (
              <>
                <button
                  type="button"
                  onClick={() => navigateTo('orders')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between ${
                    activePage === 'orders'
                      ? 'bg-agro-100 text-agro-950 font-bold border border-agro-300/80'
                      : 'text-earth-800 hover:bg-earth-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-agro-700" />
                    <span>Riwayat Pesanan & Surat Jalan</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('profile')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between ${
                    activePage === 'profile'
                      ? 'bg-agro-100 text-agro-950 font-bold border border-agro-300/80'
                      : 'text-earth-800 hover:bg-earth-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-agro-700" />
                    <span>Domisili Tani & Kelompok Tani</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                </button>
              </>
            )}

            {currentUser && currentRole === 'Petugas_Gudang' && (
              <button
                type="button"
                onClick={() => navigateTo('warehouse-dashboard')}
                className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold bg-harvest-100 text-harvest-950 border border-harvest-300 flex items-center justify-between touch-press"
              >
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-harvest-800" />
                  <span>Panel Gudang & Audit FEFO</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-50" />
              </button>
            )}

            {currentUser && currentRole === 'Admin_Penjualan' && (
              <button
                type="button"
                onClick={() => navigateTo('sales-dashboard')}
                className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold bg-stone-200 text-stone-900 border border-stone-300 flex items-center justify-between touch-press"
              >
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-stone-800" />
                  <span>Panel Niaga & Faktur Formal</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-50" />
              </button>
            )}

            {currentUser && currentRole === 'Kepala_Cabang' && (
              <button
                type="button"
                onClick={() => navigateTo('branch-dashboard')}
                className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold bg-agro-950 text-harvest-300 border border-agro-800 flex items-center justify-between touch-press"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-harvest-400" />
                  <span>Kendali Cabang & Pengaturan</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-50" />
              </button>
            )}
          </div>

          {/* Auth Buttons on Mobile if Not Logged In */}
          {!currentUser && (
            <div className="pt-2 grid grid-cols-2 gap-2 border-t border-[#e7e2d7]">
              <button
                type="button"
                onClick={() => navigateTo('login')}
                className="w-full py-2.5 rounded-lg bg-agro-700 hover:bg-agro-800 text-white text-xs font-bold text-center shadow-subtle touch-press"
              >
                Masuk Akun
              </button>
              <button
                type="button"
                onClick={() => navigateTo('register')}
                className="w-full py-2.5 rounded-lg border border-agro-700 text-agro-800 bg-white hover:bg-agro-50 text-xs font-bold text-center touch-press"
              >
                Daftar Mitra
              </button>
            </div>
          )}

        </div>
      )}
    </header>
  );
}
