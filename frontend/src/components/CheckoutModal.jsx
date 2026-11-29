import React, { useState } from 'react';
import { X, MapPin, Truck, CreditCard, ShieldCheck, CheckCircle2, Sprout } from 'lucide-react';

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems = [],
  currentUser,
  onSubmitOrder,
}) {
  if (!isOpen) return null;

  const [recipientName, setRecipientName] = useState(currentUser?.fullName || '');
  const [recipientPhone, setRecipientPhone] = useState(currentUser?.phoneNumber || '081298457812');
  const [shippingAddress, setShippingAddress] = useState(
    currentUser?.address || 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi'
  );
  const shippingCourier = 'Mobil Operasional Kantor (Diantar Langsung dari Gudang)';
  const [paymentMethod, setPaymentMethod] = useState('BRI_VA');
  const [shippingNotes, setShippingNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost = 25000;
  const grandTotal = subtotal + shippingCost;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!recipientName || !recipientPhone || !shippingAddress) {
      alert('Mohon lengkapi nama penerima, nomor telepon, dan alamat pengiriman lahan.');
      return;
    }

    setIsSubmitting(true);

    const orderData = {
      orderNumber: `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(10000 + Math.random() * 90000)}`,
      orderDate: new Date().toLocaleString('id-ID'),
      userId: currentUser?.id ?? null,
      customerEmail: currentUser?.email ? currentUser.email.toLowerCase().trim() : null,
      customerName: currentUser?.fullName || recipientName,
      customerPhone: currentUser?.phoneNumber || recipientPhone,
      items: cartItems.map((item) => ({
        id: item.id,
        name: item.name,
        qty: item.quantity,
        price: item.price,
        unit: item.unit,
        packagingSize: item.packagingSize,
        type: item.type,
      })),
      totalAmount: subtotal,
      shippingCost,
      grandTotal,
      recipientName,
      recipientPhone,
      shippingAddress,
      shippingCourier,
      paymentMethod,
      shippingNotes,
      keterangan: shippingNotes,
      notes: shippingNotes,
      status: 'MENUNGGU_PEMBAYARAN',
      paymentStatus: 'UNPAID',
      trackingNumber: '',
      invoice: {
        number: `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'ISSUED',
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('id-ID'),
      },
    };

    setTimeout(() => {
      setIsSubmitting(false);
      onSubmitOrder(orderData);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-agro-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[92vh] shadow-float overflow-hidden border border-[#ded7c8] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-agro-950 text-white flex justify-between items-center shrink-0 border-b border-agro-900">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-agro-800 text-harvest-300 border border-agro-700">
              Formulir Transaksi Produk
            </span>
            <h2 className="font-serif text-lg sm:text-xl font-bold mt-1 text-white">Formulir Pemesanan & Pengiriman</h2>
            <p className="text-xs text-agro-200">
              Pengiriman resmi pupuk & pestisida langsung ke lokasi lahan petani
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

        {/* Form Body */}
        <form id="checkout-form" onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 bg-[#faf8f5]">
          
          {/* Ringkasan Item Pesanan */}
          <div className="p-4 rounded-xl bg-white border border-[#ded7c8] space-y-2.5 shadow-card">
            <h3 className="text-xs font-bold text-agro-950 uppercase tracking-wide font-mono">
              Produk Kebutuhan Tani ({cartItems.length} Komoditas)
            </h3>
            <div className="divide-y divide-[#f0ede6] max-h-40 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div key={item.id} className="py-2.5 flex justify-between items-start text-xs gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="font-serif font-bold text-agro-950 break-words block leading-snug">
                      {item.name}
                    </span>
                    <span className="text-earth-600 text-[11px] block mt-0.5 font-mono">
                      {item.packagingSize} • {item.quantity} x Rp {item.price.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <span className="font-bold font-mono text-agro-950 shrink-0 text-right">
                    Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Data Penerima & Alamat */}
          <div className="p-4 rounded-xl bg-white border border-[#ded7c8] space-y-3 shadow-card">
            <div className="flex items-center gap-2 text-xs font-bold text-agro-950 font-serif">
              <MapPin className="w-4 h-4 text-agro-700 shrink-0" />
              <span>Lokasi Pengiriman (Domisili / Titik Lahan Petani)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-earth-700 mb-1">
                  Nama Penerima / Kelompok Tani *
                </label>
                <input
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#ded7c8] text-xs font-medium focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-earth-700 mb-1">
                  No. WhatsApp / Telepon Aktif *
                </label>
                <input
                  type="tel"
                  required
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#ded7c8] text-xs font-medium focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-earth-700 mb-1">
                Alamat Lengkap Lahan / Gudang Poktan (Dusun, RT/RW, Desa, Kecamatan, Kab) *
              </label>
              <textarea
                required
                rows={2}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#ded7c8] text-xs font-medium focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-earth-700 mb-1">
                Catatan Pengiriman / Keterangan (Tercetak di Surat Jalan Resmi)
              </label>
              <textarea
                rows={2}
                value={shippingNotes}
                onChange={(e) => setShippingNotes(e.target.value)}
                placeholder="Contoh: Kebutuhan tanam blok utara / Titipkan di posko kelompok tani Sukamaju"
                className="w-full px-3 py-2 rounded-lg border border-[#ded7c8] text-xs font-medium focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950 leading-relaxed"
              />
            </div>
          </div>

          {/* Layanan Pengiriman Resmi */}
          <div className="p-4 rounded-xl bg-white border border-[#ded7c8] space-y-2.5 shadow-card">
            <div className="flex items-center gap-2 text-xs font-bold text-agro-950 font-serif">
              <Truck className="w-4 h-4 text-agro-700 shrink-0" />
              <span>Metode Angkut Resmi Cabang</span>
            </div>

            <div className="p-3.5 rounded-lg border border-agro-300 bg-agro-50/70 flex items-start gap-3">
              <div className="p-2 rounded bg-agro-700 text-white shrink-0 mt-0.5">
                <Truck className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1">
                  <h4 className="text-xs font-bold text-agro-950 font-serif">
                    Armada Mobil Operasional Kantor (Langsung dari Gudang Cabang)
                  </h4>
                  <span className="font-mono text-xs font-bold text-agro-900 shrink-0">Rp 25.000</span>
                </div>
                <p className="text-[11px] text-earth-700 mt-1 leading-relaxed">
                  Armada berizin angkut bahan agrokimia menjamin pupuk terlindung dari cuaca basah dan botol pestisida aman sesuai SOP K3 Pertanian.
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-agro-900 bg-agro-100 px-2 py-0.5 rounded">
                  <ShieldCheck className="w-3.5 h-3.5 text-agro-700 shrink-0" />
                  <span>Kepatuhan K3 Pengangkutan B3 Pertanian</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pilihan Metode Pembayaran */}
          <div className="p-4 rounded-xl bg-white border border-[#ded7c8] space-y-2.5 shadow-card">
            <div className="flex items-center gap-2 text-xs font-bold text-agro-950 font-serif">
              <CreditCard className="w-4 h-4 text-agro-700 shrink-0" />
              <span>Kanal Pembayaran Resmi</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'BRI_VA', name: 'BRI Virtual Account', code: 'BRI-VA' },
                { id: 'MANDIRI_VA', name: 'Mandiri Livin', code: 'MANDIRI' },
                { id: 'BCA_VA', name: 'BCA Virtual Account', code: 'BCA-VA' },
                { id: 'QRIS', name: 'QRIS Mitra Tani', code: 'QRIS' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`p-2.5 rounded-lg border text-left text-xs transition-all touch-press ${
                    paymentMethod === m.id
                      ? 'border-agro-700 bg-agro-50 text-agro-950 font-bold shadow-xs'
                      : 'border-[#ded7c8] hover:border-agro-300 text-earth-700 bg-[#faf8f5]'
                  }`}
                >
                  <p className="font-mono font-bold">{m.code}</p>
                  <p className="text-[10px] text-earth-500 font-normal leading-tight mt-0.5">{m.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Rincian Biaya Akhir */}
          <div className="p-4 rounded-xl bg-agro-50 border border-agro-200/80 space-y-1.5 text-xs">
            <div className="flex justify-between text-earth-700">
              <span>Nilai Subtotal Produk:</span>
              <span className="font-mono font-bold text-agro-950">
                Rp {subtotal.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between text-earth-700">
              <span>Tarif Mobil Operasional Cabang:</span>
              <span className="font-mono font-bold text-agro-950">
                Rp {shippingCost.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between text-xs sm:text-sm font-bold text-agro-950 pt-2 border-t border-agro-200">
              <span className="font-serif">Total Nilai Transaksi:</span>
              <span className="text-agro-900 text-sm sm:text-base font-bold font-mono">
                Rp {grandTotal.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

        </form>

        {/* Footer Submit */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#ded7c8] flex flex-col sm:flex-row justify-end items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-bold rounded-lg bg-earth-100 hover:bg-earth-200 text-earth-800 transition-colors text-center touch-press"
          >
            Batal
          </button>
          <button
            type="submit"
            form="checkout-form"
            disabled={isSubmitting}
            className="px-6 py-2.5 text-xs font-bold rounded-lg bg-agro-700 hover:bg-agro-800 text-white shadow-card flex items-center justify-center gap-2 disabled:opacity-70 transition-all touch-press"
          >
            {isSubmitting ? (
              <span>Memproses Pesanan Produk...</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Konfirmasi & Terbitkan Pesanan</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
