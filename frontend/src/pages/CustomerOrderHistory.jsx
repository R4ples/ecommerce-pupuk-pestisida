import React, { useState } from 'react';
import { 
  Package, 
  Clock, 
  CreditCard, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Search, 
  Ban, 
  X, 
  CheckSquare, 
  ShieldCheck, 
  CheckCheck, 
  AlertCircle,
  History,
  Sprout
} from 'lucide-react';
import { toast } from 'react-toastify';

export default function CustomerOrderHistory({
  orders = [],
  onPayOrder,
  onCancelOrder,
  onViewInvoice,
  onConfirmReceived,
}) {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // State Modal Konfirmasi Penerimaan Barang
  const [confirmingOrder, setConfirmingOrder] = useState(null);
  const [selectedOrderForHistory, setSelectedOrderForHistory] = useState(null);
  const [receiverName, setReceiverName] = useState('');
  const [receiveNotes, setReceiveNotes] = useState('');
  const [checklist, setChecklist] = useState({
    packaging: true,
    quantity: true,
    batchOk: true,
  });

  const handleOpenConfirmModal = (order) => {
    setConfirmingOrder(order);
    setReceiverName(order.recipientName || order.customerName || '');
    setReceiveNotes('Barang diterima lengkap, segel resmi utuh & sesuai pesanan');
    setChecklist({ packaging: true, quantity: true, batchOk: true });
  };

  const handleSubmitConfirmReceived = (e) => {
    e.preventDefault();
    if (!confirmingOrder) return;
    if (!checklist.packaging || !checklist.quantity) {
      toast.warning('Harap centang verifikasi pemeriksaan fisik barang dan jumlah produk!');
      return;
    }

    if (onConfirmReceived) {
      onConfirmReceived(confirmingOrder.id || confirmingOrder.orderNumber, {
        receivedBy: receiverName.trim() || confirmingOrder.recipientName || 'Mitra Petani',
        notes: receiveNotes.trim(),
      });
    }

    setConfirmingOrder(null);
  };

  const filteredOrders = orders.filter((order) => {
    const matchesFilter = filterStatus === 'ALL' ? true : order.status === filterStatus;
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items?.some((i) => i.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (order.trackingNumber && order.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status, paymentStatus) => {
    switch (status) {
      case 'MENUNGGU_PEMBAYARAN':
        if (paymentStatus === 'PAID') {
          return (
            <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-blue-50 text-blue-900 border border-blue-200 flex items-center gap-1.5 shrink-0">
              <Clock className="w-3.5 h-3.5 shrink-0 text-blue-700" />
              <span>Menunggu Verifikasi Admin</span>
            </span>
          );
        }
        return (
          <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-harvest-100 text-harvest-900 border border-harvest-300 flex items-center gap-1.5 shrink-0">
            <Clock className="w-3.5 h-3.5 shrink-0 text-harvest-700" />
            <span>Menunggu Pembayaran</span>
          </span>
        );
      case 'DIBAYAR':
        return (
          <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-stone-100 text-stone-900 border border-stone-300 flex items-center gap-1.5 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-agro-700" />
            <span>Terverifikasi Lunas</span>
          </span>
        );
      case 'DIPROSES_GUDANG':
        return (
          <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-agro-100 text-agro-900 border border-agro-300 flex items-center gap-1.5 shrink-0">
            <Package className="w-3.5 h-3.5 shrink-0 text-agro-700" />
            <span>Diproses Gudang (Audit FEFO)</span>
          </span>
        );
      case 'DIKIRIM':
        return (
          <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-agro-800 text-white flex items-center gap-1.5 shrink-0">
            <Truck className="w-3.5 h-3.5 shrink-0 text-harvest-300" />
            <span>Mobil Kantor Dalam Pengantaran</span>
          </span>
        );
      case 'SELESAI':
        return (
          <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-agro-50 text-agro-900 border border-agro-300 flex items-center gap-1.5 shrink-0">
            <CheckCheck className="w-3.5 h-3.5 shrink-0 text-agro-700" />
            <span>Pesanan Selesai Diterima</span>
          </span>
        );
      case 'DIBATALKAN':
        return (
          <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-pesticide-50 text-pesticide-900 border border-pesticide-300 flex items-center gap-1.5 shrink-0">
            <XCircle className="w-3.5 h-3.5 shrink-0 text-pesticide-700" />
            <span>Pesanan Dibatalkan</span>
          </span>
        );
      default:
        return <span className="px-2.5 py-1 rounded text-xs font-bold bg-earth-100 text-earth-800 shrink-0">{status}</span>;
    }
  };

  const getStepProgress = (status) => {
    const steps = [
      { key: 'MENUNGGU_PEMBAYARAN', label: 'Dipesan' },
      { key: 'DIBAYAR', label: 'Terbayar' },
      { key: 'DIPROSES_GUDANG', label: 'Gudang FEFO' },
      { key: 'DIKIRIM', label: 'Mobil Kantor' },
      { key: 'SELESAI', label: 'Tiba di Lahan' },
    ];

    if (status === 'DIBATALKAN') {
      return (
        <div className="p-3 bg-pesticide-50 text-pesticide-900 text-xs rounded-lg flex items-center gap-2 border border-pesticide-200">
          <Ban className="w-4 h-4 shrink-0 text-pesticide-700" />
          <span>Transaksi pesanan ini telah dibatalkan dan proses logistik dihentikan.</span>
        </div>
      );
    }

    const orderIndex = steps.findIndex((s) => s.key === status);
    const activeIndex = orderIndex === -1 ? 0 : orderIndex;

    return (
      <div className="space-y-1.5 pt-1">
        <div className="grid grid-cols-5 gap-1.5">
          {steps.map((st, i) => {
            const isDone = i <= activeIndex;
            return (
              <div key={st.key} className="space-y-1">
                <div
                  className={`h-1.5 rounded-full transition-all ${
                    isDone ? 'bg-agro-700' : 'bg-[#e7e2d7]'
                  }`}
                />
                <span
                  className={`block text-[9px] sm:text-[10px] text-center leading-tight break-words font-mono ${
                    isDone ? 'font-bold text-agro-950' : 'text-earth-500'
                  }`}
                >
                  {st.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5 sm:space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#ded7c8] shadow-card flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-agro-50 text-agro-800 border border-agro-200">
            <ShieldCheck className="w-3.5 h-3.5 text-agro-700" />
            <span>Dokumen & Transaksi Mitra Tani</span>
          </div>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-agro-950 mt-1">
            Riwayat Pesanan & Pengantaran Lahan
          </h1>
          <p className="text-xs text-earth-600">
            Pantau status transaksi, faktur resmi, dan manifest surat jalan armada mobil operasional kantor cabang.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-[#ded7c8] shadow-card flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari no pesanan, nama produk, surat jalan..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#ded7c8] text-xs focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-thin">
          {[
            { key: 'ALL', label: 'Semua' },
            { key: 'MENUNGGU_PEMBAYARAN', label: 'Menunggu Bayar' },
            { key: 'DIBAYAR', label: 'Terbayar' },
            { key: 'DIPROSES_GUDANG', label: 'Gudang FEFO' },
            { key: 'DIKIRIM', label: 'Dalam Mobil' },
            { key: 'SELESAI', label: 'Selesai' },
          ].map((st) => (
            <button
              key={st.key}
              onClick={() => setFilterStatus(st.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors shrink-0 touch-press ${
                filterStatus === st.key
                  ? 'bg-agro-900 text-white shadow-xs'
                  : 'bg-earth-100 text-earth-700 hover:bg-earth-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Order Cards List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="p-10 sm:p-12 text-center bg-white rounded-xl border border-[#ded7c8] space-y-3 shadow-card">
            <Package className="w-12 h-12 text-earth-400 mx-auto" />
            <h3 className="font-serif text-base font-bold text-agro-950">Belum Ada Transaksi Pesanan</h3>
            <p className="text-xs text-earth-600 max-w-sm mx-auto leading-relaxed">
              Pesanan kebutuhan pupuk atau pestisida yang Anda buat akan tercatat secara resmi di halaman ini.
            </p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div
              key={order.id || order.orderNumber}
              className="bg-white rounded-xl border border-[#ded7c8] shadow-card p-4 sm:p-6 space-y-4 hover:border-agro-400 transition-all duration-150"
            >
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-3 border-b border-[#f0ede6]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs sm:text-sm font-bold text-agro-950">
                      {order.orderNumber}
                    </span>
                    <span className="text-[11px] text-earth-500 font-mono">• {order.orderDate}</span>
                  </div>
                  <p className="text-xs text-earth-700 mt-0.5 break-words">
                    Penerima Lahan: <strong className="text-agro-950">{order.recipientName}</strong> ({order.recipientPhone})
                  </p>
                </div>
                <div>{getStatusBadge(order.status, order.paymentStatus)}</div>
              </div>

              {/* Progress Stepper */}
              {getStepProgress(order.status)}

              {/* Product Items */}
              <div className="p-3.5 bg-[#faf8f5] rounded-lg border border-[#e7e2d7] space-y-2">
                <span className="text-[10px] font-mono font-bold text-earth-500 uppercase tracking-wide">
                  Item Komoditas Pesanan:
                </span>
                <div className="divide-y divide-[#ede9df]">
                  {order.items?.map((it, idx) => (
                    <div key={idx} className="py-2 flex justify-between items-start text-xs gap-3">
                      <div className="min-w-0 flex-1">
                        <span className="font-serif font-bold text-agro-950 break-words block leading-snug">
                          {it.name}
                        </span>
                        <span className="text-earth-600 text-[11px] block mt-0.5 font-mono">
                          {it.packagingSize} • {it.qty || it.quantity} x Rp {(it.price || 0).toLocaleString('id-ID')}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-agro-950 shrink-0 text-right">
                        Rp {(((it.qty || it.quantity) || 1) * (it.price || 0)).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Banner Status Khusus: Sedang Dikirim */}
              {order.status === 'DIKIRIM' && (
                <div className="p-3.5 bg-agro-50/80 rounded-lg border border-agro-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded bg-agro-700 text-white flex items-center justify-center shrink-0">
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-serif font-bold text-agro-950">
                        Armada Mobil Operasional Kantor Sedang Dalam Pengantaran
                      </p>
                      <p className="text-[11px] text-earth-700 mt-0.5 font-mono">
                        Surat Jalan: <strong className="text-agro-900">{order.trackingNumber || 'SJ-OPR-AKTIF'}</strong>
                        {order.shippedAt && (
                          <span> • Diberangkatkan: <strong className="text-agro-900">{order.shippedAt}</strong></span>
                        )}
                      </p>
                      <p className="text-[10px] text-earth-600 mt-0.5">
                        Periksa kemasan fisik & jumlah pupuk/pestisida saat armada tiba di lokasi lahan sebelum konfirmasi penerimaan di bawah.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {order.status === 'SELESAI' && (
                <div className="p-3 bg-agro-50/60 rounded-lg border border-agro-200 text-xs text-agro-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCheck className="w-4 h-4 text-agro-700 shrink-0" />
                    <div>
                      <p className="font-bold text-agro-950 font-serif">
                        Pesanan Selesai • Diterima oleh: <strong>{order.receivedBy || order.recipientName}</strong>
                        {order.receivedAt && <span className="text-agro-700 font-mono ml-1">({order.receivedAt})</span>}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-agro-200/80 text-agro-900 uppercase shrink-0">
                    {order.confirmationSource === 'PELANGGAN' ? '✓ Dikonfirmasi Petani' : '✓ BAST Supir Kantor'}
                  </span>
                </div>
              )}

              {/* Logistics & Tracking Info */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs pt-1">
                <div>
                  <span className="text-earth-500 block text-[10px] uppercase font-mono">Pengantaran Resmi:</span>
                  <span className="font-medium text-agro-950 break-words">
                    {order.shippingCourier || 'Mobil Operasional Kantor (Diantar Langsung dari Gudang)'}
                  </span>
                  {order.trackingNumber && (
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-agro-900 bg-agro-50 px-2 py-0.5 rounded border border-agro-200">
                        Surat Jalan: {order.trackingNumber}
                      </span>
                    </div>
                  )}
                </div>

                <div className="text-left sm:text-right mt-1 sm:mt-0">
                  <span className="text-earth-500 block text-[10px] uppercase font-mono">Total Nilai Tagihan:</span>
                  <span className="font-mono text-base sm:text-lg font-bold text-agro-950">
                    Rp {order.grandTotal?.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-[#f0ede6] flex flex-wrap justify-end items-center gap-2">
                {/* Riwayat Alur Status */}
                <button
                  type="button"
                  onClick={() => setSelectedOrderForHistory(order)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#ded7c8] hover:border-agro-400 hover:bg-[#faf8f5] text-xs font-semibold text-earth-800 transition-colors touch-press"
                >
                  <History className="w-3.5 h-3.5 text-agro-700" />
                  <span>Riwayat Status</span>
                </button>

                {/* Lihat Invoice */}
                <button
                  type="button"
                  onClick={() => onViewInvoice(order)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#ded7c8] hover:border-agro-400 hover:bg-[#faf8f5] text-xs font-semibold text-earth-800 transition-colors touch-press"
                >
                  <FileText className="w-3.5 h-3.5 text-earth-600" />
                  <span>Faktur Resmi</span>
                </button>

                {/* Konfirmasi Penerimaan */}
                {order.status === 'DIKIRIM' && (
                  <button
                    type="button"
                    onClick={() => handleOpenConfirmModal(order)}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-agro-700 hover:bg-agro-800 text-white text-xs font-bold shadow-card transition-all touch-press"
                  >
                    <CheckCircle2 className="w-4 h-4 text-harvest-300" />
                    <span>Konfirmasi Penerimaan Barang</span>
                  </button>
                )}

                {/* Batalkan Pesanan */}
                {['MENUNGGU_PEMBAYARAN', 'DIBAYAR'].includes(order.status) && (
                  <button
                    type="button"
                    onClick={() => onCancelOrder(order.id || order.orderNumber)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-pesticide-200 hover:bg-pesticide-50 text-xs font-bold text-pesticide-700 transition-colors touch-press"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Batalkan Pesanan</span>
                  </button>
                )}

                {/* Bayar Sekarang (hanya jika belum konfirmasi bayar) */}
                {order.status === 'MENUNGGU_PEMBAYARAN' && order.paymentStatus !== 'PAID' && (
                  <button
                    type="button"
                    onClick={() => onPayOrder(order)}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-harvest-600 hover:bg-harvest-700 text-white text-xs font-bold shadow-card transition-colors touch-press"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Bayar Sekarang</span>
                  </button>
                )}
              </div>

            </div>
          ))
        )}
      </div>

      {/* Modal BAST Konfirmasi Penerimaan */}
      {confirmingOrder && (
        <div className="fixed inset-0 z-50 bg-agro-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] shadow-float border border-[#ded7c8] flex flex-col overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#ded7c8] flex justify-between items-start shrink-0 bg-agro-950 text-white">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-agro-800 text-harvest-300 border border-agro-700">
                  Berita Acara Serah Terima (BAST)
                </span>
                <h3 className="font-serif text-base sm:text-lg font-bold text-white mt-1">
                  Konfirmasi Penerimaan Pupuk & Pestisida
                </h3>
                <p className="text-xs text-agro-200 font-mono">
                  No: {confirmingOrder.orderNumber} • Surat Jalan: {confirmingOrder.trackingNumber || 'SJ-OPR'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmingOrder(null)}
                className="p-1.5 text-agro-200 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form id="confirm-receive-form" onSubmit={handleSubmitConfirmReceived} className="p-4 sm:p-5 space-y-4 text-xs overflow-y-auto flex-1 bg-[#faf8f5]">
              <div className="p-3 bg-white rounded-lg border border-agro-200 flex items-start gap-2.5 shadow-card">
                <Truck className="w-4 h-4 text-agro-700 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-bold text-agro-950 font-serif">Diantar Armada Mobil Operasional Kantor Cabang</p>
                  <p className="text-[11px] text-earth-700 leading-relaxed">
                    Sopir logistik kantor telah menyerahkan pesanan fisik langsung di titik lokasi lahan Anda.
                  </p>
                </div>
              </div>

              {/* Rincian Item Fisik */}
              <div className="p-3.5 bg-white rounded-lg border border-[#ded7c8] space-y-2 shadow-card">
                <span className="text-[10px] font-mono font-bold text-earth-500 uppercase tracking-wide">
                  Rincian Komoditas yang Diserahterimakan:
                </span>
                <div className="divide-y divide-[#f0ede6]">
                  {confirmingOrder.items?.map((it, idx) => (
                    <div key={idx} className="py-1.5 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold font-serif text-agro-950">{it.name}</p>
                        <p className="text-[10px] text-earth-500 font-mono">{it.packagingSize}</p>
                      </div>
                      <span className="font-mono font-bold text-agro-950">
                        {it.qty || it.quantity} {it.unit || 'Unit'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Checklist */}
              <div className="space-y-2 pt-1">
                <span className="text-[11px] font-bold text-agro-950 block font-serif">
                  Pemeriksaan Mutu & Keamanan Barang:
                </span>
                
                <label className="flex items-start gap-2.5 p-2.5 bg-white rounded-lg border border-[#ded7c8] cursor-pointer shadow-card">
                  <input
                    type="checkbox"
                    checked={checklist.packaging}
                    onChange={(e) => setChecklist({ ...checklist, packaging: e.target.checked })}
                    className="mt-0.5 rounded text-agro-700 focus:ring-agro-600"
                  />
                  <span className="text-xs text-earth-800 leading-relaxed">
                    Kemasan karung pupuk dan botol pestisida dalam kondisi utuh, segel resmi pabrikan terverifikasi, dan tidak ada kebocoran kimia.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 p-2.5 bg-white rounded-lg border border-[#ded7c8] cursor-pointer shadow-card">
                  <input
                    type="checkbox"
                    checked={checklist.quantity}
                    onChange={(e) => setChecklist({ ...checklist, quantity: e.target.checked })}
                    className="mt-0.5 rounded text-agro-700 focus:ring-agro-600"
                  />
                  <span className="text-xs text-earth-800 leading-relaxed">
                    Jumlah unit fisik yang diturunkan dari mobil kantor telah sesuai dengan Surat Jalan dan Faktur Penjualan resmi.
                  </span>
                </label>
              </div>

              {/* Input Nama Penerima */}
              <div className="space-y-1">
                <label className="block font-mono font-bold text-earth-700">Nama Penerima di Lokasi Lahan *</label>
                <input
                  type="text"
                  required
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                  placeholder="Nama ketua kelompok tani / penanggung jawab lahan"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#ded7c8] text-xs focus:ring-2 focus:ring-agro-600 bg-white text-agro-950 font-bold"
                />
              </div>

              {/* Catatan Penerimaan */}
              <div className="space-y-1">
                <label className="block font-mono font-bold text-earth-700">Catatan Penerimaan (Opsional)</label>
                <input
                  type="text"
                  value={receiveNotes}
                  onChange={(e) => setReceiveNotes(e.target.value)}
                  placeholder="Contoh: Barang diterima lengkap di posko kelompok tani"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#ded7c8] text-xs focus:ring-2 focus:ring-agro-600 bg-white text-agro-950"
                />
              </div>
            </form>

            <div className="p-4 bg-white border-t border-[#ded7c8] flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmingOrder(null)}
                className="px-4 py-2 rounded-lg bg-earth-100 hover:bg-earth-200 text-earth-800 text-xs font-semibold touch-press"
              >
                Batal
              </button>
              <button
                type="submit"
                form="confirm-receive-form"
                disabled={!checklist.packaging || !checklist.quantity}
                className="px-5 py-2 rounded-lg bg-agro-700 hover:bg-agro-800 disabled:opacity-50 text-white text-xs font-bold shadow-card flex items-center gap-1.5 touch-press"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Konfirmasi Barang Diterima (Selesai)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Riwayat Timeline */}
      {selectedOrderForHistory && (
        <div className="fixed inset-0 z-50 bg-agro-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-xl max-w-xl w-full max-h-[92vh] shadow-float border border-[#ded7c8] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-5 flex justify-between items-start border-b border-agro-900 shrink-0 bg-agro-950 text-white">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-agro-800 text-harvest-300 border border-agro-700">
                  Lacak Alur Pengantaran Produk
                </span>
                <h3 className="font-serif text-base sm:text-lg font-bold text-white mt-1">
                  Riwayat Pesanan: {selectedOrderForHistory.orderNumber}
                </h3>
                <p className="text-xs text-agro-200 font-mono">
                  SJ: {selectedOrderForHistory.trackingNumber || 'Belum Terbit'} • {selectedOrderForHistory.shippingCourier || 'Mobil Operasional Kantor'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderForHistory(null)}
                className="p-1.5 text-agro-200 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 text-xs bg-[#faf8f5]">
              <div className="space-y-4">
                {(selectedOrderForHistory.statusHistory && selectedOrderForHistory.statusHistory.length > 0) ? (
                  selectedOrderForHistory.statusHistory.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-3 relative">
                      {idx !== selectedOrderForHistory.statusHistory.length - 1 && (
                        <div className="absolute left-3.5 top-7 bottom-0 w-0.5 bg-[#ded7c8] -mb-4"></div>
                      )}
                      
                      <div className="w-7 h-7 rounded-full bg-agro-800 text-white flex items-center justify-center shrink-0 z-10 shadow-xs">
                        <CheckCircle2 className="w-4 h-4 text-harvest-300" />
                      </div>

                      <div className="flex-1 bg-white rounded-lg p-3 border border-[#ded7c8] shadow-card space-y-1">
                        <div className="flex flex-wrap justify-between items-center gap-1">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-agro-50 text-agro-900 border border-agro-200">
                            {step.status?.replace('_', ' ')}
                          </span>
                          <span className="font-mono text-[10px] text-earth-500">
                            {step.timestamp}
                          </span>
                        </div>

                        <p className="font-bold text-agro-950 text-[11px] pt-0.5">
                          Pelaksana: <span className="text-agro-700">{step.actor || 'Sistem Distribusi Resmi'}</span>
                        </p>

                        <p className="text-earth-700 leading-relaxed text-[11px]">
                          {step.notes}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-earth-500">
                    Belum ada riwayat alur status tercatat untuk pesanan ini.
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-white border-t border-[#ded7c8] flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setSelectedOrderForHistory(null)}
                className="px-5 py-2 rounded-lg bg-agro-900 hover:bg-agro-950 text-white font-bold text-xs transition-colors touch-press"
              >
                Tutup Riwayat
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
