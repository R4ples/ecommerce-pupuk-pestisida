import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Calendar, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  Search, 
  CheckSquare, 
  Layers, 
  Warehouse, 
  Clock,
  X,
  ShieldCheck,
  Truck
} from 'lucide-react';
import { toast } from 'react-toastify';

export default function WarehouseStaffDashboard({
  currentUser,
  orders = [],
  onUpdateOrder,
  batches = [],
  onSaveBatch,
  products = [],
}) {
  // Tabs: 'inventory' (Stok & Batch FEFO), 'picking' (Penyiapan Pesanan)
  const [activeTab, setActiveTab] = useState('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddBatchModal, setShowAddBatchModal] = useState(false);

  const formatProductOptionLabel = (prod) => {
    if (!prod) return '';
    return prod.packagingSize ? `${prod.name} (${prod.packagingSize})` : prod.name;
  };

  const buildInitialBatchData = (productList) => {
    const firstProd = Array.isArray(productList) && productList.length > 0 ? productList[0] : null;
    return {
      productId: firstProd?.id || '',
      productName: firstProd ? formatProductOptionLabel(firstProd) : '',
      productType: firstProd?.type || 'PUPUK',
      sku: firstProd?.sku || '',
      unit: firstProd?.unit || (firstProd?.type === 'PESTISIDA' ? 'Botol' : 'Sak'),
      batchNumber: '',
      currentStock: firstProd?.stock !== undefined ? Number(firstProd.stock) : 50,
      expirationDate: '',
      location: firstProd?.type === 'PESTISIDA' ? 'Gudang Utama - Rak B2' : 'Gudang Palet A - Blok 2',
    };
  };

  // Form input batch baru
  const [newBatchData, setNewBatchData] = useState(() => buildInitialBatchData(products));

  // Sinkronisasi otomatis pilihan produk & jumlah stok fisik saat daftar produk dari Admin Penjualan berubah
  useEffect(() => {
    if (!Array.isArray(products) || products.length === 0) return;
    setNewBatchData((prev) => {
      const matched = products.find(
        (p) => String(p.id) === String(prev.productId) || (prev.sku && p.sku === prev.sku)
      );
      const target = matched || products[0];
      return {
        ...prev,
        productId: target.id,
        productName: formatProductOptionLabel(target),
        productType: target.type || 'PUPUK',
        sku: target.sku || '',
        unit: target.unit || (target.type === 'PESTISIDA' ? 'Botol' : 'Sak'),
        currentStock: target.stock !== undefined ? Number(target.stock) : prev.currentStock,
      };
    });
  }, [products]);

  // Helper kalkulasi status FEFO (First Expired First Out)
  const getExpiryAlert = (expDateStr) => {
    const today = new Date('2026-11-02');
    const expDate = new Date(expDateStr);
    const diffDays = Math.ceil((expDate - today) / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      return { level: 'EXPIRED', label: 'Kedaluwarsa (Karantina Fisik)', color: 'bg-pesticide-100 text-pesticide-900 border-pesticide-300' };
    }
    if (diffDays <= 30) {
      return { level: 'CRITICAL', label: `Kritis! Sisa ${diffDays} Hari`, color: 'bg-pesticide-50 text-pesticide-800 border-pesticide-200 font-bold' };
    }
    if (diffDays <= 90) {
      return { level: 'WARNING', label: `Prioritas FEFO (${diffDays} Hari)`, color: 'bg-harvest-100 text-harvest-900 border-harvest-300' };
    }
    return { level: 'SAFE', label: `Aman (${diffDays} Hari)`, color: 'bg-agro-50 text-agro-900 border-agro-200' };
  };

  // Handler: Tambah Batch Baru
  const handleCreateBatch = (e) => {
    e.preventDefault();
    if (!newBatchData.sku || !newBatchData.productName) {
      toast.warning('Harap pilih produk saprodi terlebih dahulu!');
      return;
    }
    if (!newBatchData.batchNumber || !newBatchData.expirationDate) {
      toast.warning('Harap lengkapi nomor batch dan tanggal kedaluwarsa!');
      return;
    }

    onSaveBatch({
      id: Date.now(),
      ...newBatchData,
      currentStock: Number(newBatchData.currentStock),
      allocatedStock: 0,
      receivedDate: new Date().toISOString().slice(0, 10),
      status: 'AVAILABLE',
    });

    setShowAddBatchModal(false);
    setNewBatchData(buildInitialBatchData(products));
  };

  // Pesanan yang masuk ke gudang untuk disiapkan
  const warehouseOrders = orders.filter((o) =>
    ['DIBAYAR', 'DIPROSES_GUDANG', 'SIAP_DIKIRIM'].includes(o.status)
  );

  // State lokal persisten untuk status centang item penyiapan barang agar langsung tampil saat diklik
  const PICKED_STORAGE_KEY = 'cahya_agro_picked_items_v1';
  const [pickedItemsMap, setPickedItemsMap] = useState(() => {
    try {
      const raw = localStorage.getItem(PICKED_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const getPickKey = (order, item, idx) =>
    `${order.id || order.orderNumber}::${item?.id ?? idx}`;

  const isItemPicked = (order, item, idx) => {
    if (['SIAP_DIKIRIM', 'DIKIRIM', 'SELESAI'].includes(order.status)) {
      return true;
    }
    const key = getPickKey(order, item, idx);
    if (Object.prototype.hasOwnProperty.call(pickedItemsMap, key)) {
      return Boolean(pickedItemsMap[key]);
    }
    return Boolean(item?.picked);
  };

  // Handler: Toggle Picking Item & Update Status Pesanan secara Real-Time
  const handleTogglePickItem = (order, itemIndex) => {
    const targetItem = order.items?.[itemIndex];
    const targetKey = getPickKey(order, targetItem, itemIndex);
    const nextPickedValue = !isItemPicked(order, targetItem, itemIndex);

    const nextMap = {
      ...pickedItemsMap,
      [targetKey]: nextPickedValue,
    };
    setPickedItemsMap(nextMap);
    try {
      localStorage.setItem(PICKED_STORAGE_KEY, JSON.stringify(nextMap));
    } catch {
      // Abaikan jika storage penuh
    }

    const updatedItems = (order.items || []).map((it, idx) => ({
      ...it,
      picked: idx === itemIndex ? nextPickedValue : isItemPicked(order, it, idx),
    }));

    const allPicked = updatedItems.length > 0 && updatedItems.every((it) => it.picked);
    const newStatus = allPicked ? 'SIAP_DIKIRIM' : 'DIPROSES_GUDANG';

    onUpdateOrder(order.id || order.orderNumber, {
      items: updatedItems,
      status: newStatus,
    });
  };

  const filteredBatches = batches.filter((b) =>
    b.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.batchNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5 sm:space-y-6">
      
      {/* Header Petugas Gudang */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#ded7c8] shadow-card flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-harvest-100 text-harvest-900 border border-harvest-300">
              Operasional Logistik & K3 B3
            </span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-agro-50 text-agro-900 border border-agro-200">
              Sinkronisasi Sistem Real-Time
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-agro-950 mt-1">
            Manajemen Inventaris Fisik & Siklus FEFO
          </h1>
          <p className="text-xs text-earth-600">
            Pencatatan batch fisik pupuk & pestisida, penyiapan muatan armada mobil operasional, dan proteksi masa kedaluwarsa efektivitas aktif.
          </p>
        </div>

        <button
          onClick={() => setShowAddBatchModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-agro-700 hover:bg-agro-800 text-white text-xs font-bold shadow-card transition-all touch-press shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Registrasi Batch Fisik Baru</span>
        </button>
      </div>

      {/* KPI Stats Gudang */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-[#ded7c8] shadow-card flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-agro-50 text-agro-800 flex items-center justify-center shrink-0 border border-agro-200">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-earth-500 font-mono font-bold uppercase">Total Batch Aktif</span>
            <p className="font-mono text-lg sm:text-xl font-bold text-agro-950">{batches.length} Batch</p>
            <p className="text-[10px] text-agro-700 font-medium">Tersimpan di palet gudang</p>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-[#ded7c8] shadow-card flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-harvest-50 text-harvest-800 flex items-center justify-center shrink-0 border border-harvest-200">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-earth-500 font-mono font-bold uppercase">Prioritas FEFO (&lt; 90 Hari)</span>
            <p className="font-mono text-lg sm:text-xl font-bold text-harvest-800">2 Batch</p>
            <p className="text-[10px] text-harvest-700 font-medium">Wajib disalurkan lebih dulu</p>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-[#ded7c8] shadow-card flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-earth-100 text-earth-800 flex items-center justify-center shrink-0 border border-earth-300">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-earth-500 font-mono font-bold uppercase">Antrean Penyiapan</span>
            <p className="font-mono text-lg sm:text-xl font-bold text-earth-900">{warehouseOrders.length} Pesanan</p>
            <p className="text-[10px] text-earth-600 font-medium">Perlu diambilkan fisik barang</p>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-[#ded7c8] shadow-card flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-agro-50 text-agro-800 flex items-center justify-center shrink-0 border border-agro-200">
            <Warehouse className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-earth-500 font-mono font-bold uppercase">Kapasitas Rak Gudang</span>
            <p className="font-mono text-lg sm:text-xl font-bold text-agro-950">78% Terisi</p>
            <p className="text-[10px] text-agro-700 font-medium">Kepatuhan K3 B3 terjaga</p>
          </div>
        </div>
      </div>

      {/* Tabs Navigasi Fitur Gudang */}
      <div className="flex border-b border-[#ded7c8] space-x-2 overflow-x-auto pb-1 scrollbar-thin">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 shrink-0 touch-press ${
            activeTab === 'inventory'
              ? 'border-agro-700 text-agro-900'
              : 'border-transparent text-earth-600 hover:text-agro-950'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Pengendalian Stok & Kedaluwarsa (FEFO)</span>
        </button>

        <button
          onClick={() => setActiveTab('picking')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 shrink-0 touch-press ${
            activeTab === 'picking'
              ? 'border-agro-700 text-agro-900'
              : 'border-transparent text-earth-600 hover:text-agro-950'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>Penyiapan Muatan Mobil (Order Picking)</span>
          <span className="bg-agro-100 text-agro-900 text-[10px] px-2 py-0.5 rounded-full font-mono font-bold">
            {warehouseOrders.length}
          </span>
        </button>
      </div>

      {/* TAB 1: KELOLA STOK BATCH & KEDALUWARSA */}
      {activeTab === 'inventory' && (
        <div className="bg-white rounded-xl border border-[#ded7c8] shadow-card overflow-hidden space-y-4">
          
          <div className="p-4 border-b border-[#f0ede6] flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama pupuk, no batch, atau rak..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#ded7c8] text-xs focus:ring-2 focus:ring-agro-600 bg-[#faf8f5] focus:bg-white text-agro-950"
              />
            </div>

            <div className="text-xs text-earth-600 flex items-center gap-1.5 font-mono">
              <Clock className="w-3.5 h-3.5 text-harvest-700 shrink-0" />
              <span>SOP Pengeluaran: <strong>First Expired, First Out (FEFO)</strong></span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead className="bg-[#faf8f5] text-earth-600 uppercase font-mono tracking-wider font-bold border-b border-[#ded7c8]">
                <tr>
                  <th className="py-3 px-4">Nama Produk & SKU</th>
                  <th className="py-3 px-4">No. Batch</th>
                  <th className="py-3 px-4">Stok Fisik / Alokasi</th>
                  <th className="py-3 px-4">Tgl. Kedaluwarsa Efektif</th>
                  <th className="py-3 px-4">Status FEFO</th>
                  <th className="py-3 px-4">Lokasi Rak Gudang</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ede6] text-earth-800">
                {filteredBatches.map((batch) => {
                  const alertInfo = getExpiryAlert(batch.expirationDate);
                  const matchedProd = products.find(
                    (p) => String(p.id) === String(batch.productId) || (batch.sku && p.sku === batch.sku)
                  );
                  const displayUnit = batch.unit || matchedProd?.unit || 'Unit';
                  return (
                    <tr key={batch.id} className="hover:bg-[#faf8f5] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-agro-950 font-serif break-words">{batch.productName}</div>
                        <div className="text-[10px] text-earth-500 font-mono">SKU: {batch.sku}</div>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-agro-800">
                        {batch.batchNumber}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold font-mono text-agro-950">{batch.currentStock} {displayUnit}</span>
                        {batch.allocatedStock > 0 && (
                          <span className="text-[10px] text-harvest-800 block font-mono">
                            (Dipesan: {batch.allocatedStock} {displayUnit})
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-medium text-earth-900">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-earth-500 shrink-0" />
                          <span>{batch.expirationDate}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold border inline-block whitespace-nowrap ${alertInfo.color}`}>
                          {alertInfo.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-mono text-earth-800 bg-earth-100 px-2 py-0.5 rounded text-[11px]">
                          {batch.location}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* TAB 2: PENYIAPAN PESANAN (ORDER PICKING) */}
      {activeTab === 'picking' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-lg bg-agro-50 border border-agro-200 text-agro-950 text-xs flex items-start gap-2.5">
            <CheckSquare className="w-4 h-4 text-agro-700 shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              <strong>Checklist Pengambilan Muatan Mobil Kantor:</strong> Centang barang yang sudah diambil dari palet gudang dan dicek nomor batch fisiknya. Ketika seluruh item selesai diambil, status pesanan otomatis berubah menjadi <strong>SIAP_DIKIRIM</strong> untuk dimuat ke mobil operasional kantor cabang.
            </span>
          </div>

          {warehouseOrders.length === 0 ? (
            <div className="p-10 sm:p-12 text-center bg-white rounded-xl border border-[#ded7c8] space-y-2 shadow-card">
              <CheckCircle2 className="w-10 h-10 text-agro-600 mx-auto" />
              <h3 className="font-serif text-base font-bold text-agro-950">Seluruh Muatan Selesai Disiapkan</h3>
              <p className="text-xs text-earth-600">Tidak ada antrean pesanan baru yang perlu disiapkan saat ini.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {warehouseOrders.map((ord) => (
                <div
                  key={ord.id || ord.orderNumber}
                  className="bg-white rounded-xl border border-[#ded7c8] shadow-card p-4 sm:p-5 space-y-4"
                >
                  <div className="flex justify-between items-start pb-3 border-b border-[#f0ede6] gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-agro-950">{ord.orderNumber}</span>
                      <p className="text-xs font-semibold text-earth-800 mt-0.5 break-words">{ord.recipientName || ord.customerName}</p>
                      <p className="text-[10px] text-earth-500 font-mono">{ord.orderDate}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase shrink-0 ${
                        ord.status === 'SIAP_DIKIRIM'
                          ? 'bg-agro-100 text-agro-900 border border-agro-300'
                          : ord.status === 'DIPROSES_GUDANG'
                          ? 'bg-harvest-100 text-harvest-900 border border-harvest-300'
                          : 'bg-stone-100 text-stone-900 border border-stone-300'
                      }`}
                    >
                      {ord.status?.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Checklist Items */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono font-bold text-earth-500 uppercase tracking-wide">
                      Checklist Barang Fisik (Palet Gudang):
                    </span>
                    <div className="space-y-1.5">
                      {ord.items?.map((it, idx) => {
                        const checked = isItemPicked(ord, it, idx);
                        return (
                        <div
                          key={idx}
                          onClick={() => handleTogglePickItem(ord, idx)}
                          className={`p-2.5 rounded-lg border text-xs flex items-center justify-between cursor-pointer transition-colors ${
                            checked
                              ? 'bg-agro-50/70 border-agro-300 text-agro-950'
                              : 'bg-[#faf8f5] border-[#ded7c8] text-earth-800 hover:bg-earth-100/60'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => {}} // handled by parent div
                              className="w-4 h-4 rounded accent-agro-700 text-agro-700 focus:ring-agro-600 cursor-pointer shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className={`font-serif font-bold text-xs truncate ${checked ? 'line-through text-earth-500' : 'text-agro-950'}`}>
                                {it.name}
                              </p>
                              <p className="text-[10px] text-earth-500 font-mono">
                                Kemasan: {it.packagingSize} • Qty: <strong>{it.qty || it.quantity} {it.unit || 'Unit'}</strong>
                              </p>
                            </div>
                          </div>
                          <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 ${
                            checked ? 'bg-agro-200 text-agro-900' : 'bg-earth-200 text-earth-800'
                          }`}>
                            {checked ? '✓ Siap Muat' : 'Ambil di Rak'}
                          </span>
                        </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#f0ede6] flex items-center justify-between text-xs text-earth-600">
                    <span className="text-[11px] font-mono">Alokasi Mobil Kantor: <strong className="text-agro-950">Pick-up Logistik C1</strong></span>
                    <span className="font-mono font-bold text-agro-900 text-[11px]">
                      {ord.items?.filter((i) => i.picked).length || 0} / {ord.items?.length || 0} Siap
                    </span>
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>
      )}

      {/* Modal Tambah Batch Fisik Baru */}
      {showAddBatchModal && (
        <div className="fixed inset-0 z-50 bg-agro-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] shadow-float border border-[#ded7c8] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-5 border-b border-agro-900 flex justify-between items-start shrink-0 bg-agro-950 text-white">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-agro-800 text-harvest-300 border border-agro-700">
                  Inventaris Fisik Pergudangan B3
                </span>
                <h3 className="font-serif text-base sm:text-lg font-bold text-white mt-1">
                  Registrasi Batch Fisik Masuk Gudang
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddBatchModal(false)}
                className="p-1.5 text-agro-200 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form id="add-batch-form" onSubmit={handleCreateBatch} className="p-4 sm:p-6 space-y-3.5 text-xs overflow-y-auto flex-1 bg-[#faf8f5]">
              <div>
                <label className="block font-mono font-bold text-earth-700 mb-1">Pilih Produk Saprodi</label>
                <select
                  value={newBatchData.sku}
                  onChange={(e) => {
                    const selected = products.find((p) => p.sku === e.target.value);
                    if (selected) {
                      setNewBatchData({
                        ...newBatchData,
                        productId: selected.id,
                        productName: formatProductOptionLabel(selected),
                        productType: selected.type || 'PUPUK',
                        sku: selected.sku,
                        unit: selected.unit || (selected.type === 'PESTISIDA' ? 'Botol' : 'Sak'),
                        currentStock: selected.stock !== undefined ? Number(selected.stock) : newBatchData.currentStock,
                      });
                    }
                  }}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-[#ded7c8] font-medium focus:ring-2 focus:ring-agro-600 bg-white text-agro-950"
                >
                  {products.length === 0 ? (
                    <option value="">Belum ada produk di database (tambahkan via Admin Penjualan)</option>
                  ) : (
                    products.map((prod) => (
                      <option key={prod.id || prod.sku} value={prod.sku}>
                        {formatProductOptionLabel(prod)} [{prod.sku}]
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono font-bold text-earth-700 mb-1">Nomor Batch Produsen *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: BATCH-2026-NPK552"
                    value={newBatchData.batchNumber}
                    onChange={(e) => setNewBatchData({ ...newBatchData, batchNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#ded7c8] font-mono font-bold focus:ring-2 focus:ring-agro-600 bg-white text-agro-950"
                  />
                </div>

                <div>
                  <label className="block font-mono font-bold text-earth-700 mb-1">
                    Jumlah Stok Fisik ({newBatchData.unit || 'Unit'}) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newBatchData.currentStock}
                    onChange={(e) => setNewBatchData({ ...newBatchData, currentStock: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#ded7c8] font-bold font-mono focus:ring-2 focus:ring-agro-600 bg-white text-agro-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono font-bold text-earth-700 mb-1">Tanggal Kedaluwarsa Efektif *</label>
                  <input
                    type="date"
                    required
                    value={newBatchData.expirationDate}
                    onChange={(e) => setNewBatchData({ ...newBatchData, expirationDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#ded7c8] focus:ring-2 focus:ring-agro-600 bg-white text-agro-950 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-mono font-bold text-earth-700 mb-1">Alokasi Rak / Blok Gudang *</label>
                  <input
                    type="text"
                    required
                    value={newBatchData.location}
                    onChange={(e) => setNewBatchData({ ...newBatchData, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#ded7c8] focus:ring-2 focus:ring-agro-600 bg-white text-agro-950 font-mono"
                  />
                </div>
              </div>
            </form>

            <div className="p-4 bg-white border-t border-[#ded7c8] flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowAddBatchModal(false)}
                className="px-4 py-2 rounded-lg bg-earth-100 hover:bg-earth-200 text-earth-800 font-semibold text-xs touch-press"
              >
                Batal
              </button>
              <button
                type="submit"
                form="add-batch-form"
                className="px-5 py-2 rounded-lg bg-agro-700 hover:bg-agro-800 text-white font-bold text-xs shadow-card touch-press"
              >
                Simpan Batch Fisik Gudang
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
