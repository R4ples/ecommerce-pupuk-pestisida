import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck, Truck, Sprout } from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems = [],
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  currentUser,
  onRequireLogin,
}) {
  if (!isOpen) return null;

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const estimatedShipping = cartItems.length > 0 ? 25000 : 0;
  const grandTotal = subtotal + estimatedShipping;

  const handleCheckoutClick = () => {
    if (!currentUser) {
      onRequireLogin('Untuk membuat pesanan dan melakukan pembayaran, silakan masuk ke akun Anda.');
      return;
    }
    if (cartItems.length === 0) return;
    onProceedToCheckout();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-agro-950/60 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
        <div className="w-screen max-w-md bg-white shadow-float flex flex-col border-l border-[#ded7c8]">
          
          {/* Header */}
          <div className="p-4 sm:p-5 bg-agro-950 text-white flex items-center justify-between shrink-0 border-b border-agro-900">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-agro-800 text-harvest-300 border border-agro-700">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold font-serif leading-tight">Keranjang Produk</h2>
                <p className="text-[11px] text-agro-200">
                  {cartItems.reduce((sum, i) => sum + i.quantity, 0)} produk kebutuhan tani
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-agro-900 hover:bg-agro-800 text-agro-200 hover:text-white transition-colors"
              title="Tutup keranjang"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#faf8f5]">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-xl bg-agro-50 text-agro-600 flex items-center justify-center border border-agro-200">
                  <ShoppingBag className="w-8 h-8 opacity-60" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-bold text-agro-950">Keranjang Masih Kosong</h3>
                  <p className="text-xs text-earth-600 mt-1 max-w-xs leading-relaxed">
                    Anda belum memilih pupuk atau pestisida. Silakan telusuri katalog untuk melengkapi kebutuhan lahan tani Anda.
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-agro-700 hover:bg-agro-800 text-white shadow-card transition-all touch-press"
                >
                  Buka Katalog Produk
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 sm:p-3.5 rounded-xl border border-[#ded7c8] bg-white hover:border-agro-400 transition-all flex gap-3 items-center shadow-card"
                >
                  {/* Thumbnail: uncropped object-contain */}
                  <div className="w-16 h-16 rounded-lg bg-[#faf8f5] border border-[#e7e2d7] p-1 flex items-center justify-center shrink-0">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          item.type === 'PESTISIDA'
                            ? 'bg-pesticide-50 text-pesticide-800 border border-pesticide-200'
                            : 'bg-agro-50 text-agro-800 border border-agro-200'
                        }`}
                      >
                        {item.type}
                      </span>
                      {item.packagingSize && (
                        <span className="text-[10px] text-earth-500 font-mono font-medium">
                          {item.packagingSize}
                        </span>
                      )}
                    </div>

                    <h4 className="text-xs font-bold text-agro-950 break-words leading-snug mt-1 font-serif">
                      {item.name}
                    </h4>

                    <p className="text-xs font-bold text-agro-800 mt-0.5 font-mono">
                      Rp {Number(item.price || 0).toLocaleString('id-ID')}
                      <span className="text-[10px] font-normal text-earth-500 font-sans"> / {item.unit || 'Unit'}</span>
                    </p>

                    {/* Quantity controls */}
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#f0ede6]">
                      <div className="flex items-center border border-[#ded7c8] rounded-md bg-[#faf8f5]">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-earth-200/80 text-earth-700 rounded-l-md transition-colors"
                          title="Kurangi kuantitas"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold font-mono text-agro-950 min-w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="p-1 hover:bg-earth-200/80 text-earth-700 rounded-r-md transition-colors"
                          title="Tambah kuantitas"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold font-mono text-agro-950">
                          Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                        </span>
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="p-1 text-earth-400 hover:text-pesticide-700 hover:bg-pesticide-50 rounded transition-colors"
                          title="Hapus dari keranjang"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {cartItems.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-[#ded7c8] bg-white space-y-3 shrink-0">
              <div className="space-y-1.5 text-xs text-earth-700">
                <div className="flex justify-between">
                  <span>Subtotal Nilai Produk:</span>
                  <span className="font-mono font-bold text-agro-950">
                    Rp {subtotal.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between items-start gap-2">
                  <span className="flex items-center gap-1 min-w-0">
                    <Truck className="w-3.5 h-3.5 text-agro-700 shrink-0 mt-0.5" />
                    <span className="break-words">Armada Mobil Operasional Kantor:</span>
                  </span>
                  <span className="font-mono font-bold text-agro-950 shrink-0">
                    Rp {estimatedShipping.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#ded7c8] text-xs sm:text-sm font-bold text-agro-950">
                  <span className="font-serif">Total Nilai Tagihan:</span>
                  <span className="text-agro-800 text-sm sm:text-base font-bold font-mono">
                    Rp {grandTotal.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Legal Notice */}
              <div className="p-2.5 rounded-lg bg-agro-50 border border-agro-200 text-[11px] text-agro-900 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-agro-700 shrink-0 mt-0.5" />
                <span className="leading-snug">
                  Barang dikirim resmi dengan Surat Jalan & Faktur Komersial bertanda tangan legal kantor cabang.
                </span>
              </div>

              {/* Action Button */}
              <button
                onClick={handleCheckoutClick}
                className="w-full py-3 px-4 rounded-lg bg-agro-700 hover:bg-agro-800 text-white font-bold text-xs sm:text-sm shadow-card flex items-center justify-center gap-2 transition-all touch-press"
              >
                <span>Lanjut ke Formulir Pemesanan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
