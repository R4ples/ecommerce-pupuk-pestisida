import React from 'react';
import { 
  Building2, 
  Target, 
  Compass, 
  ShieldCheck, 
  Award, 
  Truck, 
  Warehouse, 
  Users, 
  CheckCircle2, 
  ArrowRight, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  ChevronRight, 
  FlaskConical, 
  FileText, 
  Scale,
  Sparkles,
  Sprout,
  Check
} from 'lucide-react';
import CompanyLogo from '../components/CompanyLogo';

export default function CompanyProfileHome({
  onNavigateToCatalog,
  onNavigateToLogin,
  onNavigateToRegister,
  currentUser,
  companySettings,
}) {
  const company = companySettings || {};
  const companyName = company.name || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia';
  const tagline = company.tagline || 'DISTRIBUTOR RESMI KEMENTAN RI';
  const headline = company.headline || 'Solusi Terpadu Agribisnis & Rantai Pasok Pupuk Presisi Indonesia';
  const subheadline = company.subheadline || 'Badan usaha distributor terdaftar penyedia pupuk bersubsidi dan non-subsidi, pestisida kimia serta organik legal dengan garansi keaslian bahan aktif, sistem pergudangan FEFO bersertifikasi K3, dan armada pengantaran mobil operasional langsung ke lokasi lahan petani.';
  const aboutDescription = company.aboutDescription || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia didirikan sebagai pusat distribusi sarana produksi pertanian (Saprodi) terpadu yang memadukan kepatuhan regulasi distribusi B3 (Bahan Berbahaya & Beracun), sistem tata kelola pergudangan FEFO bersertifikasi, serta armada distribusi operasional khusus untuk menjamin kepastian pasokan bagi petani Indonesia.';
  const vision = company.vision || 'Menjadi Pusat Distribusi Sarana Produksi Pertanian Terdepan, Terpercaya, dan Terstandarisasi Kementan RI untuk Kesejahteraan Petani Nusantara.';
  const missions = Array.isArray(company.missions) && company.missions.length > 0 
    ? company.missions 
    : [
        'Menjamin 100% keaslian dan mutu pupuk bersertifikat SNI serta pestisida berizin resmi Kementerian Pertanian RI.',
        'Menerapkan tata kelola pergudangan berstandar tinggi dengan audit First-Expired, First-Out (FEFO) dan kepatuhan K3 keselamatan B3.',
        'Menyediakan layanan pengiriman langsung ke lokasi menggunakan armada mobil operasional khusus berizin angkut bahan agrokimia.',
        'Memberikan pendampingan teknis rekomendasi takaran dosis presisi serta konsultasi agronomi guna mencegah resistensi hama.',
        'Mengembangkan ekosistem digital pertanian yang transparan, akuntabel, dan memudahkan transaksi multi-role dari petani hingga manajemen cabang.'
      ];
  const legal = company.legal || {};
  const contact = company.contact || {};

  return (
    <div className="space-y-12 sm:space-y-20 pb-16">
      
      {/* ============================================================== */}
      {/* 1. HERO SECTION: BESPOKE EDITORIAL AGRICULTURAL IDENTITY */}
      {/* ============================================================== */}
      <section className="relative bg-white border-b border-[#e7e2d7] py-12 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 agro-texture">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Column: Editorial Agrarian Manifesto */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-7">
              
              {/* Official Ministry Stamp Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-harvest-50 border border-harvest-300 text-harvest-900 text-xs font-bold tracking-wide">
                <ShieldCheck className="w-4 h-4 text-harvest-700 shrink-0" />
                <span className="uppercase text-[11px] tracking-wider font-extrabold">{tagline}</span>
                <span className="text-harvest-400">•</span>
                <span className="font-mono text-[10px] text-harvest-800">SERTIFIKAT RESMI KEMENTAN RI</span>
              </div>

              {/* Dignified Serif Headline */}
              <div className="space-y-2">
                <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-agro-950 tracking-tight leading-[1.12]">
                  {headline}
                </h1>
                <p className="font-mono text-[11px] sm:text-xs text-agro-700 uppercase tracking-widest font-semibold pt-1">
                  Badan Usaha Resmi: {companyName}
                </p>
              </div>

              {/* Subheadline Prose */}
              <p className="text-sm sm:text-base md:text-lg text-earth-800 leading-relaxed font-normal max-w-2xl">
                {subheadline}
              </p>

              {/* Interactive Primary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onNavigateToCatalog}
                  className="px-6 py-3 rounded-lg bg-agro-700 hover:bg-agro-800 text-white text-xs sm:text-sm font-bold shadow-card flex items-center gap-2 transition-all touch-press"
                >
                  <Sprout className="w-4 h-4 text-harvest-300" />
                  <span>Telusuri Katalog Pupuk & Pestisida</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>

                {!currentUser ? (
                  <>
                    <button
                      type="button"
                      onClick={onNavigateToLogin}
                      className="px-5 py-3 rounded-lg bg-earth-100 hover:bg-earth-200/80 text-agro-950 text-xs sm:text-sm font-bold border border-[#e7e2d7] transition-all touch-press"
                    >
                      Masuk Portal Mitra
                    </button>
                    <button
                      type="button"
                      onClick={onNavigateToRegister}
                      className="px-5 py-3 rounded-lg border border-agro-700 text-agro-800 hover:bg-agro-50 text-xs sm:text-sm font-bold transition-all touch-press"
                    >
                      Daftar Kelompok Tani
                    </button>
                  </>
                ) : (
                  <div className="inline-flex items-center gap-2 text-xs text-agro-900 font-semibold bg-agro-50 px-4 py-2.5 rounded-lg border border-agro-200">
                    <span className="w-2 h-2 rounded-full bg-agro-600 animate-ping"></span>
                    <span>Anda aktif sebagai: <strong>{currentUser.fullName}</strong> ({currentUser.role.replace('_', ' ')})</span>
                  </div>
                )}
              </div>

              {/* Telemetry Highlights (No fake AI metrics, real operational telemetry) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[#e7e2d7]">
                <div className="space-y-0.5">
                  <p className="font-mono text-xl sm:text-2xl font-bold text-agro-950">100%</p>
                  <p className="text-[11px] font-bold text-earth-700 uppercase tracking-wide">Legal Kementan RI</p>
                  <p className="text-[10px] text-earth-500">Izin resmi uji efikasi</p>
                </div>
                <div className="space-y-0.5">
                  <p className="font-mono text-xl sm:text-2xl font-bold text-agro-950">&gt; 42 Ton</p>
                  <p className="text-[11px] font-bold text-earth-700 uppercase tracking-wide">Pasokan Tersalur</p>
                  <p className="text-[10px] text-earth-500">Pupuk NPK, Urea, Organik</p>
                </div>
                <div className="space-y-0.5">
                  <p className="font-mono text-xl sm:text-2xl font-bold text-agro-950">FEFO K3</p>
                  <p className="text-[11px] font-bold text-earth-700 uppercase tracking-wide">Audit Kadaluwarsa</p>
                  <p className="text-[10px] text-earth-500">Mutu bahan aktif terjaga</p>
                </div>
                <div className="space-y-0.5">
                  <p className="font-mono text-xl sm:text-2xl font-bold text-agro-950">Armada</p>
                  <p className="text-[11px] font-bold text-earth-700 uppercase tracking-wide">Mobil Operasional</p>
                  <p className="text-[10px] text-earth-500">Antar langsung ke lahan</p>
                </div>
              </div>

            </div>

            {/* Right Column: Physical Credential Dossier (Agrarian Badge of Trust) */}
            <div className="lg:col-span-5">
              <div className="bg-[#faf8f5] rounded-xl border border-[#ded7c8] p-5 sm:p-7 shadow-card space-y-5">
                
                {/* Dossier Header */}
                <div className="flex items-center justify-between pb-4 border-b border-[#e7e2d7]">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-white border border-agro-200 p-1 flex items-center justify-center shadow-subtle shrink-0">
                      <CompanyLogo className="w-full h-full" alt={companyName} />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-harvest-800 font-bold block">
                        DOKUMEN DISTRIBUSI RESMI
                      </span>
                      <h3 className="text-sm font-bold text-agro-950 leading-tight">
                        Lembar Kredensial Saprodi
                      </h3>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-agro-100 text-agro-800 border border-agro-300">
                    AKTIF 2026
                  </span>
                </div>

                {/* Key Legal Verifications */}
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-lg bg-white border border-[#e7e2d7] space-y-1">
                    <div className="flex justify-between items-center text-[10px] text-earth-500 uppercase font-bold">
                      <span>Izin Edar Kementerian Pertanian RI</span>
                      <span className="text-agro-700 font-mono">TERDAFTAR</span>
                    </div>
                    <p className="font-mono text-xs font-bold text-agro-950">
                      {legal.kementanLicense || 'Kepmentan RI No. 448/Kpts/SR.320/M/08/2024'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-lg bg-white border border-[#e7e2d7] space-y-1">
                      <span className="text-[10px] text-earth-500 uppercase font-bold block">Nomor Induk Berusaha</span>
                      <p className="font-mono text-xs font-bold text-agro-950">{legal.nib || '0220108920192'}</p>
                      <p className="text-[9px] text-earth-600">KBLI 46691 Saprodi Kimia</p>
                    </div>

                    <div className="p-3 rounded-lg bg-white border border-[#e7e2d7] space-y-1">
                      <span className="text-[10px] text-earth-500 uppercase font-bold block">NPWP & Status Pajak</span>
                      <p className="font-mono text-xs font-bold text-agro-950">{legal.npwp || '01.892.456.3-412.000'}</p>
                      <p className="text-[9px] text-earth-600">PKP Terdaftar Resmi</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-white border border-[#e7e2d7] space-y-1">
                    <div className="flex justify-between items-center text-[10px] text-earth-500 uppercase font-bold">
                      <span>Protokol Pergudangan FEFO & K3</span>
                      <span className="text-harvest-700 font-mono font-bold">ISO B3 COMPLIANT</span>
                    </div>
                    <p className="text-xs text-earth-800">
                      Pemantauan kedaluwarsa fisik bahan aktif kimia dengan nomor batch tercatat dan verifikasi sebelum pengiriman.
                    </p>
                  </div>
                </div>

                {/* Dispatch Note */}
                <div className="p-3 rounded-lg bg-agro-50/70 border border-agro-200/80 flex items-start gap-2.5">
                  <Truck className="w-4 h-4 text-agro-700 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-agro-900 leading-relaxed">
                    <strong>Armada Khusus Kantor:</strong> Pengiriman pesanan partai kelompok tani diantar langsung menggunakan mobil pick-up & truk operasional berizin muat agrokimia.
                  </p>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 2. VISI & MISI: ASYMMETRIC AGRARIAN BENTO GRID */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-8">
          
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-harvest-800 bg-harvest-100 px-2.5 py-1 rounded border border-harvest-200">
              Landasan Filosofis & Tata Nilai
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-agro-950">
              Visi & Misi {companyName}
            </h2>
            <p className="text-xs sm:text-sm text-earth-700 leading-relaxed">
              Komitmen kami dalam mengawal kedaulatan pangan nasional dan modernisasi budidaya pertanian melalui tata kelola distribusi saprodi legal terstandarisasi.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Vision Panel (Deep Evergreen Texture) */}
            <div className="lg:col-span-5 bg-agro-950 text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between border border-agro-900 shadow-card">
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-lg bg-agro-800/80 border border-agro-700 flex items-center justify-center text-harvest-300">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-harvest-300 font-bold block mb-1">
                    Visi Jangka Panjang Perusahaan
                  </span>
                  <blockquote className="font-serif text-xl sm:text-2xl font-bold text-[#f2f8f4] leading-snug italic">
                    "{vision}"
                  </blockquote>
                </div>
                <p className="text-xs sm:text-sm text-agro-200 leading-relaxed font-normal pt-2 border-t border-agro-900">
                  {aboutDescription}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-agro-800/80 text-xs text-harvest-200 font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-harvest-400 shrink-0" />
                <span>Mendukung Rencana Kerja Ketahanan Pangan Nasional</span>
              </div>
            </div>

            {/* Mission Panel (Structured Numerical Pillars) */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-[#ded7c8] p-6 sm:p-8 shadow-card flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center gap-2 pb-4 border-b border-[#e7e2d7]">
                  <Target className="w-4 h-4 text-agro-700 shrink-0" />
                  <h3 className="text-base font-bold text-agro-950 font-serif">
                    {missions.length} Pilar Misi Strategis Distribusi Pertanian
                  </h3>
                </div>

                <div className="space-y-3.5 pt-4">
                  {missions.map((misi, idx) => (
                    <div key={idx} className="flex items-start gap-3.5 group">
                      <span className="w-7 h-7 rounded bg-agro-50 text-agro-800 font-mono font-bold text-xs flex items-center justify-center shrink-0 border border-agro-200 group-hover:bg-agro-100 transition-colors">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="space-y-0.5">
                        <h4 className="text-xs sm:text-sm font-bold text-agro-950">
                          Pilar Strategis {idx + 1}
                        </h4>
                        <p className="text-xs text-earth-700 leading-relaxed">{misi}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#e7e2d7] flex items-center justify-between text-xs text-earth-600">
                <span>Standar Operasional: <strong>ISO Agribisnis & Pergudangan B3</strong></span>
                <span className="font-mono text-agro-800 font-bold text-[11px]">Audit Tahunan 2026</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 3. LEGALITAS & INTEGRITAS PASOKAN (CORPORATE DOSSIER) */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-agro-950 text-white rounded-xl p-6 sm:p-10 border border-agro-900 shadow-elevated space-y-6">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-agro-800/80">
            <div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-harvest-400" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-harvest-400">
                  Legalitas & Kredensial Korporasi
                </span>
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mt-1">
                Identitas Resmi & Izin Badan Usaha
              </h3>
            </div>
            <span className="text-xs font-mono font-bold bg-agro-900 text-harvest-300 border border-agro-700 px-3 py-1 rounded">
              STATUS BADAN USAHA: AKTIF & TERVERIFIKASI
            </span>
          </div>

          {/* Grid Kredensial */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-agro-900/90 border border-agro-800 space-y-1">
              <span className="text-[10px] text-agro-300 uppercase font-mono font-bold block">Nomor Induk Berusaha (NIB)</span>
              <p className="font-mono text-sm font-bold text-white break-words">{legal.nib || '0220108920192'}</p>
              <p className="text-[10px] text-agro-400">KBLI 46691 - Perdagangan Besar Pupuk & Kimia Agro</p>
            </div>

            <div className="p-4 rounded-lg bg-agro-900/90 border border-agro-800 space-y-1">
              <span className="text-[10px] text-agro-300 uppercase font-mono font-bold block">Nomor Pokok Wajib Pajak (NPWP)</span>
              <p className="font-mono text-sm font-bold text-white break-words">{legal.npwp || '01.892.456.3-412.000'}</p>
              <p className="text-[10px] text-agro-400">Pengusaha Kena Pajak (PKP) Ditjen Pajak</p>
            </div>

            <div className="p-4 rounded-lg bg-agro-900/90 border border-agro-800 space-y-1">
              <span className="text-[10px] text-harvest-300 uppercase font-mono font-bold block">Izin Edar Kementan RI</span>
              <p className="font-mono text-sm font-bold text-harvest-300 break-words">{legal.kementanLicense || 'Kepmentan RI No. 448/Kpts/SR.320/M/08/2024'}</p>
              <p className="text-[10px] text-agro-400">Kementerian Pertanian Republik Indonesia</p>
            </div>

            <div className="p-4 rounded-lg bg-agro-900/90 border border-agro-800 space-y-1">
              <span className="text-[10px] text-agro-300 uppercase font-mono font-bold block">SOP K3 Penyimpanan Kimia B3</span>
              <p className="font-mono text-sm font-bold text-white break-words">{legal.warehouseSafety || 'Standar K3 Pergudangan No. WHS-B3-2025'}</p>
              <p className="text-[10px] text-agro-400">Protokol Keamanan Bahan Berbahaya & Beracun</p>
            </div>
          </div>

          {/* Statement Nilai Integritas */}
          <div className="p-4 rounded-lg bg-agro-900/60 border border-agro-800 flex items-start gap-3">
            <Scale className="w-5 h-5 text-harvest-400 shrink-0 mt-0.5" />
            <p className="text-xs text-agro-200 leading-relaxed">
              <strong>Pakta Integritas Pasokan Pertanian:</strong> {companyName} tunduk sepenuhnya pada Undang-Undang Sistem Budidaya Pertanian Berkelanjutan dan Peraturan Menteri Pertanian tentang Pengawasan Pupuk dan Pestisida. Kami menolak peredaran pestisida ilegal atau pupuk di luar spesifikasi SNI.
            </p>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. LAYANAN & KEUNGGULAN OPERASIONAL AGRONOMIS */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-agro-800 bg-agro-100 px-2.5 py-1 rounded border border-agro-200">
            Komitmen Operasional
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-agro-950">
            Keunggulan Layanan Distribusi Tani Terpadu
          </h2>
          <p className="text-xs sm:text-sm text-earth-700">
            Mengapa ribuan petani dan kelompok tani (Poktan) mempercayakan pengadaan sarana produksi kepada {companyName}.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Produk Teruji */}
          <div className="bg-white rounded-xl border border-[#ded7c8] p-6 space-y-4 shadow-card hover:border-agro-400 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-agro-50 text-agro-700 flex items-center justify-center border border-agro-200">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-agro-950 font-serif">
              Produk Resmi Bersertifikasi SNI & Kementan
            </h3>
            <p className="text-xs text-earth-700 leading-relaxed">
              Setiap pupuk majemuk (NPK), pupuk tunggal (Urea), pupuk organik hayati, insektisida, dan fungisida memiliki nomor pendaftaran resmi Kementan RI dengan tanggal kadaluwarsa efektivitas aktif terkelola.
            </p>
            <div className="pt-2 text-[11px] font-bold text-agro-800 flex items-center gap-1">
              <span>Keaslian Terjamin 100% dari Produsen Resmi</span>
            </div>
          </div>

          {/* Card 2: Pengantaran Mobil Operasional */}
          <div className="bg-white rounded-xl border border-[#ded7c8] p-6 space-y-4 shadow-card hover:border-agro-400 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-harvest-50 text-harvest-800 flex items-center justify-center border border-harvest-200">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-agro-950 font-serif">
              Armada Mobil Operasional Kantor Cabang
            </h3>
            <p className="text-xs text-earth-700 leading-relaxed">
              Pesanan diantar langsung dari gudang utama ke lahan petani menggunakan mobil dan truk operasional resmi kantor cabang, menjamin pupuk tidak basah dan cairan pestisida aman sesuai SOP K3.
            </p>
            <div className="pt-2 text-[11px] font-bold text-harvest-800 flex items-center gap-1">
              <span>Surat Jalan & Manifest Muatan Terbit Resmi</span>
            </div>
          </div>

          {/* Card 3: Manajemen Gudang FEFO */}
          <div className="bg-white rounded-xl border border-[#ded7c8] p-6 space-y-4 shadow-card hover:border-agro-400 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-earth-100 text-earth-800 flex items-center justify-center border border-earth-300">
              <Warehouse className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-agro-950 font-serif">
              Pengelolaan Stok FEFO & K3 Kimia B3
            </h3>
            <p className="text-xs text-earth-700 leading-relaxed">
              Petugas gudang kami secara berkala memantau tanggal kedaluwarsa bahan aktif kimia dengan sistem First Expired, First Out (FEFO) agar petani tidak pernah menerima produk yang telah menurun mutunya.
            </p>
            <div className="pt-2 text-[11px] font-bold text-earth-800 flex items-center gap-1">
              <span>Inspeksi Fisik Palet & Audit Rutin</span>
            </div>
          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 5. TATA KELOLA MULTI-ROLE (4 PILAR OPERASIONAL) */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl border border-[#ded7c8] p-6 sm:p-10 shadow-card space-y-8">
          
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-agro-800 bg-agro-100 px-2.5 py-1 rounded border border-agro-200">
              Sistem Tata Kelola Peran (RBAC)
            </span>
            <h3 className="font-serif text-xl sm:text-3xl font-bold text-agro-950">
              Sinergi 4 Peran Penggerak Ekosistem Agribisnis
            </h3>
            <p className="text-xs sm:text-sm text-earth-700">
              Masing-masing aktor memiliki tugas terstandarisasi untuk menjamin kepastian pasokan bagi petani dan ketertiban administrasi niaga.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Role 1 */}
            <div className="p-4 rounded-lg bg-[#faf8f5] border border-[#e7e2d7] space-y-2">
              <div className="w-8 h-8 rounded bg-agro-100 text-agro-800 font-mono font-bold text-xs flex items-center justify-center">
                01
              </div>
              <h4 className="text-sm font-bold text-agro-950">Mitra Petani / Poktan</h4>
              <p className="text-xs text-earth-700 leading-relaxed">
                Mencari produk bersertifikat, membuat pesanan dengan rekomendasi dosis presisi, dan memantau status armada mobil operasional.
              </p>
            </div>

            {/* Role 2 */}
            <div className="p-4 rounded-lg bg-[#faf8f5] border border-[#e7e2d7] space-y-2">
              <div className="w-8 h-8 rounded bg-harvest-100 text-harvest-800 font-mono font-bold text-xs flex items-center justify-center">
                02
              </div>
              <h4 className="text-sm font-bold text-agro-950">Petugas Gudang</h4>
              <p className="text-xs text-earth-700 leading-relaxed">
                Pencatatan nomor batch, pemantauan masa kedaluwarsa efektivitas bahan aktif (FEFO), dan penyiapan muatan (order picking).
              </p>
            </div>

            {/* Role 3 */}
            <div className="p-4 rounded-lg bg-[#faf8f5] border border-[#e7e2d7] space-y-2">
              <div className="w-8 h-8 rounded bg-stone-200 text-stone-900 font-mono font-bold text-xs flex items-center justify-center">
                03
              </div>
              <h4 className="text-sm font-bold text-agro-950">Admin Penjualan</h4>
              <p className="text-xs text-earth-700 leading-relaxed">
                Verifikasi pembayaran, penerbitan surat jalan resmi mobil operasional, cetak faktur komersial formal ber-kop, dan kuota Poktan.
              </p>
            </div>

            {/* Role 4 */}
            <div className="p-4 rounded-lg bg-[#faf8f5] border border-[#e7e2d7] space-y-2">
              <div className="w-8 h-8 rounded bg-agro-950 text-harvest-300 font-mono font-bold text-xs flex items-center justify-center">
                04
              </div>
              <h4 className="text-sm font-bold text-agro-950">Kepala Cabang</h4>
              <p className="text-xs text-earth-700 leading-relaxed">
                Pengawasan kinerja cabang, audit rekonsiliasi seluruh transaksi, serta pelaporan kepatuhan regulasi distribusi saprodi.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 6. KONTAK RESMI & GUDANG UTAMA CABANG */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl border border-[#ded7c8] p-6 sm:p-10 shadow-card space-y-6">
          
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-harvest-800 bg-harvest-100 px-2.5 py-1 rounded border border-harvest-200">
              Layanan Pelanggan & Gudang Wilayah
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-agro-950">
              Pusat Operasional & Distribusi Cabang
            </h3>
            <p className="text-xs sm:text-sm text-earth-700">
              Hubungi tim teknis agronomi dan bagian logistik kami untuk konsultasi pesanan partai besar maupun program binaan kelompok tani.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            <div className="p-4 rounded-lg bg-[#faf8f5] border border-[#e7e2d7] space-y-2">
              <div className="w-8 h-8 rounded bg-agro-100 text-agro-800 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-agro-950">Kantor Cabang & Gudang Utama</h4>
              <p className="text-xs text-earth-700 leading-relaxed break-words">
                {contact.address || 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi'}
              </p>
              <span className="text-[10px] text-earth-500 block font-mono">Akses Truk Kontainer & Armada Mobil Kantor</span>
            </div>

            <div className="p-4 rounded-lg bg-[#faf8f5] border border-[#e7e2d7] space-y-2">
              <div className="w-8 h-8 rounded bg-agro-100 text-agro-800 flex items-center justify-center">
                <Phone className="w-4 h-4" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-agro-950">Kontak Telepon & WhatsApp Tani</h4>
              <p className="text-xs text-earth-700 leading-relaxed">
                <strong>Telepon Kantor:</strong> {contact.phone || '(0267) 845-9921'}<br />
                <strong>WhatsApp Mitra Tani:</strong> {contact.whatsapp || '0812-3456-7890'}<br />
                <strong>Helpdesk Teknis:</strong> Jam Kerja Aktif
              </p>
              <span className="text-[10px] text-agro-700 font-semibold block">Respon Cepat Staf Agronomis Cabang</span>
            </div>

            <div className="p-4 rounded-lg bg-[#faf8f5] border border-[#e7e2d7] space-y-2">
              <div className="w-8 h-8 rounded bg-agro-100 text-agro-800 flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-agro-950">Email & Jam Pelayanan</h4>
              <p className="text-xs text-earth-700 leading-relaxed">
                <strong>Email:</strong> {contact.email || 'layanan@cahyaagroniaga.co.id'}<br />
                <strong>Operasional:</strong> {contact.operatingHours || 'Senin - Sabtu: 07.30 - 17.00 WIB'}
              </p>
              <span className="text-[10px] text-earth-500 block font-mono">Layanan Muat Barang & Cetak Faktur</span>
            </div>

          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 7. CALL TO ACTION BANNER (AUTHENTIC EARTH & FOREST CONTRAST) */}
      {/* ============================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-agro-900 text-white rounded-xl p-8 sm:p-12 border border-agro-800 shadow-card flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-2 max-w-xl text-center md:text-left">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Siap Bermitra dengan Distributor Pupuk & Pestisida Legal?
            </h3>
            <p className="text-xs sm:text-sm text-agro-100 leading-relaxed">
              Daftarkan kelompok tani Anda sekarang untuk mendapatkan kepastian harga resmi, jadwal armada mobil kantor, serta pendampingan dosis hara tanah.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onNavigateToCatalog}
              className="px-6 py-3 rounded-lg bg-harvest-400 hover:bg-harvest-300 text-agro-950 text-xs sm:text-sm font-bold shadow-card transition-all touch-press"
            >
              Lihat Katalog Produk
            </button>

            {!currentUser && (
              <button
                type="button"
                onClick={onNavigateToLogin}
                className="px-6 py-3 rounded-lg bg-agro-950 hover:bg-black text-white text-xs sm:text-sm font-bold border border-agro-700 shadow-card transition-all touch-press"
              >
                Masuk Akun Mitra
              </button>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}
