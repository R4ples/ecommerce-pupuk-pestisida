import React, { useState, useMemo, useEffect } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Package, 
  FileSpreadsheet, 
  Printer, 
  ShieldCheck, 
  Award, 
  CheckCircle2,
  BarChart3,
  Settings,
  Search,
  Filter,
  Download,
  Save,
  RotateCcw,
  Building2,
  Target,
  Compass,
  Phone,
  Mail,
  MapPin,
  Clock,
  Plus,
  Trash2,
  Eye,
  X,
  ChevronRight,
  Scale,
  FileText,
  Sparkles,
  Truck,
  AlertCircle,
  Calendar,
  Layers,
  Users,
  Edit3,
  UserCheck,
  UserX,
  Power,
  Sprout,
  Warehouse,
  Check,
  Lock
} from 'lucide-react';
import { 
  getStoredCustomers, 
  INITIAL_COMPANY_SETTINGS,
  getStoredUsers,
  updateStoredUserAccount 
} from '../utils/storage';

export default function BranchManagerDashboard({
  currentUser,
  orders = [],
  products = [],
  batches = [],
  companySettings = INITIAL_COMPANY_SETTINGS,
  onSaveCompanySettings,
  usersList = [],
  onUpdateUserAccount,
  customers = [],
}) {
  // 1. Navigation State Antar-Tab ('dashboard', 'users', 'reports', 'settings')
  const [activeTab, setActiveTab] = useState('dashboard');

  // 2. Filter State untuk Dashboard & Audit
  const [timeframe, setTimeframe] = useState('THIS_MONTH'); // 'TODAY', 'LAST_7_DAYS', 'THIS_MONTH', 'THIS_QUARTER', 'ALL'
  const [auditSearch, setAuditSearch] = useState('');
  const [auditStatusFilter, setAuditStatusFilter] = useState('ALL');
  const [selectedAuditOrder, setSelectedAuditOrder] = useState(null);

  // 3. State Fitur "Tarik Laporan"
  const [reportType, setReportType] = useState('SALES'); // 'SALES', 'PRODUCTS', 'CUSTOMERS', 'FEFO'
  const [reportTimeframe, setReportTimeframe] = useState('THIS_MONTH');
  const [reportSearch, setReportSearch] = useState('');
  const [isPrintingReport, setIsPrintingReport] = useState(false);

  // 4. Form State untuk Pengaturan Website & Profil Perusahaan (CMS)
  const [formData, setFormData] = useState(() => ({
    name: companySettings?.name || INITIAL_COMPANY_SETTINGS.name,
    shortName: companySettings?.shortName || INITIAL_COMPANY_SETTINGS.shortName,
    tagline: companySettings?.tagline || INITIAL_COMPANY_SETTINGS.tagline,
    headline: companySettings?.headline || INITIAL_COMPANY_SETTINGS.headline,
    subheadline: companySettings?.subheadline || INITIAL_COMPANY_SETTINGS.subheadline,
    aboutDescription: companySettings?.aboutDescription || INITIAL_COMPANY_SETTINGS.aboutDescription,
    vision: companySettings?.vision || INITIAL_COMPANY_SETTINGS.vision,
    missions: companySettings?.missions ? [...companySettings.missions] : [...INITIAL_COMPANY_SETTINGS.missions],
    legal: {
      nib: companySettings?.legal?.nib || INITIAL_COMPANY_SETTINGS.legal.nib,
      npwp: companySettings?.legal?.npwp || INITIAL_COMPANY_SETTINGS.legal.npwp,
      kementanLicense: companySettings?.legal?.kementanLicense || INITIAL_COMPANY_SETTINGS.legal.kementanLicense,
      warehouseSafety: companySettings?.legal?.warehouseSafety || INITIAL_COMPANY_SETTINGS.legal.warehouseSafety,
    },
    contact: {
      address: companySettings?.contact?.address || INITIAL_COMPANY_SETTINGS.contact.address,
      phone: companySettings?.contact?.phone || INITIAL_COMPANY_SETTINGS.contact.phone,
      whatsapp: companySettings?.contact?.whatsapp || INITIAL_COMPANY_SETTINGS.contact.whatsapp,
      email: companySettings?.contact?.email || INITIAL_COMPANY_SETTINGS.contact.email,
      operatingHours: companySettings?.contact?.operatingHours || INITIAL_COMPANY_SETTINGS.contact.operatingHours,
    },
    management: {
      branchManagerName: companySettings?.management?.branchManagerName || currentUser?.fullName || INITIAL_COMPANY_SETTINGS.management.branchManagerName,
      branchManagerNip: companySettings?.management?.branchManagerNip || INITIAL_COMPANY_SETTINGS.management.branchManagerNip,
      branchCity: companySettings?.management?.branchCity || INITIAL_COMPANY_SETTINGS.management.branchCity,
      monthlyTargetRevenue: companySettings?.management?.monthlyTargetRevenue || INITIAL_COMPANY_SETTINGS.management.monthlyTargetRevenue,
    },
  }));
  const [newMissionInput, setNewMissionInput] = useState('');
  const [settingsSavedNotice, setSettingsSavedNotice] = useState(false);

  // 5. State Fitur "Kelola Pengguna & Hak Akses" (Single Source of Truth dari Database)
  const [localUsers, setLocalUsers] = useState(() => (Array.isArray(usersList) ? usersList : []));
  const [isSavingUser, setIsSavingUser] = useState(false);

  useEffect(() => {
    if (Array.isArray(usersList)) {
      setLocalUsers(usersList);
    }
  }, [usersList, activeTab]);

  // Nama Pimpinan Eksekutif selalu diambil secara dinamis berdasarkan ID & role Kepala_Cabang dari database
  const activeBranchManagerUser = useMemo(() => {
    if (currentUser?.role === 'Kepala_Cabang') {
      const fromDb = localUsers.find(
        (u) => String(u.id) === String(currentUser.id) && u.role === 'Kepala_Cabang'
      );
      return fromDb || currentUser;
    }
    return (
      localUsers.find((u) => u.role === 'Kepala_Cabang' && u.status !== 'NONAKTIF') ||
      localUsers.find((u) => u.role === 'Kepala_Cabang') ||
      null
    );
  }, [currentUser, localUsers]);

  const executiveLeaderName =
    activeBranchManagerUser?.fullName ||
    formData.management?.branchManagerName ||
    'Kepala Cabang';

  useEffect(() => {
    if (activeBranchManagerUser?.fullName) {
      setFormData((prev) => {
        if (prev.management?.branchManagerName === activeBranchManagerUser.fullName) {
          return prev;
        }
        return {
          ...prev,
          management: {
            ...prev.management,
            branchManagerName: activeBranchManagerUser.fullName,
          },
        };
      });
    }
  }, [activeBranchManagerUser?.fullName]);

  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState('ALL');
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({
    fullName: '',
    role: 'Pelanggan',
    status: 'AKTIF',
    phoneNumber: '',
    groupName: '',
    city: '',
  });
  const [userActionNotice, setUserActionNotice] = useState(null);

  const roleDisplayInfo = {
    Pelanggan: {
      label: 'Mitra Petani',
      badgeClass: 'bg-agro-50 text-agro-900 border-agro-300',
      icon: Sprout,
      desc: 'Pemesanan pupuk/pestisida & riwayat faktur',
    },
    Petugas_Gudang: {
      label: 'Petugas Logistik & FEFO',
      badgeClass: 'bg-harvest-50 text-harvest-900 border-harvest-300',
      icon: Warehouse,
      desc: 'Audit fisik kedaluwarsa & batch B3',
    },
    Admin_Penjualan: {
      label: 'Admin Niaga & Faktur',
      badgeClass: 'bg-stone-100 text-stone-900 border-stone-300',
      icon: TrendingUp,
      desc: 'Verifikasi bayar, surat jalan & faktur',
    },
    Kepala_Cabang: {
      label: 'Kepala Cabang (Pimpinan)',
      badgeClass: 'bg-agro-950 text-harvest-300 border-agro-800',
      icon: ShieldCheck,
      desc: 'Otoritas eksekutif & tata kelola cabang',
    },
  };

  const filteredUsers = useMemo(() => {
    return localUsers.filter((u) => {
      const s = userSearch.trim().toLowerCase();
      const matchesSearch = !s || 
        u.fullName?.toLowerCase().includes(s) ||
        u.email?.toLowerCase().includes(s) ||
        u.phoneNumber?.toLowerCase().includes(s) ||
        u.groupName?.toLowerCase().includes(s) ||
        u.city?.toLowerCase().includes(s);

      const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;

      const isInactive = u.status === 'NONAKTIF' || u.status === 'INACTIVE';
      const matchesStatus = 
        userStatusFilter === 'ALL' ||
        (userStatusFilter === 'AKTIF' && !isInactive) ||
        (userStatusFilter === 'NONAKTIF' && isInactive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [localUsers, userSearch, userRoleFilter, userStatusFilter]);

  const userStats = useMemo(() => {
    const total = localUsers.length;
    const petani = localUsers.filter((u) => u.role === 'Pelanggan').length;
    const gudang = localUsers.filter((u) => u.role === 'Petugas_Gudang').length;
    const admin = localUsers.filter((u) => u.role === 'Admin_Penjualan').length;
    const pimpinan = localUsers.filter((u) => u.role === 'Kepala_Cabang').length;
    const nonaktif = localUsers.filter((u) => u.status === 'NONAKTIF' || u.status === 'INACTIVE').length;
    const aktif = total - nonaktif;
    return { total, petani, gudang, admin, pimpinan, nonaktif, aktif };
  }, [localUsers]);

  const handleOpenEditUser = (user) => {
    setEditingUser(user);
    const normalizedStatus = (user.status === 'NONAKTIF' || user.status === 'INACTIVE') ? 'NONAKTIF' : 'AKTIF';
    setEditFormData({
      fullName: user.fullName || '',
      role: user.role || 'Pelanggan',
      status: normalizedStatus,
      phoneNumber: user.phoneNumber || '',
      groupName: user.groupName || '',
      city: user.city || '',
    });
  };

  const handleSaveUserEdit = async (e) => {
    e.preventDefault();
    if (!editingUser || isSavingUser) return;

    if (!editFormData.fullName.trim()) {
      alert('Nama lengkap pengguna wajib diisi.');
      return;
    }

    const updates = {
      fullName: editFormData.fullName.trim(),
      role: editFormData.role,
      status: editFormData.status,
      phoneNumber: editFormData.phoneNumber.trim(),
      groupName: editFormData.groupName.trim(),
      city: editFormData.city.trim(),
    };

    setIsSavingUser(true);
    try {
      let savedUser = null;
      if (onUpdateUserAccount) {
        const result = await onUpdateUserAccount(editingUser.id, updates);
        savedUser = result?.user || null;
      }

      setLocalUsers((prev) =>
        prev.map((u) => (String(u.id) === String(editingUser.id) ? { ...u, ...(savedUser || updates) } : u))
      );

      setUserActionNotice({
        type: 'success',
        message: `Akun "${editFormData.fullName}" berhasil disimpan permanen ke database dengan peran ${roleDisplayInfo[editFormData.role]?.label || editFormData.role} dan status ${editFormData.status}.`,
      });
      setEditingUser(null);
      setTimeout(() => setUserActionNotice(null), 4000);
    } catch (err) {
      setUserActionNotice({
        type: 'warning',
        message: `Gagal menyimpan perubahan akun "${editFormData.fullName}": ${err.message}`,
      });
    } finally {
      setIsSavingUser(false);
    }
  };

  const handleToggleUserStatus = async (user) => {
    const isInactive = user.status === 'NONAKTIF' || user.status === 'INACTIVE';
    const nextStatus = isInactive ? 'AKTIF' : 'NONAKTIF';

    if (user.id === currentUser?.id && nextStatus === 'NONAKTIF') {
      if (!window.confirm('PERINGATAN: Anda sedang menonaktifkan akun Kepala Cabang yang sedang aktif. Anda tidak akan dapat login kembali jika keluar. Lanjutkan?')) {
        return;
      }
    }

    const updates = { status: nextStatus };

    try {
      let savedUser = null;
      if (onUpdateUserAccount) {
        const result = await onUpdateUserAccount(user.id, updates);
        savedUser = result?.user || null;
      }

      setLocalUsers((prev) =>
        prev.map((u) => (String(u.id) === String(user.id) ? { ...u, ...(savedUser || updates) } : u))
      );

      setUserActionNotice({
        type: nextStatus === 'AKTIF' ? 'success' : 'warning',
        message: `Status akun "${user.fullName}" berhasil disimpan sebagai ${nextStatus === 'AKTIF' ? 'AKTIF (Dapat Login & Bertransaksi)' : 'NONAKTIF (Akses Ditangguhkan)'}.`,
      });
      setTimeout(() => setUserActionNotice(null), 4000);
    } catch (err) {
      setUserActionNotice({
        type: 'warning',
        message: `Gagal mengubah status akun "${user.fullName}": ${err.message}`,
      });
    }
  };

  // Ambil Data Pelanggan Tersimpan (Tersinkronisasi Real-Time)
  const customerList = useMemo(() => {
    return customers && customers.length > 0 ? customers : getStoredCustomers();
  }, [customers, activeTab]);

  // ==============================================================
  // KALKULASI DINAMIS & INTERAKTIF DASHBOARD
  // ==============================================================
  
  // Helper parse tanggal pesanan (dari ISO createdAt atau format ID DD/MM/YYYY)
  const parseOrderDateObj = (ord) => {
    if (ord?.createdAt) {
      const d = new Date(ord.createdAt);
      if (!isNaN(d.getTime())) return d;
    }
    if (ord?.orderDate) {
      const str = String(ord.orderDate).trim();
      const match = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (match) {
        const [, dd, mm, yyyy] = match;
        return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
      }
      const fallback = new Date(str);
      if (!isNaN(fallback.getTime())) return fallback;
    }
    return null;
  };

  // Filter pesanan berdasarkan rentang periode audit aktual
  const filteredOrdersByTimeframe = useMemo(() => {
    if (timeframe === 'ALL') return orders;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
    const startOfQuarter = new Date(now.getFullYear(), quarterStartMonth, 1);

    return orders.filter((ord) => {
      const d = parseOrderDateObj(ord);
      if (!d) return timeframe === 'ALL';
      if (timeframe === 'TODAY') return d >= startOfToday;
      if (timeframe === 'LAST_7_DAYS') return d >= sevenDaysAgo;
      if (timeframe === 'THIS_MONTH') return d >= startOfMonth;
      if (timeframe === 'THIS_QUARTER') return d >= startOfQuarter;
      return true;
    });
  }, [orders, timeframe]);

  // Kalkulasi Finansial (Pesanan DIBATALKAN tidak dihitung ke omset, rasio distribusi, maupun produk terlaris)
  const paidOrders = useMemo(() => {
    return filteredOrdersByTimeframe.filter(
      (o) =>
        o.status !== 'DIBATALKAN' &&
        (o.paymentStatus === 'PAID' || o.invoice?.status === 'PAID' || o.status === 'SELESAI')
    );
  }, [filteredOrdersByTimeframe]);

  const totalRevenue = useMemo(() => {
    return paidOrders.reduce((sum, o) => sum + Number(o.grandTotal || 0), 0);
  }, [paidOrders]);

  const estimatedGrossProfit = Math.round(totalRevenue * 0.17); // Estimasi margin 17%
  const targetRevenue = Number(formData.management.monthlyTargetRevenue || 350000000);
  const targetPercentage = Math.min(100, Math.round((totalRevenue / targetRevenue) * 100));

  // Hitung volume produk (Pupuk vs Pestisida) langsung dari penjualan terbayar pada periode terpilih
  const { totalPupukKg, totalPestisidaUnits, pupukRevenue, pestisidaRevenue } = useMemo(() => {
    let pupukKg = 0;
    let pestUnits = 0;
    let pupukRev = 0;
    let pestRev = 0;

    paidOrders.forEach((ord) => {
      ord.items?.forEach((item) => {
        const qty = Number(item.qty || item.quantity || 1);
        const price = Number(item.price || 0);
        const sub = qty * price;
        const isPupuk = item.type === 'PUPUK' || 
          item.name?.toLowerCase().includes('pupuk') || 
          item.name?.toLowerCase().includes('npk') || 
          item.name?.toLowerCase().includes('urea');

        if (isPupuk) {
          pupukKg += qty * 50; // rata-rata sak 50kg
          pupukRev += sub;
        } else {
          pestUnits += qty;
          pestRev += sub;
        }
      });
    });

    return {
      totalPupukKg: pupukKg,
      totalPestisidaUnits: pestUnits,
      pupukRevenue: pupukRev,
      pestisidaRevenue: pestRev,
    };
  }, [paidOrders]);

  // Persentase kontribusi pupuk vs pestisida
  const totalCategoryRev = pupukRevenue + pestisidaRevenue || 1;
  const pupukSharePercent = Math.round((pupukRevenue / totalCategoryRev) * 100);
  const pestisidaSharePercent = pupukRevenue + pestisidaRevenue > 0 ? 100 - pupukSharePercent : 0;

  // Produk Terlaris dihitung dinamis dari penjualan terbayar pada rentang periode audit
  const topSellingProducts = useMemo(() => {
    const productStats = new Map();
    let grandProductRev = 0;

    paidOrders.forEach((ord) => {
      ord.items?.forEach((item) => {
        const key = item.name || `Produk-${item.id}`;
        const qty = Number(item.qty || item.quantity || 1);
        const rev = qty * Number(item.price || 0);
        grandProductRev += rev;

        const isPupuk = item.type === 'PUPUK' ||
          item.name?.toLowerCase().includes('pupuk') ||
          item.name?.toLowerCase().includes('npk') ||
          item.name?.toLowerCase().includes('urea');

        const existing = productStats.get(key) || {
          name: item.packagingSize ? `${key} (${item.packagingSize})` : key,
          type: isPupuk ? 'PUPUK' : 'PESTISIDA',
          unit: item.unit || (isPupuk ? 'Sak' : 'Botol'),
          qty: 0,
          revenue: 0,
        };
        existing.qty += qty;
        existing.revenue += rev;
        productStats.set(key, existing);
      });
    });

    return Array.from(productStats.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 4)
      .map((p) => ({
        name: p.name,
        type: p.type,
        sold: `${p.qty} ${p.unit}`,
        revenue: p.revenue,
        percentage: grandProductRev > 0 ? Math.round((p.revenue / grandProductRev) * 100) : 0,
      }));
  }, [paidOrders]);

  // Filter Baris Audit Transaksi
  const filteredAuditOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchSearch = auditSearch.trim() === '' || 
        o.orderNumber?.toLowerCase().includes(auditSearch.toLowerCase()) ||
        o.recipientName?.toLowerCase().includes(auditSearch.toLowerCase()) ||
        o.customerName?.toLowerCase().includes(auditSearch.toLowerCase());

      const matchStatus = auditStatusFilter === 'ALL' || o.status === auditStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, auditSearch, auditStatusFilter]);

  // ==============================================================
  // DATA LAPORAN & FITUR "TARIK LAPORAN"
  // ==============================================================
  
  // Data Laporan Penjualan & Keuangan
  const salesReportData = useMemo(() => {
    return orders.filter((o) => {
      if (!reportSearch.trim()) return true;
      const s = reportSearch.toLowerCase();
      return (
        o.orderNumber?.toLowerCase().includes(s) ||
        o.recipientName?.toLowerCase().includes(s) ||
        o.customerName?.toLowerCase().includes(s)
      );
    });
  }, [orders, reportSearch]);

  // Data Laporan Produk
  const productsReportData = useMemo(() => {
    return products.filter((p) => {
      if (!reportSearch.trim()) return true;
      const s = reportSearch.toLowerCase();
      return (
        p.name?.toLowerCase().includes(s) ||
        p.sku?.toLowerCase().includes(s) ||
        p.type?.toLowerCase().includes(s) ||
        p.category?.toLowerCase().includes(s)
      );
    });
  }, [products, reportSearch]);

  // Data Laporan Pelanggan / Poktan
  const customersReportData = useMemo(() => {
    return customerList.filter((c) => {
      if (!reportSearch.trim()) return true;
      const s = reportSearch.toLowerCase();
      return (
        c.fullName?.toLowerCase().includes(s) ||
        c.groupName?.toLowerCase().includes(s) ||
        c.city?.toLowerCase().includes(s) ||
        c.email?.toLowerCase().includes(s)
      );
    });
  }, [customerList, reportSearch]);

  // Data Laporan Audit Gudang FEFO
  const fefoReportData = useMemo(() => {
    return batches.filter((b) => {
      if (!reportSearch.trim()) return true;
      const s = reportSearch.toLowerCase();
      return (
        b.batchNumber?.toLowerCase().includes(s) ||
        b.productName?.toLowerCase().includes(s) ||
        b.rackLocation?.toLowerCase().includes(s)
      );
    });
  }, [batches, reportSearch]);

  // Handler: Tarik Laporan (Ekspor Excel / CSV) Sesuai Kategori Terpilih
  const handleExportCSV = () => {
    let headers = '';
    let rows = [];
    const dateStamp = new Date().toISOString().slice(0, 10);
    let fileName = `Laporan_${reportType}_Cabang_${dateStamp}.csv`;

    if (reportType === 'SALES') {
      headers = 'No Pesanan,Pelanggan / Poktan,Tanggal,Rincian Produk,Subtotal,Biaya Pengiriman,Grand Total,Metode Bayar,Status Bayar,Status Pesanan\n';
      rows = salesReportData.map((t) => {
        const itemsStr = t.items ? t.items.map((i) => `${i.name} (${i.qty || i.quantity}x)`).join('; ') : '-';
        const cust = t.recipientName || t.customerName || 'Pelanggan';
        return `"${t.orderNumber}","${cust}","${t.orderDate}","${itemsStr}",${t.subtotal || t.grandTotal},${t.shippingCost || 0},${t.grandTotal},"${t.paymentMethod || 'TRANSFER_BANK'}","${t.paymentStatus || 'PAID'}","${t.status}"`;
      });
    } else if (reportType === 'PRODUCTS') {
      headers = 'SKU,Nama Produk,Brand / Pabrik,Tipe,Kategori,Nomor Izin Kementan RI,Satuan,Stok Tersedia,Harga Satuan\n';
      rows = productsReportData.map((p) => {
        return `"${p.sku}","${p.name}","${p.brand}","${p.type}","${p.category}","${p.registrationNumber || '-'}","${p.unit} ${p.packagingSize || ''}",${p.stock},${p.price}`;
      });
    } else if (reportType === 'CUSTOMERS') {
      headers = 'ID Pelanggan,Nama Lengkap,Kelompok Tani (Poktan),No. Telepon/WA,Kota/Kabupaten,Luas Lahan,Komoditas Utama,Akumulasi Transaksi,Status Verifikasi\n';
      rows = customersReportData.map((c) => {
        return `"${c.id}","${c.fullName}","${c.groupName || '-'}","${c.phone}","${c.city}","${c.landArea || '-'}","${c.primaryCommodity || '-'}","Rp ${(c.totalPurchases || 0).toLocaleString('id-ID')}","${c.status}"`;
      });
    } else if (reportType === 'FEFO') {
      headers = 'No Batch,Nama Produk,Lokasi Rak Gudang,Tanggal Masuk,Tanggal Kadaluwarsa,Jumlah Fisik,Status FEFO,Kepatuhan K3/MSDS\n';
      rows = fefoReportData.map((b) => {
        return `"${b.batchNumber}","${b.productName}","${b.rackLocation || 'RAK-A1'}","${b.incomingDate}","${b.expiryDate}",${b.quantity},"${b.status}","Sesuai SOP Gudang B3"`;
      });
    }

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + headers + rows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handler: Cetak Laporan Resmi Terisolasi (Print / PDF) Bebas Blank
  const handlePrintOfficialReport = () => {
    const printableEl = document.getElementById('printable-official-report');
    if (!printableEl) return;

    try {
      let printIframe = document.getElementById('print-report-iframe');
      if (printIframe) printIframe.remove();

      printIframe = document.createElement('iframe');
      printIframe.id = 'print-report-iframe';
      printIframe.style.position = 'fixed';
      printIframe.style.top = '-9999px';
      printIframe.style.left = '-9999px';
      printIframe.style.width = '900px';
      printIframe.style.height = '1200px';
      printIframe.style.border = '0';
      printIframe.style.opacity = '0';
      printIframe.style.pointerEvents = 'none';
      printIframe.style.zIndex = '-9999';
      document.body.appendChild(printIframe);

      const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
        .map((s) => s.outerHTML)
        .join('\n');

      const iframeDoc = printIframe.contentWindow.document;
      iframeDoc.open();
      iframeDoc.write(`
        <!DOCTYPE html>
        <html lang="id">
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>Laporan Resmi Cabang - ${formData.name}</title>
            ${styles}
            <style>
              @page {
                size: A4 landscape;
                margin: 1.2cm;
              }
              *, *::before, *::after {
                box-sizing: border-box;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              html, body {
                background: #ffffff !important;
                color: #0f172a !important;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                margin: 0 !important;
                padding: 0 !important;
              }
              table {
                width: 100%;
                border-collapse: collapse;
              }
              th, td {
                border: 1px solid #cbd5e1;
                padding: 6px 8px;
                font-size: 11px;
              }
              th {
                background-color: #f1f5f9 !important;
                font-weight: bold;
              }
            </style>
          </head>
          <body>
            ${printableEl.innerHTML}
          </body>
        </html>
      `);
      iframeDoc.close();

      setTimeout(() => {
        printIframe.contentWindow.focus();
        printIframe.contentWindow.print();
      }, 500);
    } catch (e) {
      console.error('Gagal mencetak laporan resmi', e);
      window.print();
    }
  };

  // ==============================================================
  // HANDLERS PENGATURAN WEBSITE & PROFIL PERUSAHAAN (CMS)
  // ==============================================================
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNestedChange = (category, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value,
      },
    }));
  };

  const handleMissionChange = (index, value) => {
    setFormData((prev) => {
      const updated = [...prev.missions];
      updated[index] = value;
      return { ...prev, missions: updated };
    });
  };

  const handleAddMission = () => {
    if (!newMissionInput.trim()) return;
    setFormData((prev) => ({
      ...prev,
      missions: [...prev.missions, newMissionInput.trim()],
    }));
    setNewMissionInput('');
  };

  const handleDeleteMission = (index) => {
    setFormData((prev) => ({
      ...prev,
      missions: prev.missions.filter((_, i) => i !== index),
    }));
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    if (onSaveCompanySettings) {
      onSaveCompanySettings(formData);
    }
    setSettingsSavedNotice(true);
    setTimeout(() => setSettingsSavedNotice(false), 4000);
  };

  const handleResetSettings = () => {
    if (window.confirm('Apakah Anda yakin ingin mengembalikan semua data profil & website ke setelan bawaan pabrik?')) {
      setFormData(INITIAL_COMPANY_SETTINGS);
      if (onSaveCompanySettings) {
        onSaveCompanySettings(INITIAL_COMPANY_SETTINGS);
      }
      setSettingsSavedNotice(true);
      setTimeout(() => setSettingsSavedNotice(false), 4000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      
      {/* ============================================================== */}
      {/* 1. HEADER UTAMA KEPALA CABANG & ROLE BADGE */}
      {/* ============================================================== */}
      <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#ded7c8] shadow-card flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-agro-950 text-harvest-300 border border-agro-800 flex items-center gap-1.5 shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-harvest-400" />
              Kepala Cabang (Executive Authority)
            </span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-agro-50 text-agro-900 border border-agro-200">
              Pusat Kendali Operasional & CMS Agribisnis
            </span>
          </div>

          <h1 className="font-serif text-xl sm:text-2xl font-bold text-agro-950 mt-1">
            Panel Eksekutif & Manajemen Terpadu Cabang
          </h1>
          <p className="text-xs text-earth-600 max-w-2xl leading-relaxed">
            Pengawasan identitas korporasi, visi misi profil perusahaan, analisis performa bisnis real-time, audit gudang FEFO, dan penarikan laporan resmi berlegalitas.
          </p>
        </div>

        {/* Info Kepala Cabang Aktif */}
        <div className="bg-[#faf8f5] border border-[#ded7c8] rounded-lg p-3 sm:p-3.5 flex items-center gap-3 shrink-0 shadow-subtle">
          <div className="w-10 h-10 rounded-lg bg-agro-900 text-harvest-300 flex items-center justify-center font-bold text-sm shadow-xs border border-agro-800">
            KC
          </div>
          <div>
            <span className="text-[9px] uppercase font-mono tracking-wider text-earth-500 font-bold block">Pimpinan Eksekutif:</span>
            <p className="text-xs font-bold text-agro-950 font-serif">{executiveLeaderName}</p>
            <p className="text-[10px] font-mono text-earth-600">NIP: {formData.management.branchManagerNip}</p>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. TAB NAVIGATOR FITUR UTAMA KEPALA CABANG */}
      {/* ============================================================== */}
      <div className="flex flex-wrap items-center gap-2 bg-[#f4efe7] p-1.5 rounded-xl border border-[#ded7c8]">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all touch-press ${
            activeTab === 'dashboard'
              ? 'bg-white text-agro-950 shadow-xs font-bold'
              : 'text-earth-700 hover:text-agro-950 hover:bg-white/60'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-agro-700" />
          <span>Dashboard Interaktif & Omset</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all touch-press ${
            activeTab === 'users'
              ? 'bg-white text-agro-950 shadow-xs font-bold'
              : 'text-earth-700 hover:text-agro-950 hover:bg-white/60'
          }`}
        >
          <Users className="w-4 h-4 text-agro-700" />
          <span>Kelola Pengguna & Hak Akses</span>
          <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-agro-100 text-agro-800 font-bold">
            {localUsers.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all touch-press ${
            activeTab === 'reports'
              ? 'bg-white text-agro-950 shadow-xs font-bold'
              : 'text-earth-700 hover:text-agro-950 hover:bg-white/60'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4 text-harvest-700" />
          <span>Tarik Laporan & Ekspor Data</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all touch-press ${
            activeTab === 'settings'
              ? 'bg-white text-agro-950 shadow-xs font-bold'
              : 'text-earth-700 hover:text-agro-950 hover:bg-white/60'
          }`}
        >
          <Settings className="w-4 h-4 text-stone-700" />
          <span>Pengaturan Website & Visi Misi</span>
        </button>
      </div>

      {/* Notice Sukses Update Settings */}
      {settingsSavedNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-xl flex items-center justify-between text-xs font-bold shadow-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Pengaturan website, visi misi, legalitas, dan profil perusahaan berhasil disimpan dan disinkronkan secara global!</span>
          </div>
          <button onClick={() => setSettingsSavedNotice(false)} className="text-emerald-700 hover:text-emerald-950">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Notice Sukses Kelola User */}
      {userActionNotice && (
        <div className={`p-4 rounded-xl border flex items-center justify-between text-xs font-bold shadow-subtle animate-fadeIn ${
          userActionNotice.type === 'success' 
            ? 'bg-agro-50 border-agro-300 text-agro-950' 
            : 'bg-harvest-50 border-harvest-300 text-harvest-950'
        }`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-agro-700 shrink-0" />
            <span>{userActionNotice.message}</span>
          </div>
          <button onClick={() => setUserActionNotice(null)} className="text-earth-600 hover:text-agro-950 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 1: DASHBOARD EKSEKUTIF INTERAKTIF */}
      {/* ============================================================== */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          
          {/* Controls Bar: Timeframe Selector */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-slate-800">Rentang Periode Audit:</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              {[
                { id: 'TODAY', label: 'Hari Ini' },
                { id: 'LAST_7_DAYS', label: '7 Hari Terakhir' },
                { id: 'THIS_MONTH', label: 'Bulan Ini' },
                { id: 'THIS_QUARTER', label: 'Kuartal Ini' },
                { id: 'ALL', label: 'Semua Periode' },
              ].map((tf) => (
                <button
                  key={tf.id}
                  onClick={() => setTimeframe(tf.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    timeframe === tf.id
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          </div>

          {/* KPI Cards Interaktif Dinamis Minimalis */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Card 1: Omset */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Omset Terverifikasi</span>
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-black text-slate-900 break-words">
                  Rp {totalRevenue.toLocaleString('id-ID')}
                </p>
                <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-emerald-600">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>{paidOrders.length} transaksi selesai / lunas</span>
                </div>
              </div>
            </div>

            {/* Card 2: Laba Bersih */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Margin Laba Estimasi</span>
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-black text-blue-900 break-words">
                  Rp {estimatedGrossProfit.toLocaleString('id-ID')}
                </p>
                <p className="text-[11px] text-blue-600 font-semibold mt-1">Margin distribusi: 17.0%</p>
              </div>
            </div>

            {/* Card 3: Volume Pupuk */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Volume Pupuk Tersalur</span>
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-black text-purple-900">
                  {(totalPupukKg / 1000).toFixed(1)} Ton
                </p>
                <p className="text-[11px] text-purple-600 font-semibold mt-1">
                  Est. {Math.round(totalPupukKg / 50)} sak @50 kg
                </p>
              </div>
            </div>

            {/* Card 4: Volume Pestisida */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pestisida Legal Keluar</span>
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-black text-amber-800">
                  {totalPestisidaUnits.toLocaleString('id-ID')} Kemasan
                </p>
                <p className="text-[11px] text-amber-600 font-semibold mt-1">100% Berizin Kementan RI</p>
              </div>
            </div>

          </div>

          {/* Section: Target Pencapaian Omset & Rasio Kategori Produk */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Target Realization Gauge Card */}
            <div className="lg:col-span-6 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-black text-slate-900">Pencapaian Target Omset Bulanan</h3>
                  <p className="text-xs text-slate-400">Target cabang yang ditetapkan oleh manajemen</p>
                </div>
                <span className="text-xs font-mono font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200">
                  {targetPercentage}% Tercapai
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="font-semibold text-slate-600">Realisasi Saat Ini:</span>
                  <span className="font-black text-slate-900">Rp {totalRevenue.toLocaleString('id-ID')}</span>
                </div>

                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-700"
                    style={{ width: `${targetPercentage}%` }}
                  />
                </div>

                <div className="flex justify-between items-baseline text-[11px] text-slate-400 pt-1">
                  <span>Target: Rp {targetRevenue.toLocaleString('id-ID')}</span>
                  <span>Sisa: Rp {Math.max(0, targetRevenue - totalRevenue).toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  Performa penjualan cabang berada di jalur target dengan tingkat penyerapan pupuk bersubsidi dan pestisida ramah lingkungan yang stabil.
                </p>
              </div>
            </div>

            {/* Kategori Share: Pupuk vs Pestisida */}
            <div className="lg:col-span-6 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-black text-slate-900">Rasio Distribusi: Pupuk vs Pestisida</h3>
                  <p className="text-xs text-slate-400">Proporsi kontribusi nilai penjualan antar lini produk</p>
                </div>
                <span className="text-xs font-bold text-slate-500">Nilai Transaksi</span>
              </div>

              <div className="space-y-3">
                {/* Visual Ratio Bar */}
                <div className="w-full h-4 rounded-full bg-slate-100 overflow-hidden flex">
                  <div 
                    className="h-full bg-emerald-600 transition-all duration-500"
                    style={{ width: `${pupukSharePercent}%` }}
                    title={`Pupuk: ${pupukSharePercent}%`}
                  />
                  <div 
                    className="h-full bg-amber-500 transition-all duration-500"
                    style={{ width: `${pestisidaSharePercent}%` }}
                    title={`Pestisida: ${pestisidaSharePercent}%`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                      <span>Pupuk Pertanian ({pupukSharePercent}%)</span>
                    </div>
                    <p className="text-sm font-black text-emerald-950 mt-1">
                      Rp {pupukRevenue.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[10px] text-emerald-700 mt-0.5">{(totalPupukKg / 1000).toFixed(1)} Ton Tersalurkan</p>
                  </div>

                  <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      <span>Pestisida Resmi ({pestisidaSharePercent}%)</span>
                    </div>
                    <p className="text-sm font-black text-amber-950 mt-1">
                      Rp {pestisidaRevenue.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[10px] text-amber-700 mt-0.5">{totalPestisidaUnits} Kemasan B3</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Section: Produk Terlaris & Kontribusi */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900">4 Produk Terlaris di Cabang</h3>
                <p className="text-xs text-slate-400">Analisis komoditas produk pupuk & pestisida yang paling diminati petani</p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl">
                Data Penjualan Terkini
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {topSellingProducts.map((p, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="space-y-0.5">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${
                        p.type === 'PUPUK' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {p.type}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 break-words">{p.name}</h4>
                    </div>
                    <span className="text-xs font-black text-slate-900 shrink-0">
                      Rp {p.revenue.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1">
                    <span>Terjual: <strong>{p.sold}</strong></span>
                    <span>Porsi: <strong>{p.percentage}%</strong></span>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${p.type === 'PUPUK' ? 'bg-emerald-600' : 'bg-amber-500'}`}
                      style={{ width: `${p.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Tabel Audit Seluruh Transaksi Dinamis */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-4">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Audit Seluruh Transaksi Cabang ({filteredAuditOrders.length} dari {orders.length} Pesanan)
                </h3>
                <p className="text-xs text-slate-400">
                  Pelacakan real-time pesanan pelanggan, pengantaran mobil kantor, serta status verifikasi pembayaran.
                </p>
              </div>

              {/* Filter & Live Search */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder="Cari order, pelanggan..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <select
                  value={auditStatusFilter}
                  onChange={(e) => setAuditStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:outline-none"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="DIBAYAR">Dibayar</option>
                  <option value="DIPROSES_GUDANG">Diproses Gudang</option>
                  <option value="DIKIRIM">Dikirim Mobil Kantor</option>
                  <option value="SELESAI">Selesai</option>
                  <option value="DIBATALKAN">Dibatalkan</option>
                </select>
              </div>
            </div>

            {/* Tabel Audit Responsif */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[760px]">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">No. Order</th>
                    <th className="py-3 px-4">Pelanggan / Poktan</th>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">Rincian Barang</th>
                    <th className="py-3 px-4">Pengantaran</th>
                    <th className="py-3 px-4">Total Bayar</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredAuditOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        Tidak ada transaksi yang sesuai kriteria filter.
                      </td>
                    </tr>
                  ) : (
                    filteredAuditOrders.map((tx) => (
                      <tr key={tx.id || tx.orderNumber} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{tx.orderNumber}</td>
                        <td className="py-3 px-4 font-semibold text-slate-800 break-words">{tx.recipientName || tx.customerName}</td>
                        <td className="py-3 px-4 text-slate-500">{tx.orderDate}</td>
                        <td className="py-3 px-4 text-slate-600 break-words max-w-xs">
                          {tx.items?.map((i) => `${i.name} (${i.qty || i.quantity}x)`).join(', ') || '-'}
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <Truck className="w-3 h-3 text-emerald-600" />
                            <span>Mobil Kantor</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 font-black text-slate-900 whitespace-nowrap">
                          Rp {tx.grandTotal?.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
                            tx.status === 'SELESAI'
                              ? 'bg-emerald-100 text-emerald-800'
                              : tx.status === 'DIKIRIM'
                              ? 'bg-indigo-100 text-indigo-800'
                              : tx.status === 'DIPROSES_GUDANG'
                              ? 'bg-purple-100 text-purple-800'
                              : tx.status === 'DIBATALKAN'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {tx.status?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => setSelectedAuditOrder(tx)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 transition-all"
                            title="Lihat Detail Audit"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* TAB: KELOLA PENGGUNA & HAK AKSES (Requirement 1) */}
      {/* ============================================================== */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          
          {/* Header Card Kelola Pengguna */}
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-[#ded7c8] shadow-card flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-agro-700" />
                <h2 className="text-base sm:text-lg font-bold text-agro-950 font-serif">
                  Manajemen Pengguna, Hak Akses & Status Login
                </h2>
              </div>
              <p className="text-xs text-earth-700 max-w-2xl leading-relaxed">
                Kendali penuh pimpinan cabang atas kredensial seluruh pengguna: ubah nama lengkap, tetapkan hak akses/peran operasional (Mitra Petani, Petugas Gudang, Admin Niaga, Kepala Cabang), serta atur status aktif/nonaktif akun.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-agro-50 border border-agro-200 text-agro-900 text-xs font-mono font-bold">
                <ShieldCheck className="w-4 h-4 text-agro-700" />
                <span>Otoritas Eksekutif Cabang</span>
              </span>
            </div>
          </div>

          {/* Telemetry Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-3.5 rounded-xl bg-white border border-[#ded7c8] shadow-card space-y-1">
              <span className="text-[10px] font-mono font-bold text-earth-500 uppercase tracking-wider block">
                Total Akun
              </span>
              <p className="font-mono text-xl font-bold text-agro-950">{userStats.total}</p>
              <p className="text-[10px] text-earth-600">Terdaftar di sistem</p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#ded7c8] shadow-card space-y-1">
              <span className="text-[10px] font-mono font-bold text-agro-700 uppercase tracking-wider block">
                Mitra Petani
              </span>
              <p className="font-mono text-xl font-bold text-agro-800">{userStats.petani}</p>
              <p className="text-[10px] text-earth-600">Pelanggan aktif</p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#ded7c8] shadow-card space-y-1">
              <span className="text-[10px] font-mono font-bold text-harvest-700 uppercase tracking-wider block">
                Petugas Gudang
              </span>
              <p className="font-mono text-xl font-bold text-harvest-800">{userStats.gudang}</p>
              <p className="text-[10px] text-earth-600">Logistik & FEFO</p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#ded7c8] shadow-card space-y-1">
              <span className="text-[10px] font-mono font-bold text-stone-700 uppercase tracking-wider block">
                Admin Niaga
              </span>
              <p className="font-mono text-xl font-bold text-stone-800">{userStats.admin}</p>
              <p className="text-[10px] text-earth-600">Faktur & Penjualan</p>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#ded7c8] shadow-card space-y-1">
              <span className="text-[10px] font-mono font-bold text-agro-900 uppercase tracking-wider block">
                Kepala Cabang
              </span>
              <p className="font-mono text-xl font-bold text-agro-950">{userStats.pimpinan}</p>
              <p className="text-[10px] text-earth-600">Pimpinan kantor</p>
            </div>

            <div className={`p-3.5 rounded-xl border shadow-card space-y-1 ${
              userStats.nonaktif > 0 
                ? 'bg-pesticide-50/70 border-pesticide-200 text-pesticide-900' 
                : 'bg-white border-[#ded7c8]'
            }`}>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-wider block ${
                userStats.nonaktif > 0 ? 'text-pesticide-700' : 'text-earth-500'
              }`}>
                Akun Nonaktif
              </span>
              <p className={`font-mono text-xl font-bold ${
                userStats.nonaktif > 0 ? 'text-pesticide-700' : 'text-earth-600'
              }`}>
                {userStats.nonaktif}
              </p>
              <p className="text-[10px] text-earth-600">Akses ditangguhkan</p>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="bg-white p-4 rounded-xl border border-[#ded7c8] shadow-card space-y-3">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              
              {/* Search Box */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-earth-500" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Cari nama pengguna, email, nomor HP, atau Poktan..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#ded7c8] text-xs bg-[#faf8f5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-agro-600 focus:border-transparent transition-all placeholder:text-earth-500 text-agro-950"
                />
                {userSearch && (
                  <button
                    onClick={() => setUserSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-earth-400 hover:text-earth-700 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Status & Role Quick Filter */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Role Filter */}
                <div className="flex items-center gap-1.5 text-xs text-earth-700">
                  <Filter className="w-3.5 h-3.5 text-earth-500" />
                  <span className="font-semibold text-[11px]">Peran:</span>
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#ded7c8] text-xs bg-[#faf8f5] focus:bg-white text-agro-950 font-medium"
                  >
                    <option value="ALL">Semua Peran ({localUsers.length})</option>
                    <option value="Pelanggan">Mitra Petani ({userStats.petani})</option>
                    <option value="Petugas_Gudang">Petugas Gudang ({userStats.gudang})</option>
                    <option value="Admin_Penjualan">Admin Niaga ({userStats.admin})</option>
                    <option value="Kepala_Cabang">Kepala Cabang ({userStats.pimpinan})</option>
                  </select>
                </div>

                {/* Status Filter */}
                <div className="flex items-center gap-1 text-xs">
                  <span className="font-semibold text-[11px] text-earth-700">Status:</span>
                  <div className="inline-flex rounded-lg border border-[#ded7c8] bg-[#faf8f5] p-0.5">
                    <button
                      type="button"
                      onClick={() => setUserStatusFilter('ALL')}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                        userStatusFilter === 'ALL'
                          ? 'bg-agro-900 text-white shadow-xs'
                          : 'text-earth-700 hover:text-agro-950'
                      }`}
                    >
                      Semua
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserStatusFilter('AKTIF')}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                        userStatusFilter === 'AKTIF'
                          ? 'bg-agro-700 text-white shadow-xs'
                          : 'text-earth-700 hover:text-agro-950'
                      }`}
                    >
                      Aktif ({userStats.aktif})
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserStatusFilter('NONAKTIF')}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                        userStatusFilter === 'NONAKTIF'
                          ? 'bg-pesticide-700 text-white shadow-xs'
                          : 'text-earth-700 hover:text-agro-950'
                      }`}
                    >
                      Nonaktif ({userStats.nonaktif})
                    </button>
                  </div>
                </div>

              </div>

            </div>

            <div className="text-right text-[11px] text-earth-500 border-t border-[#f0ede6] pt-2">
              Menampilkan <strong>{filteredUsers.length}</strong> dari <strong>{localUsers.length}</strong> akun terdaftar
            </div>
          </div>

          {/* Table of Users */}
          <div className="bg-white rounded-xl border border-[#ded7c8] shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#faf8f5] border-b border-[#ded7c8] text-earth-700 font-mono text-[10px] uppercase tracking-wider font-bold">
                    <th className="py-3 px-4">Pengguna & Identitas</th>
                    <th className="py-3 px-4">Peran Operasional (Role)</th>
                    <th className="py-3 px-4">Status Keaktifan</th>
                    <th className="py-3 px-4">Poktan & Kontak</th>
                    <th className="py-3 px-4 text-right">Tindakan Kepala Cabang</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ede6]">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-10 text-center text-earth-500">
                        <Users className="w-8 h-8 mx-auto opacity-30 mb-2" />
                        <p className="font-semibold">Tidak ada pengguna yang sesuai dengan filter pencarian.</p>
                        <p className="text-[11px] text-earth-400 mt-1">Coba sesuaikan kata kunci atau bersihkan filter peran/status.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => {
                      const isInactive = user.status === 'NONAKTIF' || user.status === 'INACTIVE';
                      const roleConfig = roleDisplayInfo[user.role] || roleDisplayInfo.Pelanggan;
                      const RoleIcon = roleConfig.icon;
                      const isCurrent = user.id === currentUser?.id;

                      return (
                        <tr 
                          key={user.id}
                          className={`hover:bg-[#faf8f5]/80 transition-colors ${
                            isInactive ? 'bg-red-50/20' : ''
                          }`}
                        >
                          {/* 1. Pengguna & Identitas */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 border ${
                                user.role === 'Kepala_Cabang'
                                  ? 'bg-agro-950 text-harvest-300 border-agro-800'
                                  : user.role === 'Petugas_Gudang'
                                  ? 'bg-harvest-100 text-harvest-900 border-harvest-300'
                                  : user.role === 'Admin_Penjualan'
                                  ? 'bg-stone-200 text-stone-900 border-stone-300'
                                  : 'bg-agro-100 text-agro-900 border-agro-300'
                              }`}>
                                {user.fullName
                                  ? user.fullName
                                      .split(' ')
                                      .filter(Boolean)
                                      .slice(0, 2)
                                      .map((n) => n[0])
                                      .join('')
                                      .toUpperCase()
                                  : 'US'}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="font-bold text-agro-950 font-serif leading-tight text-xs sm:text-sm truncate">
                                    {user.fullName}
                                  </p>
                                  {isCurrent && (
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-agro-100 text-agro-800 border border-agro-300 shrink-0">
                                      Anda
                                    </span>
                                  )}
                                </div>
                                <p className="font-mono text-[11px] text-earth-600 truncate mt-0.5">
                                  {user.email}
                                </p>
                                <span className="text-[10px] text-earth-400 font-mono">
                                  ID: USR-{user.id} • Daftar: {user.createdAt || '01/01/2025'}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* 2. Peran Operasional (Role) */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-1">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border ${roleConfig.badgeClass}`}>
                                <RoleIcon className="w-3 h-3 shrink-0" />
                                <span>{roleConfig.label}</span>
                              </span>
                              <p className="text-[10px] text-earth-500 leading-tight max-w-[200px]">
                                {roleConfig.desc}
                              </p>
                            </div>
                          </td>

                          {/* 3. Status Keaktifan */}
                          <td className="py-3.5 px-4">
                            {isInactive ? (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-pesticide-50 text-pesticide-800 border border-pesticide-300">
                                  <span className="w-1.5 h-1.5 rounded-full bg-pesticide-600"></span>
                                  <span>NONAKTIF</span>
                                </span>
                                <p className="text-[10px] text-pesticide-700 leading-tight">
                                  Akses login diblokir
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-agro-50 text-agro-800 border border-agro-300">
                                  <span className="w-1.5 h-1.5 rounded-full bg-agro-600 animate-pulse"></span>
                                  <span>AKTIF</span>
                                </span>
                                <p className="text-[10px] text-agro-700 leading-tight">
                                  Dapat login & beroperasi
                                </p>
                              </div>
                            )}
                          </td>

                          {/* 4. Poktan & Kontak */}
                          <td className="py-3.5 px-4">
                            <div className="space-y-0.5 text-[11px]">
                              <p className="font-semibold text-agro-950 truncate max-w-[180px]">
                                {user.groupName || 'Mitra Independen'}
                              </p>
                              <p className="font-mono text-earth-600">
                                {user.phoneNumber || '-'}
                              </p>
                              <p className="text-[10px] text-earth-500 truncate max-w-[180px]">
                                {user.city || '-'}
                              </p>
                            </div>
                          </td>

                          {/* 5. Tindakan Kepala Cabang */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Edit Modal Button */}
                              <button
                                type="button"
                                onClick={() => handleOpenEditUser(user)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#ded7c8] hover:border-agro-400 bg-white hover:bg-agro-50 text-agro-900 text-xs font-bold transition-all flex items-center gap-1 touch-press shadow-xs"
                                title="Edit Role, Nama, & Status Pengguna"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-agro-700" />
                                <span>Edit Akun</span>
                              </button>

                              {/* Quick Toggle Status */}
                              <button
                                type="button"
                                onClick={() => handleToggleUserStatus(user)}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 touch-press shadow-xs border ${
                                  isInactive
                                    ? 'bg-agro-700 hover:bg-agro-800 text-white border-agro-700'
                                    : 'bg-white hover:bg-pesticide-50 text-pesticide-700 border-pesticide-300'
                                }`}
                                title={isInactive ? 'Aktifkan Akun' : 'Nonaktifkan Akun'}
                              >
                                {isInactive ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Aktifkan</span>
                                  </>
                                ) : (
                                  <>
                                    <Power className="w-3.5 h-3.5 text-pesticide-600" />
                                    <span>Nonaktifkan</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: FITUR TARIK LAPORAN TERPADU */}
      {/* ============================================================== */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          
          {/* Header Card Tarik Laporan */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  Modul Penarikan Laporan Resmi Cabang
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pilih kategori data, sesuaikan rentang waktu, lalu unduh dalam format spreadsheet (CSV/Excel) atau cetak resmi bertanda tangan.
                </p>
              </div>

              {/* Action Buttons: Tarik Laporan */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all shadow-sm active:scale-95"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <span>Ekspor Excel / CSV</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintOfficialReport}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold shadow-md transition-all active:scale-95"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Dokumen Resmi (PDF)</span>
                </button>
              </div>
            </div>

            {/* Pill Selector Kategori Laporan */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
              {[
                { id: 'SALES', label: '1. Rekapitulasi Penjualan & Keuangan', icon: DollarSign, color: 'text-emerald-700' },
                { id: 'PRODUCTS', label: '2. Pergerakan & Volume Produk', icon: Package, color: 'text-purple-700' },
                { id: 'CUSTOMERS', label: '3. Data Pelanggan & Poktan', icon: Users, color: 'text-blue-700' },
                { id: 'FEFO', label: '4. Audit FEFO & Kepatuhan Gudang', icon: ShieldCheck, color: 'text-amber-700' },
              ].map((cat) => {
                const IconComponent = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setReportType(cat.id);
                      setReportSearch('');
                    }}
                    className={`p-3 rounded-2xl text-left border transition-all flex flex-col justify-between gap-2 ${
                      reportType === cat.id
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/80'
                    }`}
                  >
                    <IconComponent className={`w-4 h-4 ${reportType === cat.id ? 'text-emerald-400' : cat.color}`} />
                    <span className="text-xs font-bold leading-tight">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Filter Sub-Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-2">
              <div className="relative w-full sm:w-80">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  placeholder={`Cari dalam laporan ${reportType.toLowerCase()}...`}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <span className="text-xs font-semibold text-slate-500">
                Jumlah Baris: <strong>
                  {reportType === 'SALES' && salesReportData.length}
                  {reportType === 'PRODUCTS' && productsReportData.length}
                  {reportType === 'CUSTOMERS' && customersReportData.length}
                  {reportType === 'FEFO' && fefoReportData.length}
                </strong> Baris Data
              </span>
            </div>

          </div>

          {/* Tabel Preview Laporan Terpilih */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-4">
            
            {/* 1. LAPORAN PENJUALAN */}
            {reportType === 'SALES' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[800px]">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="py-3 px-3">No. Order</th>
                      <th className="py-3 px-3">Tanggal</th>
                      <th className="py-3 px-3">Pelanggan / Poktan</th>
                      <th className="py-3 px-3">Rincian Barang</th>
                      <th className="py-3 px-3">Subtotal</th>
                      <th className="py-3 px-3">Ongkir Mobil</th>
                      <th className="py-3 px-3">Grand Total</th>
                      <th className="py-3 px-3">Metode Bayar</th>
                      <th className="py-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {salesReportData.map((row) => (
                      <tr key={row.id || row.orderNumber} className="hover:bg-slate-50/80">
                        <td className="py-3 px-3 font-mono font-bold text-slate-900">{row.orderNumber}</td>
                        <td className="py-3 px-3 text-slate-500">{row.orderDate}</td>
                        <td className="py-3 px-3 font-semibold text-slate-800">{row.recipientName || row.customerName}</td>
                        <td className="py-3 px-3 text-slate-600 max-w-xs break-words">
                          {row.items?.map((i) => `${i.name} (${i.qty || i.quantity}x)`).join('; ') || '-'}
                        </td>
                        <td className="py-3 px-3">Rp {(row.subtotal || row.grandTotal)?.toLocaleString('id-ID')}</td>
                        <td className="py-3 px-3 text-emerald-700 font-semibold">Rp {(row.shippingCost || 0)?.toLocaleString('id-ID')}</td>
                        <td className="py-3 px-3 font-black text-slate-900">Rp {row.grandTotal?.toLocaleString('id-ID')}</td>
                        <td className="py-3 px-3 font-medium text-slate-600">{row.paymentMethod || 'TRANSFER_BANK'}</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 2. LAPORAN PRODUK */}
            {reportType === 'PRODUCTS' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[800px]">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="py-3 px-3">SKU</th>
                      <th className="py-3 px-3">Nama Produk</th>
                      <th className="py-3 px-3">Pabrik / Brand</th>
                      <th className="py-3 px-3">Tipe</th>
                      <th className="py-3 px-3">Kategori</th>
                      <th className="py-3 px-3">Izin Kementan</th>
                      <th className="py-3 px-3">Stok Gudang</th>
                      <th className="py-3 px-3">Harga Satuan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {productsReportData.map((prod) => (
                      <tr key={prod.id || prod.sku} className="hover:bg-slate-50/80">
                        <td className="py-3 px-3 font-mono font-bold text-slate-900">{prod.sku}</td>
                        <td className="py-3 px-3 font-semibold text-slate-800">{prod.name}</td>
                        <td className="py-3 px-3 text-slate-600">{prod.brand}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            prod.type === 'PUPUK' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {prod.type}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-600">{prod.category}</td>
                        <td className="py-3 px-3 font-mono text-[11px] text-slate-600">{prod.registrationNumber || '-'}</td>
                        <td className="py-3 px-3 font-black text-slate-900">{prod.stock} {prod.unit}</td>
                        <td className="py-3 px-3 font-bold text-slate-900">Rp {prod.price?.toLocaleString('id-ID')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 3. LAPORAN PELANGGAN / POKTAN */}
            {reportType === 'CUSTOMERS' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[800px]">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="py-3 px-3">ID</th>
                      <th className="py-3 px-3">Nama Anggota</th>
                      <th className="py-3 px-3">Kelompok Tani (Poktan)</th>
                      <th className="py-3 px-3">Kontak / WhatsApp</th>
                      <th className="py-3 px-3">Kota / Kabupaten</th>
                      <th className="py-3 px-3">Luas Lahan</th>
                      <th className="py-3 px-3">Komoditas Utama</th>
                      <th className="py-3 px-3">Total Belanja</th>
                      <th className="py-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {customersReportData.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-3 font-mono font-bold text-slate-900">{c.id}</td>
                        <td className="py-3 px-3 font-semibold text-slate-800">{c.fullName}</td>
                        <td className="py-3 px-3 font-bold text-emerald-700">{c.groupName || '-'}</td>
                        <td className="py-3 px-3 text-slate-600">{c.phone}</td>
                        <td className="py-3 px-3 text-slate-600">{c.city}</td>
                        <td className="py-3 px-3 font-medium text-slate-700">{c.landArea || '4.0 Ha'}</td>
                        <td className="py-3 px-3 text-slate-600">{c.primaryCommodity || 'Padi Sawah'}</td>
                        <td className="py-3 px-3 font-black text-slate-900">
                          Rp {(c.totalPurchases || 25000000).toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 4. LAPORAN AUDIT FEFO GUDANG */}
            {reportType === 'FEFO' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[800px]">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="py-3 px-3">No. Batch</th>
                      <th className="py-3 px-3">Nama Produk</th>
                      <th className="py-3 px-3">Lokasi Rak Gudang</th>
                      <th className="py-3 px-3">Tgl Masuk</th>
                      <th className="py-3 px-3">Tgl Kadaluwarsa</th>
                      <th className="py-3 px-3">Jumlah Fisik</th>
                      <th className="py-3 px-3">Prioritas FEFO</th>
                      <th className="py-3 px-3">Kepatuhan K3</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {fefoReportData.map((b) => (
                      <tr key={b.id || b.batchNumber} className="hover:bg-slate-50/80">
                        <td className="py-3 px-3 font-mono font-bold text-slate-900">{b.batchNumber}</td>
                        <td className="py-3 px-3 font-semibold text-slate-800">{b.productName}</td>
                        <td className="py-3 px-3 font-mono text-slate-600">{b.rackLocation || 'RAK-A1'}</td>
                        <td className="py-3 px-3 text-slate-500">{b.incomingDate}</td>
                        <td className="py-3 px-3 font-bold text-rose-700">{b.expiryDate}</td>
                        <td className="py-3 px-3 font-black text-slate-900">{b.quantity} Unit</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">
                            {b.status || 'PRIORITAS KELUAR (FEFO)'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-emerald-700 font-semibold">Terdaftar MSDS</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>

          {/* TEMPLATE DOKUMEN CETAK RESMI (TERSEMBUNYI UNTUK IFRAME PRINT) */}
          <div id="printable-official-report" className="hidden">
            <div style={{ padding: '24px', fontFamily: 'Arial, sans-serif', color: '#0f172a' }}>
              
              {/* Kop Surat Resmi */}
              <div style={{ borderBottom: '3px double #0f172a', paddingBottom: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h1 style={{ margin: 0, fontSize: '20px', fontWeight: '900', letterSpacing: '0.5px' }}>
                    {formData.name}
                  </h1>
                  <p style={{ margin: '3px 0 0 0', fontSize: '11px', fontWeight: 'bold', color: '#047857' }}>
                    {formData.tagline}
                  </p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '10px', color: '#475569' }}>
                    {formData.contact.address} • Telp: {formData.contact.phone} • WA: {formData.contact.whatsapp}
                  </p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '9px', color: '#64748b' }}>
                    NIB: {formData.legal.nib} | NPWP: {formData.legal.npwp} | Izin Kementan: {formData.legal.kementanLicense}
                  </p>
                </div>
                <div style={{ textAlign: 'right', borderLeft: '2px solid #e2e8f0', paddingLeft: '14px' }}>
                  <span style={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase', color: '#64748b', display: 'block' }}>
                    Dokumen Resmi Cabang
                  </span>
                  <strong style={{ fontSize: '12px' }}>KANTOR CABANG {formData.management.branchCity?.toUpperCase()}</strong>
                </div>
              </div>

              {/* Judul Laporan & Metadata */}
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <h2 style={{ margin: 0, fontSize: '15px', textTransform: 'uppercase', fontWeight: '800' }}>
                  {reportType === 'SALES' && 'LAPORAN REKAPITULASI PENJUALAN & AUDIT TRANSAKSI CABANG'}
                  {reportType === 'PRODUCTS' && 'LAPORAN PERGERAKAN INVENTARIS & MASTER PRODUK SAPRODI'}
                  {reportType === 'CUSTOMERS' && 'LAPORAN DATA KEMITRAAN PELANGGAN & KELOMPOK TANI (POKTAN)'}
                  {reportType === 'FEFO' && 'LAPORAN AUDIT SISTEM FEFO GUDANG & KEPATUHAN AGROKIMIA B3'}
                </h2>
                <p style={{ margin: '4px 0 0 0', fontSize: '10px', color: '#475569' }}>
                  Tanggal Cetak: {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} • Nomor Dokumen: DOC/REP-{reportType}/{new Date().getFullYear()}/{Math.floor(1000 + Math.random() * 9000)}
                </p>
              </div>

              {/* Tabel Cetak Data */}
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9' }}>
                    {reportType === 'SALES' && (
                      <>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>No. Order</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Tanggal</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Pelanggan / Poktan</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Rincian Barang</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Grand Total</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Status Pesanan</th>
                      </>
                    )}
                    {reportType === 'PRODUCTS' && (
                      <>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>SKU</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Nama Produk</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Brand</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Tipe</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>No Izin Kementan</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Stok Gudang</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Harga Satuan</th>
                      </>
                    )}
                    {reportType === 'CUSTOMERS' && (
                      <>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>ID</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Nama Lengkap</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Kelompok Tani</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Telepon</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Kota/Kab</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Luas Lahan</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Akumulasi Belanja</th>
                      </>
                    )}
                    {reportType === 'FEFO' && (
                      <>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>No Batch</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Nama Produk</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Lokasi Rak</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Tgl Masuk</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Kadaluwarsa</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Jumlah</th>
                        <th style={{ border: '1px solid #cbd5e1', padding: '6px', fontSize: '10px' }}>Status FEFO</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {reportType === 'SALES' && salesReportData.map((r, i) => (
                    <tr key={i}>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px', fontFamily: 'monospace' }}>{r.orderNumber}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{r.orderDate}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{r.recipientName || r.customerName}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{r.items?.map((item) => `${item.name} (${item.qty || item.quantity}x)`).join(', ')}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px', fontWeight: 'bold' }}>Rp {r.grandTotal?.toLocaleString('id-ID')}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{r.status}</td>
                    </tr>
                  ))}
                  {reportType === 'PRODUCTS' && productsReportData.map((p, i) => (
                    <tr key={i}>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px', fontFamily: 'monospace' }}>{p.sku}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px', fontWeight: 'bold' }}>{p.name}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{p.brand}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{p.type}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{p.registrationNumber || '-'}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px', fontWeight: 'bold' }}>{p.stock} {p.unit}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>Rp {p.price?.toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                  {reportType === 'CUSTOMERS' && customersReportData.map((c, i) => (
                    <tr key={i}>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{c.id}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px', fontWeight: 'bold' }}>{c.fullName}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{c.groupName || '-'}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{c.phone}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{c.city}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{c.landArea || '4.0 Ha'}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px', fontWeight: 'bold' }}>Rp {(c.totalPurchases || 25000000).toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                  {reportType === 'FEFO' && fefoReportData.map((b, i) => (
                    <tr key={i}>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px', fontFamily: 'monospace' }}>{b.batchNumber}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px', fontWeight: 'bold' }}>{b.productName}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{b.rackLocation || 'RAK-A1'}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{b.incomingDate}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px', color: '#b91c1c' }}>{b.expiryDate}</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{b.quantity} Unit</td>
                      <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontSize: '9px' }}>{b.status || 'PRIORITAS KELUAR'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Lembar Tanda Tangan & Pengesahan */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '30px' }}>
                <div style={{ width: '45%', fontSize: '10px', color: '#475569', lineHeight: '1.5' }}>
                  <strong>Catatan Legalitas & Verifikasi:</strong><br />
                  Dokumen laporan ini dihasilkan langsung dari sistem operasional terpadu dan database operasional {formData.name || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia'}. Seluruh angka transaksi, pergerakan batch, dan data kelompok tani adalah sah untuk keperluan audit manajerial dan kepatuhan instansi pembina pertanian.
                </div>

                <div style={{ width: '40%', textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: '11px', color: '#334155' }}>
                    {formData.management.branchCity}, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '11px', fontWeight: 'bold' }}>
                    Kepala Cabang Distribusi,
                  </p>

                  <div style={{ height: '55px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ border: '2px dashed #059669', padding: '4px 12px', borderRadius: '8px', color: '#059669', fontSize: '10px', fontWeight: 'bold', transform: 'rotate(-3deg)' }}>
                      TERVERIFIKASI & TERCETAK OTOMATIS
                    </div>
                  </div>

                  <p style={{ margin: '6px 0 0 0', fontSize: '12px', fontWeight: 'bold', textDecoration: 'underline' }}>
                    {executiveLeaderName}
                  </p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '10px', color: '#64748b' }}>
                    NIP: {formData.management.branchManagerNip}
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: PENGATURAN WEBSITE & PROFIL PERUSAHAAN (CMS CABANG) */}
      {/* ============================================================== */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-purple-600" />
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  Pengaturan Lengkap Website & Profil Perusahaan
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Kustomisasi nama perusahaan, visi misi, legalitas resmi, kontak, dan target operasional cabang. Perubahan akan langsung disinkronkan ke seluruh sistem.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResetSettings}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold transition-all active:scale-95"
              >
                <RotateCcw className="w-4 h-4 text-slate-400" />
                <span>Reset Bawaan</span>
              </button>

              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-600/20 transition-all active:scale-95"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Pengaturan</span>
              </button>
            </div>
          </div>

          {/* Section 1: Identitas & Branding Perusahaan */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Building2 className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-black text-slate-900">1. Identitas & Branding Perusahaan</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Nama Resmi Perusahaan (PT / Badan Usaha)</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Nama Singkat / Brand Navigasi</label>
                <input
                  type="text"
                  name="shortName"
                  value={formData.shortName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-slate-700">Tagline / Slogan Resmi Kementan</label>
                <input
                  type="text"
                  name="tagline"
                  value={formData.tagline}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-slate-700">Headline Banner Beranda (Hero Title)</label>
                <input
                  type="text"
                  name="headline"
                  value={formData.headline}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-slate-700">Subheadline Banner Beranda</label>
                <textarea
                  rows={2}
                  name="subheadline"
                  value={formData.subheadline}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-slate-700">Deskripsi Lengkap Tentang Perusahaan (About Us)</label>
                <textarea
                  rows={3}
                  name="aboutDescription"
                  value={formData.aboutDescription}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Visi & Misi Perusahaan */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Target className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-black text-slate-900">2. Visi & Misi Perusahaan</h3>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Pernyataan Visi Jangka Panjang Perusahaan</label>
                <textarea
                  rows={2}
                  name="vision"
                  value={formData.vision}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium leading-relaxed"
                />
              </div>

              {/* Dynamic Mission List */}
              <div className="space-y-2 pt-2">
                <label className="font-bold text-slate-700 block">Daftar Misi Strategis (Pilar Operasional):</label>
                
                <div className="space-y-2">
                  {formData.missions.map((misi, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 font-black text-xs flex items-center justify-center shrink-0 border border-emerald-200 mt-1">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <textarea
                        rows={2}
                        value={misi}
                        onChange={(e) => handleMissionChange(idx, e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteMission(idx)}
                        className="p-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all shrink-0 mt-1"
                        title="Hapus Misi"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Mission Input */}
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="text"
                    value={newMissionInput}
                    onChange={(e) => setNewMissionInput(e.target.value)}
                    placeholder="Tuliskan misi strategis baru..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddMission}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Misi</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Section 3: Legalitas & Kredensial Korporasi */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Scale className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-black text-slate-900">3. Legalitas & Kredensial Korporasi</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Nomor Induk Berusaha (NIB & KBLI)</label>
                <input
                  type="text"
                  value={formData.legal.nib}
                  onChange={(e) => handleNestedChange('legal', 'nib', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Nomor Pokok Wajib Pajak (NPWP & PKP)</label>
                <input
                  type="text"
                  value={formData.legal.npwp}
                  onChange={(e) => handleNestedChange('legal', 'npwp', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Nomor Izin Edar & Distribusi Kementan RI</label>
                <input
                  type="text"
                  value={formData.legal.kementanLicense}
                  onChange={(e) => handleNestedChange('legal', 'kementanLicense', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Standar K3 Pergudangan Bahan Kimia B3</label>
                <input
                  type="text"
                  value={formData.legal.warehouseSafety}
                  onChange={(e) => handleNestedChange('legal', 'warehouseSafety', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Kontak & Operasional Gudang Cabang */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-black text-slate-900">4. Alamat Gudang & Kontak Layanan</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-slate-700">Alamat Lengkap Kantor & Gudang Utama</label>
                <textarea
                  rows={2}
                  value={formData.contact.address}
                  onChange={(e) => handleNestedChange('contact', 'address', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">No. Telepon Kantor</label>
                <input
                  type="text"
                  value={formData.contact.phone}
                  onChange={(e) => handleNestedChange('contact', 'phone', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">WhatsApp Helpdesk & Petani</label>
                <input
                  type="text"
                  value={formData.contact.whatsapp}
                  onChange={(e) => handleNestedChange('contact', 'whatsapp', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Email Resmi Cabang</label>
                <input
                  type="email"
                  value={formData.contact.email}
                  onChange={(e) => handleNestedChange('contact', 'email', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Jam Operasional Pengiriman</label>
                <input
                  type="text"
                  value={formData.contact.operatingHours}
                  onChange={(e) => handleNestedChange('contact', 'operatingHours', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Section 5: Pejabat Penandatangan & Target Cabang */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Award className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-black text-slate-900">5. Pejabat Pengesah Laporan & Target Omset</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Nama Lengkap Kepala Cabang</label>
                <input
                  type="text"
                  value={formData.management.branchManagerName}
                  onChange={(e) => handleNestedChange('management', 'branchManagerName', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">NIP / ID Manajemen</label>
                <input
                  type="text"
                  value={formData.management.branchManagerNip}
                  onChange={(e) => handleNestedChange('management', 'branchManagerNip', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Kota Wilayah Cabang</label>
                <input
                  type="text"
                  value={formData.management.branchCity}
                  onChange={(e) => handleNestedChange('management', 'branchCity', e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Target Omset Bulanan Cabang (Rp)</label>
                <input
                  type="number"
                  value={formData.management.monthlyTargetRevenue}
                  onChange={(e) => handleNestedChange('management', 'monthlyTargetRevenue', Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-bold focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Action Bottom */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-lg shadow-emerald-600/25 transition-all active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Seluruh Pengaturan Website</span>
            </button>
          </div>

        </form>
      )}

      {/* ============================================================== */}
      {/* MODAL AUDIT DETAIL TRANSAKSI */}
      {/* ============================================================== */}
      {selectedAuditOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            
            <div className="flex justify-between items-start pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  {selectedAuditOrder.orderNumber}
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">Detail Audit Transaksi</h3>
                <p className="text-xs text-slate-400">Tanggal: {selectedAuditOrder.orderDate}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAuditOrder(null)}
                className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Info Pelanggan & Pengiriman */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Penerima / Pelanggan:</span>
                <p className="font-bold text-slate-800">{selectedAuditOrder.recipientName || selectedAuditOrder.customerName}</p>
                <p className="text-slate-500">Telp: {selectedAuditOrder.recipientPhone || selectedAuditOrder.customerPhone || '-'}</p>
                <p className="text-slate-600 break-words mt-1">{selectedAuditOrder.shippingAddress || 'Alamat Lahan / Kios Tani'}</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Logistik & Pembayaran:</span>
                <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                  <Truck className="w-3.5 h-3.5" />
                  <span>Diantar Mobil Operasional Kantor</span>
                </div>
                <p className="text-slate-600">Metode Bayar: <strong>{selectedAuditOrder.paymentMethod || 'TRANSFER_BANK'}</strong></p>
                <p className="text-slate-600">
                  Status: <span className="font-bold text-emerald-700">{selectedAuditOrder.status}</span>
                </p>
              </div>
            </div>

            {/* List Barang */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700">Daftar Produk yang Dipesan:</h4>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {selectedAuditOrder.items?.map((item, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-800">{item.name}</p>
                      <p className="text-[10px] text-slate-500">{item.qty || item.quantity}x @ Rp {item.price?.toLocaleString('id-ID')}</p>
                    </div>
                    <span className="font-bold text-slate-900">
                      Rp {((item.qty || item.quantity) * (item.price || 0)).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
              <span className="font-bold text-slate-600">Grand Total Transaksi:</span>
              <span className="text-base font-black text-slate-900">
                Rp {selectedAuditOrder.grandTotal?.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAuditOrder(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black transition-all"
              >
                Tutup Jendela Audit
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL EDIT AKUN PENGGUNA (Requirement 1) */}
      {/* ============================================================== */}
      {editingUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-agro-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[92vh] shadow-float border border-[#ded7c8] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-agro-950 text-white flex justify-between items-start shrink-0 border-b border-agro-900">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-agro-800 text-harvest-300 border border-agro-700">
                  Otoritas Kepala Cabang
                </span>
                <h3 className="font-serif text-base sm:text-lg font-bold text-white mt-1">
                  Edit Kredensial & Hak Akses Pengguna
                </h3>
                <p className="text-xs text-agro-200">
                  {editingUser.email} (ID: USR-{editingUser.id})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1.5 rounded-lg bg-agro-900 hover:bg-agro-800 text-agro-200 hover:text-white transition-colors"
                title="Tutup dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form id="edit-user-form" onSubmit={handleSaveUserEdit} className="p-4 sm:p-6 overflow-y-auto space-y-4 bg-[#faf8f5] flex-1 text-xs">
              
              {/* Alert jika menyunting akun sendiri */}
              {editingUser.id === currentUser?.id && (
                <div className="p-3 rounded-lg bg-harvest-50 border border-harvest-300 text-harvest-950 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-harvest-700 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>Perhatian:</strong> Anda sedang menyunting akun Anda sendiri sebagai Kepala Cabang. Perubahan peran atau penonaktifan status akan membatasi akses kendali Anda terhadap dashboard ini.
                  </p>
                </div>
              )}

              {/* 1. Nama Lengkap */}
              <div className="space-y-1">
                <label className="font-bold text-agro-950 block">
                  Nama Lengkap Pengguna <span className="text-pesticide-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.fullName}
                  onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                  placeholder="Contoh: H. Sudirman atau BURDIANSYAH PAUZI"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#ded7c8] bg-white text-xs text-agro-950 font-semibold focus:outline-none focus:ring-2 focus:ring-agro-600"
                />
                <p className="text-[10px] text-earth-500">
                  Nama yang akan tercantum pada faktur penjualan, surat jalan, dan mutasi barang.
                </p>
              </div>

              {/* 2. Hak Akses / Role Pengguna */}
              <div className="space-y-1.5">
                <label className="font-bold text-agro-950 block">
                  Peran / Hak Akses Operasional (Role) <span className="text-pesticide-600">*</span>
                </label>
                <select
                  value={editFormData.role}
                  onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#ded7c8] bg-white text-xs text-agro-950 font-bold focus:outline-none focus:ring-2 focus:ring-agro-600"
                >
                  <option value="Pelanggan">Pelanggan (Mitra Petani) - Belanja Pupuk/Pestisida, Faktur, Riwayat Pesanan</option>
                  <option value="Petugas_Gudang">Petugas Gudang - Pergudangan FEFO, Audit Kadaluwarsa & Mutasi Batch B3</option>
                  <option value="Admin_Penjualan">Admin Penjualan - Verifikasi Pembayaran, Cetak Faktur Komersial & Surat Jalan</option>
                  <option value="Kepala_Cabang">Kepala Cabang - Otoritas Penuh, Analisis Omset, CMS Profil & Manajemen User</option>
                </select>
                <div className="p-2.5 rounded-lg bg-white border border-[#ded7c8] text-[11px] text-earth-700">
                  <p className="font-semibold text-agro-900">Deskripsi Otoritas {roleDisplayInfo[editFormData.role]?.label}:</p>
                  <p className="mt-0.5 text-earth-600">{roleDisplayInfo[editFormData.role]?.desc}</p>
                </div>
              </div>

              {/* 3. Status Keaktifan (Aktif vs Nonaktif) */}
              <div className="space-y-1.5">
                <label className="font-bold text-agro-950 block">
                  Status Keaktifan Akun <span className="text-pesticide-600">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEditFormData({ ...editFormData, status: 'AKTIF' })}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      editFormData.status === 'AKTIF'
                        ? 'bg-agro-50 border-agro-600 ring-2 ring-agro-600/30 text-agro-950'
                        : 'bg-white border-[#ded7c8] text-earth-700 hover:bg-earth-100/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs">AKTIF</span>
                      <span className="w-2 h-2 rounded-full bg-agro-600"></span>
                    </div>
                    <p className="text-[10px] text-earth-600 mt-1">
                      Akun diizinkan login & melakukan transaksi operasional.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditFormData({ ...editFormData, status: 'NONAKTIF' })}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      editFormData.status === 'NONAKTIF'
                        ? 'bg-pesticide-50 border-pesticide-600 ring-2 ring-pesticide-600/30 text-pesticide-950'
                        : 'bg-white border-[#ded7c8] text-earth-700 hover:bg-earth-100/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-pesticide-700">NONAKTIF</span>
                      <span className="w-2 h-2 rounded-full bg-pesticide-600"></span>
                    </div>
                    <p className="text-[10px] text-earth-600 mt-1">
                      Akses login diblokir sementara oleh kepala cabang.
                    </p>
                  </button>
                </div>
              </div>

              {/* 4. Kelompok Tani / Divisi */}
              <div className="space-y-1">
                <label className="font-bold text-agro-950 block">
                  Kelompok Tani (Poktan) / Divisi Operasional
                </label>
                <input
                  type="text"
                  value={editFormData.groupName}
                  onChange={(e) => setEditFormData({ ...editFormData, groupName: e.target.value })}
                  placeholder="Contoh: Poktan Tani Jaya atau Divisi Pergudangan FEFO"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#ded7c8] bg-white text-xs text-agro-950 focus:outline-none focus:ring-2 focus:ring-agro-600"
                />
              </div>

              {/* 5. Nomor Kontak & Wilayah */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-agro-950 block">Nomor Telepon / WhatsApp</label>
                  <input
                    type="text"
                    value={editFormData.phoneNumber}
                    onChange={(e) => setEditFormData({ ...editFormData, phoneNumber: e.target.value })}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#ded7c8] bg-white text-xs text-agro-950 font-mono focus:outline-none focus:ring-2 focus:ring-agro-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-agro-950 block">Kabupaten / Wilayah Kerja</label>
                  <input
                    type="text"
                    value={editFormData.city}
                    onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                    placeholder="Contoh: Jambi"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#ded7c8] bg-white text-xs text-agro-950 focus:outline-none focus:ring-2 focus:ring-agro-600"
                  />
                </div>
              </div>

            </form>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 bg-white border-t border-[#ded7c8] flex justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-earth-100 hover:bg-earth-200 text-earth-800 transition-colors touch-press"
              >
                Batal
              </button>
              <button
                type="submit"
                form="edit-user-form"
                disabled={isSavingUser}
                className="px-5 py-2 text-xs font-bold rounded-lg bg-agro-700 hover:bg-agro-800 text-white shadow-card flex items-center gap-1.5 transition-all touch-press disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingUser ? 'Menyimpan...' : 'Simpan Perubahan Akun'}</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
