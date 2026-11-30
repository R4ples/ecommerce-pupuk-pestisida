import React, { useState, useEffect, useMemo } from 'react';
import FormalInvoiceModal from '../components/FormalInvoiceModal';
import { 
  Package, 
  Truck, 
  FileText, 
  Users, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  Send, 
  X, 
  CheckCircle2, 
  AlertCircle,
  History,
  FileCheck,
  ShieldCheck,
  CheckCheck,
  Calendar,
  Clock,
  UserCheck,
  MapPin,
  FolderPlus,
  Upload,
  Image as ImageIcon,
  Pencil,
  Tag,
  Filter
} from 'lucide-react';
import { 
  getStoredCustomers, 
  saveNewCustomer, 
  updateStoredCustomer, 
  deleteStoredCustomer 
} from '../utils/storage';

export default function AdminSalesDashboard({
  currentUser,
  orders = [],
  onUpdateOrder,
  products = [],
  onSaveProduct,
  onUpdateProduct,
  onDeleteProduct,
  categories = [],
  onSaveCategory,
  customers = [],
  onSaveCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
}) {
  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'invoices', 'products', 'customers'
  
  // 1. Data Pelanggan / Poktan (Tersinkronisasi Real-Time dengan Register & Storage)
  const [localCustomers, setLocalCustomers] = useState(() => {
    return customers && customers.length > 0 ? customers : getStoredCustomers();
  });

  useEffect(() => {
    if (customers && customers.length > 0) {
      setLocalCustomers(customers);
    } else {
      setLocalCustomers(getStoredCustomers());
    }
  }, [customers, activeTab]);

  const [customerSearchQuery, setCustomerSearchQuery] = useState('');

  const filteredCustomers = useMemo(() => {
    if (!customerSearchQuery.trim()) return localCustomers;
    const q = customerSearchQuery.toLowerCase().trim();
    return localCustomers.filter(
      (c) =>
        (c.fullName || '').toLowerCase().includes(q) ||
        (c.groupName || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q)
    );
  }, [localCustomers, customerSearchQuery]);

  // State Modals Customer (Tambah / Edit)
  const [customerModalType, setCustomerModalType] = useState(null); // 'ADD', 'EDIT', or null
  const [editingCustomerId, setEditingCustomerId] = useState(null);
  const [customerForm, setCustomerForm] = useState({
    fullName: '',
    groupName: '',
    phone: '',
    city: '',
    status: 'VERIFIED',
  });

  // State Filter Pesanan (Disederhanakan: Semua, Dibayar, Diproses Gudang, Dikirim, Selesai, Dibatalkan)
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals Pesanan, Manual Confirmation & Audit History
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState(null);
  const [selectedOrderForShipment, setSelectedOrderForShipment] = useState(null);
  const [selectedOrderForManualConfirm, setSelectedOrderForManualConfirm] = useState(null);
  const [selectedOrderForHistory, setSelectedOrderForHistory] = useState(null);
  const [inputTrackingNumber, setInputTrackingNumber] = useState('');
  const [inputNewStatus, setInputNewStatus] = useState('DIKIRIM');
  // State Filter & Pencarian Master Produk
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [productTypeFilter, setProductTypeFilter] = useState('ALL'); // 'ALL', 'PUPUK', 'PESTISIDA'

  // State Modals Produk & Kategori
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCategoryForm, setNewCategoryForm] = useState({
    name: '',
    type: 'PUPUK',
    description: '',
  });

  // State Edit & Hapus Produk
  const [showEditProductModal, setShowEditProductModal] = useState(false);
  const [editProd, setEditProd] = useState(null);
  const [showDeleteProductModal, setShowDeleteProductModal] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);
  const [productSuccessAlert, setProductSuccessAlert] = useState(null);

  // Form tambah produk baru (dengan upload foto & kategori lengkap)
  const initialNewProd = {
    sku: '',
    name: '',
    brand: '',
    type: 'PUPUK',
    category: '',
    registrationNumber: '',
    price: '',
    stock: 50,
    unit: 'Sak',
    packagingSize: '50 Kg',
    activeIngredient: '',
    dosageInstruction: '',
    targetPestsOrCrops: '',
    safetyClassification: '',
    imageUrl: '',
  };
  const [newProd, setNewProd] = useState(initialNewProd);

  // ==========================================
  // HANDLERS CRUD PELANGGAN / POKTAN
  // ==========================================
  const handleOpenAddCustomer = () => {
    setCustomerForm({
      fullName: '',
      groupName: '',
      phone: '',
      city: '',
      status: 'VERIFIED',
    });
    setEditingCustomerId(null);
    setCustomerModalType('ADD');
  };

  const handleOpenEditCustomer = (cust) => {
    setCustomerForm({
      fullName: cust.fullName,
      groupName: cust.groupName,
      phone: cust.phone,
      city: cust.city,
      status: cust.status,
    });
    setEditingCustomerId(cust.id);
    setCustomerModalType('EDIT');
  };

  const handleSaveCustomerSubmit = (e) => {
    e.preventDefault();
    if (!customerForm.fullName || !customerForm.groupName || !customerForm.phone) {
      alert('Mohon isi nama petani, kelompok tani, dan nomor telepon aktif!');
      return;
    }

    if (customerModalType === 'ADD') {
      const newCust = {
        id: Date.now(),
        ...customerForm,
        email: customerForm.email || `${customerForm.fullName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@gmail.com`,
        status: customerForm.status || 'VERIFIED',
        totalPurchases: 0,
        joinDate: new Date().toLocaleDateString('id-ID'),
      };
      if (onSaveCustomer) {
        onSaveCustomer(newCust);
      } else {
        const updated = saveNewCustomer(newCust);
        setLocalCustomers(updated);
      }
      alert('Data Pelanggan / Poktan baru berhasil ditambahkan!');
    } else if (customerModalType === 'EDIT' && editingCustomerId) {
      if (onUpdateCustomer) {
        onUpdateCustomer(editingCustomerId, customerForm);
      } else {
        const updated = updateStoredCustomer(editingCustomerId, customerForm);
        setLocalCustomers(updated);
      }
      alert('Data Pelanggan / Poktan berhasil diperbarui!');
    }

    setCustomerModalType(null);
    setEditingCustomerId(null);
  };

  const handleDeleteCustomer = (cust) => {
    if (window.confirm(`Yakin ingin menghapus data "${cust.fullName}" (${cust.groupName})? Tindakan ini tidak dapat dibatalkan.`)) {
      if (onDeleteCustomer) {
        onDeleteCustomer(cust.id);
      } else {
        const updated = deleteStoredCustomer(cust.id);
        setLocalCustomers(updated);
      }
      alert('Data Pelanggan / Poktan telah berhasil dihapus.');
    }
  };

  // ==========================================
  // HANDLERS PENGIRIMAN, MANUAL BAST & PRODUK
  // ==========================================
  
  // Handler Buka Modal Konfirmasi Manual (Mekanisme Alternatif)
  const handleOpenManualConfirm = (ord) => {
    setSelectedOrderForManualConfirm(ord);
    setManualReason('Surat Jalan fisik / BAST telah ditandatangani dan dicap basah oleh Poktan');
    const cleanNum = (ord.orderNumber || '').replace(/[^0-9]/g, '').slice(-5);
    setManualDocRef(`BAST-20261103-${cleanNum || '01'}`);
    setManualReceiverName(ord.recipientName || ord.customerName || 'Petani / Poktan');
    setManualNotes('Fisik pupuk dan pestisida telah dicek utuh di posko Poktan, segel resmi aman & sesuai surat jalan.');
    setManualComplianceChecked(false);
  };

  // Handler Submit Konfirmasi Manual Admin Penjualan (Catat Identitas, Waktu & Bukti Dokumen)
  const handleSubmitManualConfirm = (e) => {
    e.preventDefault();
    if (!selectedOrderForManualConfirm) return;
    if (!manualComplianceChecked) {
      alert('Harap centang verifikasi pemeriksaan fisik dan kepatuhan SOP!');
      return;
    }
    if (!manualDocRef.trim()) {
      alert('Harap cantumkan nomor dokumen fisik rujukan BAST / Surat Jalan!');
      return;
    }

    const timestamp = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const adminIdentity = currentUser?.fullName || 'ZULKARNAIN (Admin Penjualan Cabang)';

    onUpdateOrder(selectedOrderForManualConfirm.id || selectedOrderForManualConfirm.orderNumber, {
      status: 'SELESAI',
      receivedAt: timestamp,
      receivedBy: manualReceiverName.trim() || selectedOrderForManualConfirm.recipientName,
      receivedNotes: manualNotes.trim(),
      confirmationSource: 'ADMIN_MANUAL',
      confirmedByAdmin: {
        adminName: adminIdentity,
        reason: manualReason,
        documentRef: manualDocRef.trim(),
        notes: manualNotes.trim(),
        timestamp: timestamp,
      },
      statusHistoryEntry: {
        status: 'SELESAI',
        timestamp,
        actor: `Admin Penjualan: ${adminIdentity}`,
        notes: `Konfirmasi manual penerimaan barang berdasarkan bukti valid: "${manualReason}" (Ref: ${manualDocRef.trim()}). Penerima fisik: ${manualReceiverName}. ${manualNotes}`,
      },
      invoice: {
        ...(selectedOrderForManualConfirm.invoice || {}),
        status: 'PAID',
        completionDate: timestamp,
      },
    });

    const completedNumber = selectedOrderForManualConfirm.orderNumber;
    setSelectedOrderForManualConfirm(null);
    alert(`Pesanan ${completedNumber} berhasil disahkan SELESAI secara manual berdasarkan BAST valid oleh ${adminIdentity}!`);
  };

  // Handler Pintar Alur Aliran Pesanan Terpadu (Point 2 -> 4 -> 6)
  const handleQuickAdvanceOrder = (ord, targetStatus) => {
    const timestamp = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const adminIdentity = currentUser?.fullName || 'ZULKARNAIN (Admin Penjualan Cabang)';

    // Mekanisme Alternatif: Jika hendak menyelesaikan pesanan, wajib melalui modal konfirmasi manual dengan bukti valid
    if (targetStatus === 'SELESAI') {
      handleOpenManualConfirm(ord);
      return;
    }

    const updates = { status: targetStatus };

    // Point 2: Verifikasi Pembayaran jika masih MENUNGGU_PEMBAYARAN
    if (targetStatus === 'DIBAYAR') {
      if (ord.paymentStatus !== 'PAID') {
        alert('Verifikasi gagal: Pelanggan belum mengklik konfirmasi pembayaran!');
        return;
      }
      updates.paymentStatus = 'PAID';
      updates.statusHistoryEntry = {
        status: 'DIBAYAR',
        timestamp,
        actor: `Admin Penjualan: ${adminIdentity}`,
        notes: 'Verifikasi konfirmasi transfer pembayaran selesai, dana telah masuk ke kas cabang',
      };
      updates.invoice = {
        ...(ord.invoice || {}),
        status: 'PAID',
      };
    }

    // Point 2: Update menjadi DIPROSES_GUDANG & siapkan Nomor Surat Jalan mobil kantor
    if (targetStatus === 'DIPROSES_GUDANG') {
      const cleanNum = (ord.orderNumber || '').replace(/[^0-9]/g, '').slice(-5);
      const trackingNumber = ord.trackingNumber || `SJ-OPR-20261103-${cleanNum || '8819'}`;
      updates.trackingNumber = trackingNumber;
      updates.shippingCourier = 'Mobil Operasional Kantor Cabang';
      updates.statusHistoryEntry = {
        status: 'DIPROSES_GUDANG',
        timestamp,
        actor: `Admin Penjualan: ${adminIdentity}`,
        notes: `Pesanan diteruskan ke bagian gudang untuk picking & packing barang. Surat Jalan disiapkan: ${trackingNumber}`,
      };
    }

    // Point 4: Berangkatkan mobil kantor (DIKIRIM)
    if (targetStatus === 'DIKIRIM') {
      const cleanNum = (ord.orderNumber || '').replace(/[^0-9]/g, '').slice(-5);
      const trackingNumber = ord.trackingNumber || `SJ-OPR-20261103-${cleanNum || '8819'}`;
      updates.trackingNumber = trackingNumber;
      updates.shippingCourier = 'Mobil Operasional Kantor Cabang';
      updates.shippedAt = timestamp;
      updates.statusHistoryEntry = {
        status: 'DIKIRIM',
        timestamp,
        actor: `Admin Penjualan: ${adminIdentity}`,
        notes: `Armada mobil operasional kantor diberangkatkan mengantar pesanan ke lokasi penerima (Surat Jalan: ${trackingNumber})`,
      };
    }

    onUpdateOrder(ord.id || ord.orderNumber, updates);
  };

  const handleUpdateShippingSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrderForShipment) return;

    const timestamp = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const adminIdentity = currentUser?.fullName || 'ZULKARNAIN (Admin Penjualan Cabang)';

    const updates = {
      status: inputNewStatus,
      trackingNumber: inputTrackingNumber || selectedOrderForShipment.trackingNumber,
      shippingCourier: 'Mobil Operasional Kantor Cabang',
    };

    if (inputNewStatus === 'DIKIRIM' && !selectedOrderForShipment.shippedAt) {
      updates.shippedAt = timestamp;
    }

    updates.statusHistoryEntry = {
      status: inputNewStatus,
      timestamp,
      actor: `Admin Penjualan: ${adminIdentity}`,
      notes: `Pembaruan data logistik: Status pesanan diubah ke "${inputNewStatus}", Surat Jalan: ${updates.trackingNumber}`,
    };

    const ok = await onUpdateOrder(selectedOrderForShipment.id || selectedOrderForShipment.orderNumber, updates);
    if (ok !== false) {
      setSelectedOrderForShipment(null);
      setInputTrackingNumber('');
      alert('Nomor surat jalan mobil kantor dan status pesanan berhasil diperbarui!');
    }
  };

  // ==========================================
  // HANDLERS FOTO PRODUK & KATEGORI (POINT 3, 4, 5)
  // ==========================================
  const handleProductPhotoUpload = (e, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('File harus berupa format gambar (JPG, PNG, WebP)!');
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      alert('Ukuran file maksimal 4MB!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const base64Data = uploadEvent.target.result;
      if (isEdit) {
        setEditProd((prev) => ({ ...prev, imageUrl: base64Data }));
      } else {
        setNewProd((prev) => ({ ...prev, imageUrl: base64Data }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = (isEdit = false) => {
    if (isEdit) {
      setEditProd((prev) => ({ ...prev, imageUrl: '' }));
    } else {
      setNewProd((prev) => ({ ...prev, imageUrl: '' }));
    }
  };

  // Handler Tambah Produk Baru
  const handleSaveProductSubmit = async (e) => {
    e.preventDefault();
    if (!newProd.sku || !newProd.name || !newProd.registrationNumber || !newProd.price) {
      alert('Mohon lengkapi SKU, Nama, Izin Kementan, dan Harga Produk!');
      return;
    }

    const fallbackImage = newProd.type === 'PUPUK'
      ? 'https://images.unsplash.com/photo-1592417817098-8f3d6ef171bb?auto=format&fit=crop&w=600&q=80'
      : 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80';

    const defaultCategory = newProd.category || (newProd.type === 'PUPUK' ? 'Pupuk Majemuk Anorganik' : 'Insektisida Kontak & Lambung');

    setIsSubmittingProduct(true);
    try {
      if (onSaveProduct) {
        await onSaveProduct({
          id: Date.now(),
          ...newProd,
          category: defaultCategory,
          price: Number(newProd.price),
          stock: Number(newProd.stock || 50),
          imageUrl: newProd.imageUrl || fallbackImage,
        });
      }
      setProductSuccessAlert(`Data produk "${newProd.name}" berhasil disimpan ke database!`);
      setShowAddProductModal(false);
      setNewProd(initialNewProd);
      setTimeout(() => setProductSuccessAlert(null), 5000);
    } catch (err) {
      alert(`Terjadi kendala saat menyimpan: ${err.message}`);
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  // Handler Buka Edit Produk
  const handleOpenEditProduct = (prod) => {
    setEditProd({
      id: prod.id,
      sku: prod.sku || '',
      name: prod.name || '',
      brand: prod.brand || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia',
      type: prod.type || 'PUPUK',
      category: prod.category || '',
      registrationNumber: prod.registrationNumber || prod.regNo || '',
      price: prod.price || '',
      stock: prod.stock !== undefined ? prod.stock : 50,
      unit: prod.unit || (prod.type === 'PUPUK' ? 'Sak' : 'Botol'),
      packagingSize: prod.packagingSize || '50 Kg',
      activeIngredient: prod.activeIngredient || '',
      dosageInstruction: prod.dosageInstruction || '',
      targetPestsOrCrops: prod.targetPestsOrCrops || '',
      safetyClassification: prod.safetyClassification || '',
      imageUrl: prod.imageUrl || '',
    });
    setShowEditProductModal(true);
  };

  // Handler Submit Update Produk
  const handleUpdateProductSubmit = async (e) => {
    e.preventDefault();
    if (!editProd.sku || !editProd.name || !editProd.registrationNumber || !editProd.price) {
      alert('Mohon lengkapi SKU, Nama, Izin Kementan, dan Harga Produk!');
      return;
    }

    setIsSubmittingProduct(true);
    try {
      if (onUpdateProduct) {
        await onUpdateProduct(editProd.id, {
          ...editProd,
          price: Number(editProd.price),
          stock: Number(editProd.stock),
        });
      }
      setProductSuccessAlert(`Data produk "${editProd.name}" berhasil diperbarui di database!`);
      setShowEditProductModal(false);
      setEditProd(null);
      setTimeout(() => setProductSuccessAlert(null), 5000);
    } catch (err) {
      alert(`Terjadi kendala saat memperbarui: ${err.message}`);
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  // Handler Hapus Produk
  const handleOpenDeleteProduct = (prod) => {
    setDeletingProduct(prod);
    setShowDeleteProductModal(true);
  };

  const handleConfirmDeleteProduct = async () => {
    if (!deletingProduct) return;
    setIsSubmittingProduct(true);
    try {
      if (onDeleteProduct) {
        await onDeleteProduct(deletingProduct.id);
      }
      setProductSuccessAlert(`Produk "${deletingProduct.name}" berhasil dihapus dari database.`);
      setShowDeleteProductModal(false);
      setDeletingProduct(null);
      setTimeout(() => setProductSuccessAlert(null), 5000);
    } catch (err) {
      alert(`Terjadi kendala saat menghapus: ${err.message}`);
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  // Handler Tambah Kategori Baru
  const handleSaveCategorySubmit = async (e) => {
    e.preventDefault();
    if (!newCategoryForm.name.trim()) {
      alert('Mohon isi nama kategori produk!');
      return;
    }

    const catData = {
      id: `cat-${Date.now()}`,
      name: newCategoryForm.name.trim(),
      type: newCategoryForm.type,
      description: newCategoryForm.description?.trim() || '',
    };

    if (onSaveCategory) {
      await onSaveCategory(catData);
    }

    // Auto set kategori ke form produk yang aktif
    if (newProd.type === catData.type) {
      setNewProd((prev) => ({ ...prev, category: catData.name }));
    }
    if (editProd && editProd.type === catData.type) {
      setEditProd((prev) => ({ ...prev, category: catData.name }));
    }

    setProductSuccessAlert(`Kategori "${catData.name}" berhasil disimpan ke database.`);
    setShowAddCategoryModal(false);
    setNewCategoryForm({ name: '', type: 'PUPUK', description: '' });
    setTimeout(() => setProductSuccessAlert(null), 5000);
  };

  // Filter Pesanan: Sederhana (Semua, Dibayar, Diproses Gudang, Dikirim, Selesai, Dibatalkan)
  const filteredOrders = orders.filter((o) => {
    let matchesFilter = false;
    if (filterStatus === 'ALL') {
      matchesFilter = true;
    } else if (filterStatus === 'DIPROSES_GUDANG') {
      matchesFilter = o.status === 'DIPROSES_GUDANG' || o.status === 'SIAP_DIKIRIM';
    } else {
      matchesFilter = o.status === filterStatus;
    }

    const matchesSearch =
      o.orderNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.customerName && o.customerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (o.recipientName && o.recipientName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (o.trackingNumber && o.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5 sm:space-y-6">
      
      {/* Header Admin Penjualan */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#ded7c8] shadow-card flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-800 border border-stone-300">
              Admin Penjualan & Distribusi Wilayah
            </span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-agro-50 text-agro-900 border border-agro-200">
              Operasional Kantor Cabang
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-agro-950 mt-1">
            Pusat Niaga, Faktur Komersial & Logistik Mobil Kantor
          </h1>
          <p className="text-xs text-earth-600">
            Kelola pesanan petani, atur penugasan armada mobil operasional kantor, cetak faktur komersial formal ber-kop, dan kelola mitra Poktan.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeTab === 'products' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddCategoryModal(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-earth-100 hover:bg-earth-200 text-earth-900 text-xs font-bold border border-[#ded7c8] shadow-xs transition-all touch-press"
              >
                <FolderPlus className="w-4 h-4 text-agro-700" />
                <span>+ Kategori</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddProductModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-agro-700 hover:bg-agro-800 text-white text-xs font-bold shadow-card transition-all touch-press"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Produk Baru</span>
              </button>
            </div>
          )}

          {activeTab === 'customers' && (
            <button
              onClick={handleOpenAddCustomer}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-agro-700 hover:bg-agro-800 text-white text-xs font-bold shadow-card transition-all touch-press"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Mitra Tani / Poktan</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs Navigasi Fitur Admin Penjualan Responsif */}
      <div className="flex border-b border-[#ded7c8] space-x-2 overflow-x-auto pb-1 scrollbar-thin">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 shrink-0 touch-press ${
            activeTab === 'orders'
              ? 'border-agro-700 text-agro-900'
              : 'border-transparent text-earth-600 hover:text-agro-950'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>Pesanan Masuk ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 shrink-0 touch-press ${
            activeTab === 'invoices'
              ? 'border-agro-700 text-agro-900'
              : 'border-transparent text-earth-600 hover:text-agro-950'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Faktur & Invoice Formal</span>
        </button>

        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 shrink-0 touch-press ${
            activeTab === 'products'
              ? 'border-agro-700 text-agro-900'
              : 'border-transparent text-earth-600 hover:text-agro-950'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Master Katalog Produk ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('customers')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 shrink-0 touch-press ${
            activeTab === 'customers'
              ? 'border-agro-700 text-agro-900'
              : 'border-transparent text-earth-600 hover:text-agro-950'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Mitra Petani & Poktan ({localCustomers.length})</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: KELOLA PESANAN (SEMUA, DIBAYAR, DIPROSES GUDANG, DIKIRIM, SELESAI, DIBATALKAN) */}
      {/* ============================================================== */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden space-y-4">
          
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari no order, nama petani, surat jalan..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Filter Sederhana Responsif */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin">
              {[
                { key: 'ALL', label: 'Semua' },
                { key: 'DIBAYAR', label: 'Dibayar' },
                { key: 'DIPROSES_GUDANG', label: 'Diproses Gudang' },
                { key: 'DIKIRIM', label: 'Dikirim' },
                { key: 'SELESAI', label: 'Selesai' },
                { key: 'DIBATALKAN', label: 'Dibatalkan' },
              ].map((st) => (
                <button
                  key={st.key}
                  onClick={() => setFilterStatus(st.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                    filterStatus === st.key
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[850px]">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">No. Order & Tanggal</th>
                  <th className="py-3 px-4">Pelanggan / Penerima</th>
                  <th className="py-3 px-4">Rincian Barang</th>
                  <th className="py-3 px-4">Total Biaya</th>
                  <th className="py-3 px-4">Status Pesanan</th>
                  <th className="py-3 px-4">Pengantaran (Mobil Operasional)</th>
                  <th className="py-3 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Tidak ada data pesanan pada kategori status ini.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord) => (
                    <tr key={ord.id || ord.orderNumber} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-mono font-bold text-slate-900">{ord.orderNumber}</div>
                        <div className="text-[10px] text-slate-400">{ord.orderDate}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800 break-words">{ord.recipientName || ord.customerName}</div>
                        <div className="text-[10px] text-slate-400">{ord.recipientPhone || ord.customerPhone}</div>
                        <div className="text-[10px] text-slate-500 break-words max-w-xs">{ord.shippingAddress}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        {ord.items?.map((it, i) => (
                          <div key={i} className="text-[11px] text-slate-600 break-words">
                            • {it.name} <strong>({it.qty || it.quantity}x)</strong>
                          </div>
                        ))}
                      </td>

                      <td className="py-3.5 px-4 font-black text-slate-900">
                        Rp {ord.grandTotal?.toLocaleString('id-ID')}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
                          ord.status === 'DIKIRIM'
                            ? 'bg-indigo-100 text-indigo-800'
                            : ord.status === 'SIAP_DIKIRIM'
                            ? 'bg-teal-100 text-teal-800 ring-1 ring-teal-300'
                            : ord.status === 'DIPROSES_GUDANG'
                            ? 'bg-purple-100 text-purple-800'
                            : ord.status === 'DIBAYAR'
                            ? 'bg-blue-100 text-blue-800'
                            : ord.status === 'SELESAI'
                            ? 'bg-emerald-100 text-emerald-800'
                            : ord.status === 'DIBATALKAN'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {ord.status === 'SIAP_DIKIRIM' ? 'SIAP DIKIRIM (GUDANG OK)' : ord.status?.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-emerald-800">
                          Mobil Operasional Kantor
                        </div>
                        {ord.trackingNumber ? (
                          <span className="font-mono text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border inline-block mt-0.5">
                            SJ: {ord.trackingNumber}
                          </span>
                        ) : (
                          <span className="text-[10px] text-amber-600 italic block mt-0.5">Surat jalan belum diinput</span>
                        )}
                        {ord.shippedAt && (
                          <span className="block text-[10px] text-indigo-700 font-medium mt-0.5">
                            Tgl Kirim: {ord.shippedAt}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <div className="flex flex-col items-center gap-1.5 min-w-[155px]">
                          {/* Point 2: Verifikasi Pembayaran jika masih MENUNGGU_PEMBAYARAN */}
                          {ord.status === 'MENUNGGU_PEMBAYARAN' && (
                            <button
                              type="button"
                              onClick={() => handleQuickAdvanceOrder(ord, 'DIBAYAR')}
                              className="w-full px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shadow-sm flex items-center justify-center gap-1 active:scale-95 transition-all"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Verifikasi Dibayar</span>
                            </button>
                          )}

                          {/* Point 2: Dari DIBAYAR -> DIPROSES_GUDANG & siapkan Surat Jalan */}
                          {ord.status === 'DIBAYAR' && (
                            <button
                              type="button"
                              onClick={() => handleQuickAdvanceOrder(ord, 'DIPROSES_GUDANG')}
                              className="w-full px-2.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] shadow-sm flex items-center justify-center gap-1 active:scale-95 transition-all"
                            >
                              <Package className="w-3.5 h-3.5" />
                              <span>Teruskan ke Gudang</span>
                            </button>
                          )}

                          {/* Point 3: Menunggu Petugas Gudang menyelesaikan picking */}
                          {ord.status === 'DIPROSES_GUDANG' && (
                            <span className="w-full px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 font-semibold text-[11px] text-center">
                              Menunggu Picking Gudang
                            </span>
                          )}

                          {/* Point 4: Barang sudah SIAP_DIKIRIM dari gudang -> Berangkatkan Mobil */}
                          {ord.status === 'SIAP_DIKIRIM' && (
                            <button
                              type="button"
                              onClick={() => handleQuickAdvanceOrder(ord, 'DIKIRIM')}
                              className="w-full px-2.5 py-1.5 rounded-xl font-bold text-[11px] shadow-sm flex items-center justify-center gap-1 active:scale-95 transition-all bg-indigo-600 hover:bg-indigo-700 text-white ring-2 ring-indigo-400"
                              title="Picking gudang selesai, siap berangkat"
                            >
                              <Truck className="w-3.5 h-3.5" />
                              <span>Berangkatkan Mobil</span>
                            </button>
                          )}

                          {/* Point 5 & 6: Sedang Dikirim -> Menunggu Konfirmasi Pelanggan ATAU Mekanisme Alternatif Konfirmasi Manual BAST */}
                          {ord.status === 'DIKIRIM' && (
                            <div className="w-full space-y-1.5">
                              <div className="p-1.5 bg-amber-50 rounded-xl border border-amber-200 text-left">
                                <span className="block text-[10px] text-amber-900 font-extrabold flex items-center gap-1">
                                  <span>⏳</span> Menunggu Pelanggan
                                </span>
                                <span className="text-[9px] text-amber-700 block leading-tight mt-0.5">
                                  Pesanan tetap "Dikirim" sampai pelanggan konfirmasi di aplikasi.
                                </span>
                              </div>

                              {/* Mekanisme Alternatif: Konfirmasi Manual Bukti Fisik / BAST */}
                              <button
                                type="button"
                                onClick={() => handleOpenManualConfirm(ord)}
                                className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] shadow-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                                title="Konfirmasi manual jika supir telah kembali membawa BAST fisik bertanda tangan & cap Poktan"
                              >
                                <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Konfirmasi BAST (Manual)</span>
                              </button>
                            </div>
                          )}

                          {/* Point 6 Selesai: Tampilkan audit siapa yang konfirmasi */}
                          {ord.status === 'SELESAI' && (
                            <div className="w-full space-y-1 text-center">
                              {ord.confirmationSource === 'PELANGGAN' ? (
                                <div className="p-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-left">
                                  <span className="text-[10px] font-black text-emerald-900 flex items-center gap-1">
                                    <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                                    Dikonfirmasi Pelanggan
                                  </span>
                                  <span className="text-[9px] text-slate-600 block mt-0.5">
                                    Penerima: <strong>{ord.receivedBy}</strong>
                                  </span>
                                  {ord.receivedAt && (
                                    <span className="text-[9px] text-emerald-700 font-mono block">
                                      {ord.receivedAt}
                                    </span>
                                  )}
                                  <span className="text-[8px] text-slate-400 italic block mt-0.5">
                                    (Admin tidak perlu aksi manual)
                                  </span>
                                </div>
                              ) : (
                                <div className="p-1.5 rounded-xl bg-blue-50 border border-blue-200 text-left">
                                  <span className="text-[10px] font-black text-blue-900 flex items-center gap-1">
                                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                                    Konfirmasi BAST Admin
                                  </span>
                                  <span className="text-[9px] text-slate-600 block mt-0.5">
                                    Admin: <strong>{ord.confirmedByAdmin?.adminName || 'Admin Penjualan'}</strong>
                                  </span>
                                  {ord.confirmedByAdmin?.documentRef && (
                                    <span className="text-[9px] text-slate-600 font-mono block">
                                      Ref: {ord.confirmedByAdmin.documentRef}
                                    </span>
                                  )}
                                  {ord.receivedAt && (
                                    <span className="text-[9px] text-blue-700 font-mono block">
                                      {ord.receivedAt}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Action Links Bar */}
                          <div className="flex items-center justify-center gap-2 pt-1 border-t border-slate-100 w-full text-[10px]">
                            <button
                              type="button"
                              onClick={() => setSelectedOrderForHistory(ord)}
                              className="text-slate-500 hover:text-blue-700 font-bold flex items-center gap-0.5 cursor-pointer"
                              title="Lihat riwayat alur status & audit pesanan"
                            >
                              <History className="w-3 h-3 text-slate-400" />
                              <span>Riwayat</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOrderForShipment(ord);
                                setInputTrackingNumber(ord.trackingNumber || '');
                                setInputNewStatus(ord.status);
                              }}
                              className="text-slate-500 hover:text-blue-700 font-semibold cursor-pointer"
                              title="Edit nomor surat jalan atau status manual"
                            >
                              Edit SJ
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: KELOLA INVOICE / FAKTUR PENJUALAN */}
      {/* ============================================================== */}
      {activeTab === 'invoices' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Daftar Faktur Penjualan (Invoices)</h3>
              <p className="text-xs text-slate-500">Klik "Lihat & Cetak" untuk mencetak faktur formal ber-kop PT Cahya Agro Niaga Tumbuh Indah Kurnia</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[750px]">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">No. Invoice</th>
                  <th className="py-3 px-4">Rujukan Order</th>
                  <th className="py-3 px-4">Pelanggan</th>
                  <th className="py-3 px-4">Batas Jatuh Tempo</th>
                  <th className="py-3 px-4">Total Tagihan</th>
                  <th className="py-3 px-4">Status Pembayaran</th>
                  <th className="py-3 px-4 text-center">Aksi Dokumen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {orders.map((ord) => (
                  <tr key={ord.id || ord.orderNumber} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-700">
                      {ord.invoice?.number || `INV-${ord.orderNumber}`}
                    </td>
                    <td className="py-3.5 px-4 font-mono">{ord.orderNumber}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 break-words">{ord.recipientName || ord.customerName}</td>
                    <td className="py-3.5 px-4 text-slate-500">{ord.invoice?.dueDate || '03 Nov 2026'}</td>
                    <td className="py-3.5 px-4 font-black text-slate-900">Rp {ord.grandTotal?.toLocaleString('id-ID')}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
                        ord.paymentStatus === 'PAID' || ord.invoice?.status === 'PAID'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {ord.paymentStatus === 'PAID' || ord.invoice?.status === 'PAID' ? 'LUNAS (PAID)' : 'MENUNGGU PEMBAYARAN'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => setSelectedOrderForInvoice(ord)}
                        className="px-3.5 py-1.5 rounded-xl border border-blue-200 hover:bg-blue-50 text-blue-700 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
                      >
                        <FileText className="w-3.5 h-3.5 text-blue-600" />
                        <span>Lihat & Cetak Faktur</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: KELOLA PRODUK (CRUD LENGKAP: TAMBAH, EDIT, UPDATE, HAPUS, FOTO & KATEGORI) */}
      {/* ============================================================== */}
      {activeTab === 'products' && (() => {
        const filteredTableProducts = products.filter((p) => {
          const q = productSearchQuery.toLowerCase();
          const matchesSearch =
            (p.name || '').toLowerCase().includes(q) ||
            (p.sku || '').toLowerCase().includes(q) ||
            (p.brand || '').toLowerCase().includes(q) ||
            (p.category || '').toLowerCase().includes(q) ||
            (p.registrationNumber || p.regNo || '').toLowerCase().includes(q) ||
            (p.activeIngredient || '').toLowerCase().includes(q);

          if (productTypeFilter === 'ALL') return matchesSearch;
          return matchesSearch && p.type === productTypeFilter;
        });

        return (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-4">
            {/* Alert Sukses Database */}
            {productSuccessAlert && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl flex items-center justify-between text-xs font-bold animate-in fade-in duration-200 shadow-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{productSuccessAlert}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setProductSuccessAlert(null)}
                  className="p-1 text-emerald-600 hover:text-emerald-900 rounded-lg"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">Katalog Produk Pertanian & Kepatuhan Legalitas</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    {products.length} Produk Terdaftar
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Kelola master data produk, upload foto resmi, kategori, harga resmi Kementan RI, edit spesifikasi teknis, dan hapus produk.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => setShowAddCategoryModal(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 shadow-sm transition-all active:scale-95"
                >
                  <FolderPlus className="w-4 h-4 text-emerald-600" />
                  <span>+ Tambah Kategori</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAddProductModal(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Produk Baru</span>
                </button>
              </div>
            </div>

            {/* Baris Pencarian & Filter Kategori / Jenis */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={productSearchQuery}
                  onChange={(e) => setProductSearchQuery(e.target.value)}
                  placeholder="Cari produk berdasarkan nama, SKU, izin Kementan, bahan aktif..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium placeholder-slate-400"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">Filter:</span>
                <button
                  type="button"
                  onClick={() => setProductTypeFilter('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    productTypeFilter === 'ALL'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Semua ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => setProductTypeFilter('PUPUK')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    productTypeFilter === 'PUPUK'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  Pupuk ({products.filter((p) => p.type === 'PUPUK').length})
                </button>
                <button
                  type="button"
                  onClick={() => setProductTypeFilter('PESTISIDA')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    productTypeFilter === 'PESTISIDA'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'bg-white text-amber-800 border border-amber-200 hover:bg-amber-50'
                  }`}
                >
                  Pestisida ({products.filter((p) => p.type === 'PESTISIDA').length})
                </button>
              </div>
            </div>

            {/* Tabel Produk Responsif dengan Foto & Aksi Edit/Hapus */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[850px]">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-3 w-16 text-center">Foto</th>
                    <th className="py-3 px-4">SKU & Kategori</th>
                    <th className="py-3 px-4">Nama Produk & Produsen</th>
                    <th className="py-3 px-4">Izin Edar Kementan RI</th>
                    <th className="py-3 px-4">Bahan Aktif & Kemasan</th>
                    <th className="py-3 px-4">Harga Resmi</th>
                    <th className="py-3 px-4">Stok</th>
                    <th className="py-3 px-4 text-center">Aksi Manajemen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredTableProducts.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        Tidak ada produk yang cocok dengan pencarian / filter ini.
                      </td>
                    </tr>
                  ) : (
                    filteredTableProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* Foto Thumbnail */}
                        <td className="py-3 px-3 text-center">
                          <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center mx-auto shadow-xs">
                            {p.imageUrl ? (
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                className="w-full h-full object-contain p-0.5"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <Package className="w-5 h-5 text-slate-400" />
                            )}
                          </div>
                        </td>

                        {/* SKU & Jenis / Kategori */}
                        <td className="py-3.5 px-4">
                          <span className="font-mono font-bold text-slate-900 block">{p.sku}</span>
                          <span className="inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono font-bold border border-emerald-200 mt-0.5">
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                            Database Sync
                          </span>
                          <div className="flex flex-wrap items-center gap-1 mt-1">
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              p.type === 'PUPUK' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {p.type}
                            </span>
                            {p.category && (
                              <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 truncate max-w-[130px]">
                                {p.category}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Nama Produk & Produsen */}
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-800 break-words">{p.name}</div>
                          <div className="text-[10px] text-slate-400 font-medium">
                            {p.brand || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia'}
                          </div>
                        </td>

                        {/* Izin Edar Kementan RI */}
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-700 whitespace-nowrap">
                          {p.registrationNumber || p.regNo}
                        </td>

                        {/* Bahan Aktif & Kemasan */}
                        <td className="py-3.5 px-4 text-slate-600 max-w-xs break-words">
                          <div>{p.activeIngredient || '-'}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Kemasan: {p.packagingSize || '-'} ({p.unit || 'Unit'})
                          </div>
                        </td>

                        {/* Harga Resmi */}
                        <td className="py-3.5 px-4 font-black text-slate-900 whitespace-nowrap">
                          Rp {Number(p.price || 0).toLocaleString('id-ID')}
                        </td>

                        {/* Stok */}
                        <td className="py-3.5 px-4 font-bold text-slate-800 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            (p.stock || 0) > 10 ? 'bg-slate-100 text-slate-800' : 'bg-red-50 text-red-700'
                          }`}>
                            {p.stock || 0} {p.unit || 'Unit'}
                          </span>
                        </td>

                        {/* Aksi Manajemen: Edit & Hapus */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEditProduct(p)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-bold text-[11px] transition-all active:scale-95 shadow-xs"
                              title="Edit & Update Data Produk"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenDeleteProduct(p)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 font-bold text-[11px] transition-all active:scale-95 shadow-xs"
                              title="Hapus Produk dari Katalog"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* ============================================================== */}
      {/* TAB 4: KELOLA DATA PELANGGAN & POKTAN (CRUD LENGKAP) */}
      {/* ============================================================== */}
      {activeTab === 'customers' && (
        <div className="bg-white rounded-xl border border-[#ded7c8] shadow-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-[#ded7c8]">
            <div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-agro-700" />
                <h3 className="text-base font-bold text-agro-950 font-serif">
                  Data Pelanggan & Kelompok Tani (Poktan) Binaan
                </h3>
              </div>
              <p className="text-xs text-earth-600 mt-0.5">
                Basis data mitra tani terdaftar (tersinkronisasi otomatis dengan registrasi publik & kendali Kepala Cabang).
              </p>
            </div>

            <button
              onClick={handleOpenAddCustomer}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-agro-700 hover:bg-agro-800 text-white text-xs font-bold shadow-card transition-all touch-press shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Pelanggan Baru</span>
            </button>
          </div>

          {/* Baris Pencarian Mitra */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#faf8f5] p-3 rounded-lg border border-[#e7e2d7]">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-earth-400" />
              <input
                type="text"
                value={customerSearchQuery}
                onChange={(e) => setCustomerSearchQuery(e.target.value)}
                placeholder="Cari nama petani, kelompok tani, email, wilayah..."
                className="w-full pl-9 pr-8 py-2 text-xs rounded-lg bg-white border border-[#ded7c8] focus:outline-none focus:ring-2 focus:ring-agro-600 font-medium placeholder:text-earth-400 text-agro-950"
              />
              {customerSearchQuery && (
                <button
                  onClick={() => setCustomerSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-earth-400 hover:text-earth-700 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="text-xs text-earth-600">
              Menampilkan <strong>{filteredCustomers.length}</strong> dari <strong>{localCustomers.length}</strong> mitra terdaftar
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead className="bg-[#faf8f5] text-earth-700 font-mono text-[10px] uppercase tracking-wider font-bold border-b border-[#ded7c8]">
                <tr>
                  <th className="py-3 px-4">Nama Pelanggan</th>
                  <th className="py-3 px-4">Kelompok Tani (Poktan)</th>
                  <th className="py-3 px-4">Wilayah Domisili</th>
                  <th className="py-3 px-4">Kontak WhatsApp / Telp</th>
                  <th className="py-3 px-4">Status Verifikasi</th>
                  <th className="py-3 px-4 text-center">Aksi Manajemen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ede6] text-earth-800">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-earth-500">
                      <Users className="w-8 h-8 mx-auto opacity-30 mb-2" />
                      <p className="font-semibold">Belum ada mitra tani yang sesuai dengan pencarian.</p>
                      <p className="text-[11px] text-earth-400 mt-0.5">Semua petani yang mendaftar di halaman registrasi akan langsung tampil di sini.</p>
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((c) => (
                    <tr key={c.id || c.email} className="hover:bg-[#faf8f5]/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-agro-950 font-serif break-words">{c.fullName}</div>
                        <div className="text-[10px] font-mono text-earth-500">{c.email}</div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-agro-900 break-words">{c.groupName || 'Mitra Mandiri'}</td>
                      <td className="py-3.5 px-4 text-earth-600">{c.city || '-'}</td>
                      <td className="py-3.5 px-4 font-mono font-medium text-earth-800">{c.phone || '-'}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap border ${
                          c.status === 'VERIFIED' || c.status === 'AKTIF'
                            ? 'bg-agro-50 text-agro-800 border-agro-200'
                            : 'bg-harvest-50 text-harvest-800 border-harvest-200'
                        }`}>
                          {c.status || 'VERIFIED'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenEditCustomer(c)}
                            className="p-1.5 rounded-lg border border-[#ded7c8] hover:bg-agro-50 text-agro-800 transition-colors"
                            title="Edit / Update Data Pelanggan"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteCustomer(c)}
                            className="p-1.5 rounded-lg border border-pesticide-200 hover:bg-pesticide-50 text-pesticide-700 transition-colors"
                            title="Hapus Data Pelanggan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: EDIT / TAMBAH PELANGGAN & POKTAN (RESPONSIF) */}
      {/* ============================================================== */}
      {customerModalType && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-[95vw] sm:max-w-md w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 sm:p-6 flex justify-between items-start border-b border-slate-100 shrink-0">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  {customerModalType === 'ADD' ? 'Tambah Pelanggan Baru' : 'Edit Data Pelanggan'}
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                  {customerModalType === 'ADD' ? 'Pendaftaran Mitra Tani' : `Perbarui: ${customerForm.fullName}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCustomerModalType(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form id="customer-form" onSubmit={handleSaveCustomerSubmit} className="p-5 sm:p-6 space-y-3.5 text-xs overflow-y-auto flex-1">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Petani / Kontak Utama *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: H. Sudirman"
                  value={customerForm.fullName}
                  onChange={(e) => setCustomerForm({ ...customerForm, fullName: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Kelompok Tani (Poktan) / KUD *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Poktan Tani Jaya Jambi"
                  value={customerForm.groupName}
                  onChange={(e) => setCustomerForm({ ...customerForm, groupName: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">No. WhatsApp / HP *</label>
                  <input
                    type="tel"
                    required
                    placeholder="081234567890"
                    value={customerForm.phone}
                    onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-mono font-medium focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Wilayah Domisili *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Jambi"
                    value={customerForm.city}
                    onChange={(e) => setCustomerForm({ ...customerForm, city: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-medium focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Status Verifikasi</label>
                <select
                  value={customerForm.status}
                  onChange={(e) => setCustomerForm({ ...customerForm, status: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-semibold"
                >
                  <option value="VERIFIED">TERVERIFIKASI (VERIFIED)</option>
                  <option value="PENDING">MENUNGGU VERIFIKASI (PENDING)</option>
                </select>
              </div>
            </form>

            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCustomerModalType(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                form="customer-form"
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md shadow-blue-600/20 active:scale-95 transition-all"
              >
                Simpan Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: INPUT STATUS & RESI PENGIRIMAN MOBIL OPERASIONAL (RESPONSIF) */}
      {/* ============================================================== */}
      {selectedOrderForShipment && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-[95vw] sm:max-w-md w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 sm:p-6 flex justify-between items-start border-b border-slate-100 shrink-0">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-800">
                  Update Status & Surat Jalan Mobil Kantor
                </h3>
                <p className="text-xs text-slate-500 font-mono">Order: {selectedOrderForShipment.orderNumber}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderForShipment(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form id="shipping-form" onSubmit={handleUpdateShippingSubmit} className="p-5 sm:p-6 space-y-4 text-xs overflow-y-auto flex-1">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Status Alur Pesanan
                </label>
                <select
                  value={inputNewStatus}
                  onChange={(e) => setInputNewStatus(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-blue-500"
                >
                  <option value="DIBAYAR">DIBAYAR</option>
                  <option value="DIPROSES_GUDANG">DIPROSES GUDANG</option>
                  <option value="DIKIRIM">DIKIRIM (Dalam Pengantaran Mobil Operasional)</option>
                  <option value="SELESAI">SELESAI (Sampai di Lahan Petani)</option>
                  <option value="DIBATALKAN">DIBATALKAN</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Nomor Surat Jalan / Resi Pengantaran Mobil Kantor *
                </label>
                <input
                  type="text"
                  required
                  value={inputTrackingNumber}
                  onChange={(e) => setInputTrackingNumber(e.target.value)}
                  placeholder="Contoh: SJ-OPR-20261102-01"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-mono font-bold focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </form>

            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedOrderForShipment(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                form="shipping-form"
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md shadow-blue-600/20 flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Simpan Perubahan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: TAMBAH PRODUK BARU DENGAN UPLOAD FOTO & KATEGORI (POINT 3, 4) */}
      {/* ============================================================== */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-[95vw] sm:max-w-2xl w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 sm:p-6 flex justify-between items-start border-b border-slate-100 shrink-0 bg-slate-50/50">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  Master Data Produk Pertanian
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">Tambah Produk Pupuk / Pestisida</h3>
                <p className="text-xs text-slate-500">Lengkapi formulir dengan foto produk, kategori, dan izin edar resmi Kementan RI</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form id="add-product-form" onSubmit={handleSaveProductSubmit} className="p-5 sm:p-6 space-y-4 text-xs overflow-y-auto flex-1">
              
              {/* UPLOAD FOTO PRODUK */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                <label className="block font-bold text-slate-800">
                  Foto Produk (Upload File) *
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="w-20 h-20 rounded-2xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                    {newProd.imageUrl ? (
                      <img src={newProd.imageUrl} alt="Preview Produk" className="w-full h-full object-contain p-1" />
                    ) : (
                      <div className="text-center p-2">
                        <ImageIcon className="w-6 h-6 text-slate-300 mx-auto" />
                        <span className="text-[9px] text-slate-400 font-medium block mt-0.5">Belum ada foto</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5 w-full">
                    <input
                      type="file"
                      id="add-product-photo"
                      accept="image/*"
                      onChange={(e) => handleProductPhotoUpload(e, false)}
                      className="block w-full text-xs text-slate-500 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">
                        Format: JPG, PNG, WebP (Maks. 4MB). Preview instan base64.
                      </span>
                      {newProd.imageUrl && (
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(false)}
                          className="text-[11px] text-red-600 hover:text-red-800 font-bold"
                        >
                          Hapus Foto
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SKU & Jenis */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">SKU Produk *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: PPK-NPK-990"
                    value={newProd.sku}
                    onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Golongan / Jenis *</label>
                  <select
                    value={newProd.type}
                    onChange={(e) => setNewProd({ ...newProd, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  >
                    <option value="PUPUK">PUPUK PERTANIAN</option>
                    <option value="PESTISIDA">PESTISIDA KIMIA / ORGANIK</option>
                  </select>
                </div>
              </div>

              {/* Kategori Spesifik */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700">Kategori Spesifik Produk *</label>
                  <button
                    type="button"
                    onClick={() => setShowAddCategoryModal(true)}
                    className="text-[11px] text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>+ Tambah Kategori Baru</span>
                  </button>
                </div>
                <select
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                >
                  <option value="">-- Pilih Kategori --</option>
                  {categories
                    .filter((c) => !c.type || c.type === newProd.type)
                    .map((c) => (
                      <option key={c.id || c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>

              {/* Nama & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Lengkap Produk *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Pupuk NPK Mutiara 16-16-16"
                    value={newProd.name}
                    onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Produsen / Brand *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Petrokimia Gresik, Syngenta"
                    value={newProd.brand}
                    onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                  />
                </div>
              </div>

              {/* Izin Edar & Harga */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Izin Edar Kementan RI *</label>
                  <input
                    type="text"
                    required
                    placeholder="RI. 01012024991"
                    value={newProd.registrationNumber}
                    onChange={(e) => setNewProd({ ...newProd, registrationNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold text-emerald-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Harga Resmi Petani (Rp) *</label>
                  <input
                    type="number"
                    required
                    placeholder="350000"
                    value={newProd.price}
                    onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>
              </div>

              {/* Stok, Kemasan, Satuan */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Stok Awal Gudang *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="50"
                    value={newProd.stock}
                    onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Ukuran Kemasan *</label>
                  <input
                    type="text"
                    required
                    placeholder="50 Kg / 1 Liter / 250 ml"
                    value={newProd.packagingSize}
                    onChange={(e) => setNewProd({ ...newProd, packagingSize: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Satuan *</label>
                  <select
                    value={newProd.unit}
                    onChange={(e) => setNewProd({ ...newProd, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                  >
                    <option value="Sak">Sak</option>
                    <option value="Botol">Botol</option>
                    <option value="Jerigen">Jerigen</option>
                    <option value="Dus">Dus</option>
                    <option value="Kg">Kg</option>
                    <option value="Liter">Liter</option>
                  </select>
                </div>
              </div>

              {/* Bahan Aktif */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Bahan Aktif & Konsentrasi *</label>
                <input
                  type="text"
                  required
                  placeholder="Kandungan N: 16%, P2O5: 16%, K2O: 16% atau Klorantraniliprol 50 g/l"
                  value={newProd.activeIngredient}
                  onChange={(e) => setNewProd({ ...newProd, activeIngredient: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              {/* Petunjuk Dosis & Sasaran */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Petunjuk Dosis & Aplikasi</label>
                  <textarea
                    rows={2}
                    placeholder="Dosis rekomendasi per hektar atau liter air..."
                    value={newProd.dosageInstruction}
                    onChange={(e) => setNewProd({ ...newProd, dosageInstruction: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Sasaran Tanaman / Hama</label>
                  <textarea
                    rows={2}
                    placeholder="Padi Sawah, Jagung, Cabai, Ulat Grayak..."
                    value={newProd.targetPestsOrCrops}
                    onChange={(e) => setNewProd({ ...newProd, targetPestsOrCrops: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>
            </form>

            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                form="add-product-form"
                disabled={isSubmittingProduct}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all disabled:opacity-60 flex items-center gap-1.5"
              >
                {isSubmittingProduct ? (
                  <>
                    <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Menyimpan ke Database...</span>
                  </>
                ) : (
                  <span>Simpan Produk Baru</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: EDIT & UPDATE PRODUK (POINT 5) */}
      {/* ============================================================== */}
      {showEditProductModal && editProd && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-[95vw] sm:max-w-2xl w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 sm:p-6 flex justify-between items-start border-b border-slate-100 shrink-0 bg-blue-50/50">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  Update Data Produk
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                  Edit Produk: {editProd.name}
                </h3>
                <p className="text-xs text-slate-500">Perbarui spesifikasi teknis, harga resmi, foto, atau stok produk</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowEditProductModal(false);
                  setEditProd(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form id="edit-product-form" onSubmit={handleUpdateProductSubmit} className="p-5 sm:p-6 space-y-4 text-xs overflow-y-auto flex-1">
              
              {/* UPLOAD / GANTI FOTO PRODUK */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                <label className="block font-bold text-slate-800">
                  Foto Produk (Ganti / Perbarui)
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="w-20 h-20 rounded-2xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                    {editProd.imageUrl ? (
                      <img src={editProd.imageUrl} alt="Preview Produk" className="w-full h-full object-contain p-1" />
                    ) : (
                      <div className="text-center p-2">
                        <ImageIcon className="w-6 h-6 text-slate-300 mx-auto" />
                        <span className="text-[9px] text-slate-400 font-medium block mt-0.5">Belum ada foto</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5 w-full">
                    <input
                      type="file"
                      id="edit-product-photo"
                      accept="image/*"
                      onChange={(e) => handleProductPhotoUpload(e, true)}
                      className="block w-full text-xs text-slate-500 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">
                        Format: JPG, PNG, WebP (Maks. 4MB).
                      </span>
                      {editProd.imageUrl && (
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(true)}
                          className="text-[11px] text-red-600 hover:text-red-800 font-bold"
                        >
                          Hapus Foto
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SKU & Jenis */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">SKU Produk *</label>
                  <input
                    type="text"
                    required
                    value={editProd.sku}
                    onChange={(e) => setEditProd({ ...editProd, sku: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Golongan / Jenis *</label>
                  <select
                    value={editProd.type}
                    onChange={(e) => setEditProd({ ...editProd, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  >
                    <option value="PUPUK">PUPUK PERTANIAN</option>
                    <option value="PESTISIDA">PESTISIDA KIMIA / ORGANIK</option>
                  </select>
                </div>
              </div>

              {/* Kategori Spesifik */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700">Kategori Spesifik Produk *</label>
                  <button
                    type="button"
                    onClick={() => setShowAddCategoryModal(true)}
                    className="text-[11px] text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>+ Tambah Kategori Baru</span>
                  </button>
                </div>
                <select
                  value={editProd.category}
                  onChange={(e) => setEditProd({ ...editProd, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                >
                  <option value="">-- Pilih Kategori --</option>
                  {categories
                    .filter((c) => !c.type || c.type === editProd.type)
                    .map((c) => (
                      <option key={c.id || c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>

              {/* Nama & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Lengkap Produk *</label>
                  <input
                    type="text"
                    required
                    value={editProd.name}
                    onChange={(e) => setEditProd({ ...editProd, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Produsen / Brand *</label>
                  <input
                    type="text"
                    required
                    value={editProd.brand}
                    onChange={(e) => setEditProd({ ...editProd, brand: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                  />
                </div>
              </div>

              {/* Izin Edar & Harga */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Izin Edar Kementan RI *</label>
                  <input
                    type="text"
                    required
                    value={editProd.registrationNumber}
                    onChange={(e) => setEditProd({ ...editProd, registrationNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold text-emerald-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Harga Resmi Petani (Rp) *</label>
                  <input
                    type="number"
                    required
                    value={editProd.price}
                    onChange={(e) => setEditProd({ ...editProd, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>
              </div>

              {/* Stok, Kemasan, Satuan */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Stok Gudang *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editProd.stock}
                    onChange={(e) => setEditProd({ ...editProd, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Ukuran Kemasan *</label>
                  <input
                    type="text"
                    required
                    value={editProd.packagingSize}
                    onChange={(e) => setEditProd({ ...editProd, packagingSize: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Satuan *</label>
                  <select
                    value={editProd.unit}
                    onChange={(e) => setEditProd({ ...editProd, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                  >
                    <option value="Sak">Sak</option>
                    <option value="Botol">Botol</option>
                    <option value="Jerigen">Jerigen</option>
                    <option value="Dus">Dus</option>
                    <option value="Kg">Kg</option>
                    <option value="Liter">Liter</option>
                  </select>
                </div>
              </div>

              {/* Bahan Aktif */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Bahan Aktif & Konsentrasi *</label>
                <input
                  type="text"
                  required
                  value={editProd.activeIngredient}
                  onChange={(e) => setEditProd({ ...editProd, activeIngredient: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              {/* Petunjuk Dosis & Sasaran */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Petunjuk Dosis & Aplikasi</label>
                  <textarea
                    rows={2}
                    value={editProd.dosageInstruction}
                    onChange={(e) => setEditProd({ ...editProd, dosageInstruction: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Sasaran Tanaman / Hama</label>
                  <textarea
                    rows={2}
                    value={editProd.targetPestsOrCrops}
                    onChange={(e) => setEditProd({ ...editProd, targetPestsOrCrops: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>
            </form>

            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowEditProductModal(false);
                  setEditProd(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                form="edit-product-form"
                disabled={isSubmittingProduct}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-60 flex items-center gap-1.5"
              >
                {isSubmittingProduct ? (
                  <>
                    <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Menyimpan Perubahan...</span>
                  </>
                ) : (
                  <span>Simpan Perubahan Produk</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: TAMBAH KATEGORI BARU (POINT 4) */}
      {/* ============================================================== */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 sm:p-6 flex justify-between items-start border-b border-slate-100 bg-emerald-50/50">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  Klasifikasi Produk
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">Tambah Kategori Baru</h3>
                <p className="text-xs text-slate-500">Kategori baru akan langsung tersedia di katalog pembeli dan form produk</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCategoryModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategorySubmit} className="p-5 sm:p-6 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Kategori *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Pupuk Majemuk Khusus, Fungisida Hayati"
                  value={newCategoryForm.name}
                  onChange={(e) => setNewCategoryForm({ ...newCategoryForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Tipe Golongan *</label>
                <select
                  value={newCategoryForm.type}
                  onChange={(e) => setNewCategoryForm({ ...newCategoryForm, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                >
                  <option value="PUPUK">PUPUK PERTANIAN</option>
                  <option value="PESTISIDA">PESTISIDA KIMIA / ORGANIK</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Deskripsi Singkat (Opsional)</label>
                <textarea
                  rows={2}
                  placeholder="Keterangan klasifikasi produk..."
                  value={newCategoryForm.description}
                  onChange={(e) => setNewCategoryForm({ ...newCategoryForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCategoryModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
                >
                  Simpan Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: KONFIRMASI HAPUS PRODUK (POINT 5) */}
      {/* ============================================================== */}
      {showDeleteProductModal && deletingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto shadow-inner">
                <Trash2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">Hapus Produk dari Katalog?</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Produk <span className="font-bold text-slate-800">"{deletingProduct.name}"</span> (SKU: {deletingProduct.sku}) akan dihapus secara permanen dari katalog dan toko pembeli.
                </p>
              </div>

              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-left text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  Perubahan ini otomatis langsung tersinkronisasi ke katalog produk petani.
                </span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteProductModal(false);
                  setDeletingProduct(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteProduct}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md shadow-red-600/20 active:scale-95 transition-all"
              >
                Ya, Hapus Produk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL FAKTUR PENJUALAN FORMAL BER-KOP PERUSAHAAN */}
      {/* ============================================================== */}
      <FormalInvoiceModal
        isOpen={!!selectedOrderForInvoice}
        order={selectedOrderForInvoice}
        onClose={() => setSelectedOrderForInvoice(null)}
      />

      {/* ============================================================== */}
      {/* MODAL: MEKANISME ALTERNATIF KONFIRMASI MANUAL ADMIN PENJUALAN */}
      {/* ============================================================== */}
      {selectedOrderForManualConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-[95vw] sm:max-w-xl w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header Modal */}
            <div className="p-5 sm:p-6 flex justify-between items-start border-b border-slate-100 shrink-0 bg-slate-50">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  Mekanisme Alternatif SOP Distribusi
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  Konfirmasi Penerimaan Barang Manual
                </h3>
                <p className="text-xs text-slate-500">
                  Digunakan untuk pesanan yang telah diterima di lahan tetapi pelanggan tidak mengonfirmasi via aplikasi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderForManualConfirm(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <form id="manual-confirm-form" onSubmit={handleSubmitManualConfirm} className="p-5 sm:p-6 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Order Quick Context */}
              <div className="p-3 bg-blue-50/60 rounded-2xl border border-blue-200/80 space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono font-bold text-blue-900">
                    {selectedOrderForManualConfirm.orderNumber}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-blue-200">
                    SJ: {selectedOrderForManualConfirm.trackingNumber || 'SJ-OPR-AKTIF'}
                  </span>
                </div>
                <p className="text-slate-700">
                  Petani / Poktan: <strong>{selectedOrderForManualConfirm.recipientName || selectedOrderForManualConfirm.customerName}</strong> ({selectedOrderForManualConfirm.recipientPhone})
                </p>
                <p className="text-slate-500 text-[11px] break-words">
                  Tujuan: {selectedOrderForManualConfirm.shippingAddress}
                </p>
                {selectedOrderForManualConfirm.shippedAt && (
                  <p className="text-[11px] text-indigo-700 font-medium">
                    Diberangkatkan pada: <strong>{selectedOrderForManualConfirm.shippedAt}</strong>
                  </p>
                )}
              </div>

              {/* Rincian Produk Fisik */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Barang Fisik yang Diserahterimakan:
                </span>
                <div className="divide-y divide-slate-200/70">
                  {selectedOrderForManualConfirm.items?.map((it, idx) => (
                    <div key={idx} className="py-1 flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-800 break-words">• {it.name} ({it.packagingSize})</span>
                      <span className="font-bold text-slate-900">{it.qty || it.quantity} unit</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 1. Alasan Konfirmasi Manual (Wajib) */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Dasar Alasan Konfirmasi Manual (Bukti Valid) *
                </label>
                <select
                  value={manualReason}
                  onChange={(e) => setManualReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Surat Jalan fisik / BAST telah ditandatangani dan dicap basah oleh Poktan">
                    Surat Jalan fisik / BAST telah ditandatangani dan dicap basah oleh Poktan
                  </option>
                  <option value="Petani / Penanggung Jawab Poktan konfirmasi penerimaan via Telepon / WhatsApp resmi">
                    Petani / Penanggung Jawab Poktan konfirmasi penerimaan via Telepon / WhatsApp resmi
                  </option>
                  <option value="Serah terima di posko/lahan binaan disaksikan oleh Petugas Penyuluh Pertanian Lapangan (PPL)">
                    Serah terima di posko/lahan binaan disaksikan oleh Petugas Penyuluh Pertanian Lapangan (PPL)
                  </option>
                  <option value="Lainnya (Pemberitahuan khusus dengan Berita Acara Serah Terima)">
                    Lainnya (Pemberitahuan khusus dengan Berita Acara Serah Terima)
                  </option>
                </select>
              </div>

              {/* 2. Nomor Dokumen Rujukan / BAST Fisik (Wajib) */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Nomor Referensi Dokumen Fisik / BAST Terarsip *
                </label>
                <input
                  type="text"
                  required
                  value={manualDocRef}
                  onChange={(e) => setManualDocRef(e.target.value)}
                  placeholder="Contoh: BAST-20261103-01 / SJ-FISIK-8819"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  Rujukan nomor fisik Surat Jalan yang dibawa kembali oleh pengemudi mobil operasional.
                </span>
              </div>

              {/* 3. Identitas Admin yang Mengesahkan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Petugas Admin Penjualan (Tercatat Otomatis)
                  </label>
                  <input
                    type="text"
                    disabled
                    value={currentUser?.fullName || 'ZULKARNAIN (Admin Penjualan Cabang)'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 font-semibold text-slate-700 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Penerima Fisik di Lahan *
                  </label>
                  <input
                    type="text"
                    required
                    value={manualReceiverName}
                    onChange={(e) => setManualReceiverName(e.target.value)}
                    placeholder="Nama orang yang menerima di lahan"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* 4. Catatan Pemeriksaan Fisik */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Catatan Pemeriksaan Fisik Barang & Pengantaran
                </label>
                <textarea
                  rows={2}
                  value={manualNotes}
                  onChange={(e) => setManualNotes(e.target.value)}
                  placeholder="Catatan kondisi kemasan, segel, atau situasi serah terima..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* 5. Checkbox Verifikasi Kepatuhan SOP */}
              <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-50/80 border border-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={manualComplianceChecked}
                  onChange={(e) => setManualComplianceChecked(e.target.checked)}
                  className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="text-[11px] text-amber-950 font-medium leading-relaxed">
                  <strong>Pernyataan Kepatuhan:</strong> Saya menyatakan dengan bertanggung jawab bahwa konfirmasi manual ini dilakukan berdasarkan bukti fisik penerimaan barang yang sah dan valid (dokumen bertanda tangan/cap Poktan).
                </span>
              </label>
            </form>

            {/* Footer Modal */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedOrderForManualConfirm(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                form="manual-confirm-form"
                disabled={!manualComplianceChecked || !manualDocRef.trim()}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold shadow-md shadow-blue-600/20 flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Sahkan & Selesaikan Pesanan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: RIWAYAT ALUR STATUS & JEJAK AUDIT PESANAN (TIMELINE) */}
      {/* ============================================================== */}
      {selectedOrderForHistory && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-[95vw] sm:max-w-xl w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header Modal */}
            <div className="p-5 sm:p-6 flex justify-between items-start border-b border-slate-100 shrink-0 bg-slate-50">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800">
                  Jejak Audit & Riwayat Pesanan
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                  Riwayat Alur Status: {selectedOrderForHistory.orderNumber}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  SJ: {selectedOrderForHistory.trackingNumber || 'Belum Ada'} • Armada: {selectedOrderForHistory.shippingCourier || 'Mobil Operasional Kantor'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderForHistory(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Timeline Body */}
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              <div className="space-y-4">
                {(selectedOrderForHistory.statusHistory && selectedOrderForHistory.statusHistory.length > 0) ? (
                  selectedOrderForHistory.statusHistory.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-3 relative">
                      {/* Vertical line connector */}
                      {idx !== selectedOrderForHistory.statusHistory.length - 1 && (
                        <div className="absolute left-3.5 top-7 bottom-0 w-0.5 bg-slate-200 -mb-4"></div>
                      )}
                      
                      {/* Step Indicator Dot */}
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-sm z-10 ${
                        step.status === 'SELESAI'
                          ? 'bg-emerald-600 text-white'
                          : step.status === 'DIKIRIM'
                          ? 'bg-indigo-600 text-white'
                          : step.status === 'DIPROSES_GUDANG'
                          ? 'bg-purple-600 text-white'
                          : step.status === 'DIBAYAR'
                          ? 'bg-blue-600 text-white'
                          : 'bg-amber-500 text-white'
                      }`}>
                        {step.status === 'SELESAI' ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : step.status === 'DIKIRIM' ? (
                          <Truck className="w-4 h-4" />
                        ) : step.status === 'DIPROSES_GUDANG' ? (
                          <Package className="w-4 h-4" />
                        ) : (
                          <Clock className="w-4 h-4" />
                        )}
                      </div>

                      {/* Content Card */}
                      <div className="flex-1 bg-slate-50/80 rounded-2xl p-3 border border-slate-200/80 space-y-1">
                        <div className="flex flex-wrap justify-between items-center gap-1">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            step.status === 'SELESAI'
                              ? 'bg-emerald-100 text-emerald-900'
                              : step.status === 'DIKIRIM'
                              ? 'bg-indigo-100 text-indigo-900'
                              : step.status === 'DIPROSES_GUDANG'
                              ? 'bg-purple-100 text-purple-900'
                              : step.status === 'DIBAYAR'
                              ? 'bg-blue-100 text-blue-900'
                              : 'bg-amber-100 text-amber-900'
                          }`}>
                            {step.status?.replace('_', ' ')}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500">
                            {step.timestamp}
                          </span>
                        </div>

                        <p className="font-bold text-slate-800 text-[11px] pt-0.5">
                          Aktor: <span className="text-blue-700">{step.actor || 'Sistem'}</span>
                        </p>

                        <p className="text-slate-600 leading-relaxed text-[11px]">
                          {step.notes}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-slate-400">
                    Belum ada riwayat status tercatat untuk pesanan ini.
                  </div>
                )}
              </div>

              {/* Ringkasan Konfirmasi Penyelesaian */}
              {selectedOrderForHistory.status === 'SELESAI' && (
                <div className="mt-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    <CheckCheck className="w-4 h-4 text-emerald-600" />
                    <span>Pesanan Dinyatakan Selesai</span>
                  </div>
                  <p className="text-[11px] text-emerald-900">
                    Metode Konfirmasi: <strong>{selectedOrderForHistory.confirmationSource === 'PELANGGAN' ? 'Konfirmasi Mandiri oleh Pelanggan' : 'Konfirmasi Manual Admin Penjualan (BAST)'}</strong>
                  </p>
                  <p className="text-[11px] text-emerald-800">
                    Penerima: <strong>{selectedOrderForHistory.receivedBy}</strong> • Waktu: {selectedOrderForHistory.receivedAt}
                  </p>
                  {selectedOrderForHistory.confirmedByAdmin && (
                    <div className="mt-1 pt-1 border-t border-emerald-200/70 text-[10px] text-emerald-900 font-mono">
                      Admin: {selectedOrderForHistory.confirmedByAdmin.adminName} | Ref: {selectedOrderForHistory.confirmedByAdmin.documentRef}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Modal */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setSelectedOrderForHistory(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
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
