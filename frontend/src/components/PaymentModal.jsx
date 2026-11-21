import React, { useState } from 'react';
import { X, CheckCircle, Copy, Clock, QrCode, ShieldCheck } from 'lucide-react';

export default function PaymentModal({
  isOpen,
  onClose,
  order,
  onPaymentSuccess,
}) {
  if (!isOpen || !order) return null;

  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const vaNumber = `88019${order.id || 102}9810283`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(vaNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirmPayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onPaymentSuccess(order.id || order.orderNumber);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-agro-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-xl max-w-md w-full max-h-[92vh] shadow-float overflow-hidden border border-[#ded7c8] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-agro-950 text-white flex justify-between items-center shrink-0 border-b border-agro-900">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-agro-800 text-harvest-300 border border-agro-700">
              Instruksi Tagihan Resmi
            </span>
            <h2 className="font-serif text-lg sm:text-xl font-bold mt-1 text-white">Pembayaran Produk</h2>
            <p className="text-xs text-agro-200 font-mono">
              No. Pesanan: {order.orderNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-agro-900 hover:bg-agro-800 text-agro-200 hover:text-white transition-colors shrink-0"
            title="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-4 text-center overflow-y-auto flex-1 bg-[#faf8f5]">
          
          {/* Tagihan Amount */}
          <div className="p-4 bg-white rounded-xl border border-[#ded7c8] shadow-card">
            <span className="text-xs font-semibold text-earth-600 block">Total Nilai Tagihan:</span>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-agro-950 block mt-1">
              Rp {order.grandTotal?.toLocaleString('id-ID')}
            </span>
            <span className="text-[11px] text-earth-500 mt-1 block">
              Faktur / Invoice: <strong className="font-mono text-agro-900">{order.invoice?.number || 'INV-20261102-0045'}</strong>
            </span>
          </div>

          {/* VA / QRIS Details */}
          {order.paymentMethod === 'QRIS' ? (
            <div className="p-4 border border-[#ded7c8] rounded-xl space-y-2 bg-white shadow-card flex flex-col items-center">
              <QrCode className="w-24 h-24 text-agro-950" />
              <p className="text-xs font-bold text-agro-950 font-serif">Pindai QRIS Standar Petani Indonesia</p>
              <p className="text-[11px] text-earth-600">Dukungan GoPay, OVO, ShopeePay, Mobile Banking (BCA, BRI, Mandiri, BNI)</p>
            </div>
          ) : (
            <div className="p-4 border border-[#ded7c8] rounded-xl space-y-2.5 bg-white shadow-card text-left">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-earth-700">Nomor Rekening VA ({order.paymentMethod}):</span>
                <span className="text-[10px] font-mono font-bold text-agro-900 bg-agro-100 px-2 py-0.5 rounded">
                  VERIFIKASI REAL-TIME
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-[#faf8f5] border border-[#e7e2d7] rounded-lg">
                <span className="font-mono text-base font-bold text-agro-950 tracking-wider">
                  {vaNumber}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-xs font-bold text-agro-700 hover:text-agro-900 touch-press"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Tersalin!' : 'Salin'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Countdown & Security */}
          <div className="flex items-center justify-center gap-2 text-xs text-harvest-900 bg-harvest-50 p-2.5 rounded-lg border border-harvest-200">
            <Clock className="w-4 h-4 shrink-0 text-harvest-700" />
            <span>Selesaikan pembayaran dalam batas waktu <strong>24 jam</strong></span>
          </div>

        </div>

        {/* Actions */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#ded7c8] space-y-2 shrink-0">
          <button
            type="button"
            disabled={isProcessing}
            onClick={handleConfirmPayment}
            className="w-full py-2.5 px-4 rounded-lg bg-agro-700 hover:bg-agro-800 text-white font-bold text-xs shadow-card flex items-center justify-center gap-2 transition-all disabled:opacity-70 touch-press"
          >
            {isProcessing ? (
              <span>Memverifikasi Pembayaran Bank...</span>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Konfirmasi Pembayaran (Simulasi Lunas)</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-xs font-semibold text-earth-600 hover:text-agro-950 transition-colors"
          >
            Bayar Nanti (Cek di Menu Riwayat Pesanan)
          </button>
        </div>

      </div>
    </div>
  );
}
