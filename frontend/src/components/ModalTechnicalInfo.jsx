import React from 'react';
import { X, Award, FileText, FlaskConical, AlertTriangle, Calendar, CheckCircle2, ShieldCheck, Sprout } from 'lucide-react';

export default function ModalTechnicalInfo({ product, isOpen, onClose }) {
  if (!isOpen || !product) return null;

  const isPesticide = product.type === 'PESTISIDA';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-agro-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[92vh] shadow-float overflow-hidden border border-[#ded7c8] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header Modal */}
        <div className={`p-4 sm:p-5 text-white flex justify-between items-start shrink-0 border-b ${
          isPesticide 
            ? 'bg-pesticide-950 border-pesticide-900' 
            : 'bg-agro-950 border-agro-900'
        }`}>
          <div className="space-y-1 pr-3">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                isPesticide ? 'bg-pesticide-900 text-pesticide-200 border border-pesticide-800' : 'bg-agro-800 text-harvest-300 border border-agro-700'
              }`}>
                Lembar Data Agronomi & Spesifikasi Teknis
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/30 text-earth-300">
                SKU: {product.sku}
              </span>
            </div>
            <h2 className="font-serif text-lg sm:text-xl font-bold text-white leading-snug break-words">
              {product.name}
            </h2>
            <p className="text-xs text-agro-200">
              {product.brand || 'Standar Pertanian Bersertifikat'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-black/20 hover:bg-black/40 text-white transition-colors shrink-0"
            title="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 bg-[#faf8f5]">
          
          {/* Izin Edar Kementan RI */}
          <div className="p-3.5 rounded-xl bg-white border border-[#ded7c8] flex items-start gap-3 shadow-card">
            <Award className="w-5 h-5 text-harvest-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5 flex-1 min-w-0">
              <p className="text-[10px] font-mono font-bold text-earth-500 uppercase tracking-wide">
                Legalitas & Registrasi Kementan RI
              </p>
              <p className="text-xs sm:text-sm font-bold text-agro-950 break-words font-mono">
                No. Registrasi: <span className="text-agro-800 font-extrabold">{product.registrationNumber || 'RI. 01010120237890'}</span>
              </p>
              <p className="text-[11px] text-earth-600 leading-relaxed">
                Telah terverifikasi dan memenuhi standar uji efektivitas biologis Kementerian Pertanian Republik Indonesia.
              </p>
            </div>
          </div>

          {/* Komposisi & Bahan Aktif */}
          <div className="p-3.5 rounded-xl bg-white border border-[#ded7c8] space-y-2 shadow-card">
            <div className="flex items-center gap-2 text-agro-950 font-serif font-bold text-xs sm:text-sm">
              <FlaskConical className="w-4 h-4 text-agro-700 shrink-0" />
              <span>Komposisi & Formulasi Bahan Aktif:</span>
            </div>
            <p className="text-xs text-earth-800 leading-relaxed break-words font-mono">
              {product.activeIngredient || 'Bahan aktif berimbang formulasi konsentrat suspensi teruji.'}
            </p>
            <div className="text-[10px] font-mono font-bold text-agro-900 bg-agro-50 px-2 py-0.5 rounded border border-agro-200 inline-block">
              Kemasan Standar Pabrik: {product.packagingSize} ({product.unit})
            </div>
          </div>

          {/* Rekomendasi Dosis & Tata Cara Aplikasi */}
          <div className="p-3.5 rounded-xl bg-white border border-[#ded7c8] space-y-2 shadow-card">
            <div className="flex items-center gap-2 text-harvest-900 font-serif font-bold text-xs sm:text-sm">
              <FileText className="w-4 h-4 text-harvest-700 shrink-0" />
              <span>Rekomendasi Dosis & Tata Cara Aplikasi Agronomis:</span>
            </div>
            <p className="text-xs text-earth-800 leading-relaxed whitespace-pre-line break-words">
              {product.dosageInstruction || '1.0 - 2.0 ml/Liter air. Semprotkan merata pada stomata daun dan pangkal batang pada pagi (06.00-09.00) atau sore hari (16.00-18.00).'}
            </p>
          </div>

          {/* Sasaran Hama / Spektrum Tanaman */}
          <div className="p-3.5 rounded-xl bg-white border border-[#ded7c8] space-y-1 shadow-card">
            <h4 className="text-[10px] font-mono font-bold text-earth-500 uppercase tracking-wide">
              Spektrum Tanaman & Sasaran Hama / Gulma:
            </h4>
            <p className="text-xs text-earth-800 leading-relaxed break-words">
              {product.targetPestsOrCrops || 'Padi Sawah, Cabai Merah, Bawang Merah, Tomat, Jagung, dan Tanaman Pangan Nusantara.'}
            </p>
          </div>

          {/* Peringatan Bahaya Toksisitas & K3 Pertanian (Khusus Pestisida) */}
          {isPesticide && (
            <div className="p-3.5 rounded-xl bg-pesticide-50 border border-pesticide-300 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-pesticide-700 shrink-0 mt-0.5" />
              <div className="text-xs text-pesticide-950 space-y-1.5 flex-1 min-w-0">
                <p className="font-serif font-bold text-xs sm:text-sm text-pesticide-900">
                  Protokol Keamanan & K3 Pestisida (Bahan Kimia Terbatas B3):
                </p>
                <p className="leading-relaxed">
                  • Klasifikasi Toksisitas: <strong className="font-mono font-bold">{product.safetyClassification || 'Kelas II - Cukup Berbahaya'}</strong>.
                </p>
                <p className="leading-relaxed">
                  • Wajib menggunakan Alat Pelindung Diri (APD): Masker respirator, sarung tangan karet nitril, dan kacamata pelindung.
                </p>
                <p className="leading-relaxed">
                  • Simpan di gudang berventilasi, terkunci, serta terlindung dari paparan sinar matahari langsung.
                </p>
              </div>
            </div>
          )}

          {/* SOP Gudang */}
          <div className="flex items-center gap-2 text-[11px] text-earth-600 pt-2 border-t border-[#ded7c8]">
            <Calendar className="w-4 h-4 text-agro-700 shrink-0" />
            <span>
              Nomor Batch & Masa Kedaluwarsa Efektivitas Bahan Aktif dipantau berkala oleh <strong>Petugas Gudang</strong> sesuai standar FEFO.
            </span>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-[#ded7c8] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold rounded-lg bg-agro-900 hover:bg-agro-950 text-white transition-colors touch-press shadow-card"
          >
            Tutup Lembar Spesifikasi
          </button>
        </div>

      </div>
    </div>
  );
}
