import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import CompanyProfileHome from './pages/CompanyProfileHome';
import CustomerProductCatalog from './pages/CustomerProductCatalog';
import CustomerOrderHistory from './pages/CustomerOrderHistory';
import CustomerProfile from './pages/CustomerProfile';
import WarehouseStaffDashboard from './pages/WarehouseStaffDashboard';
import AdminSalesDashboard from './pages/AdminSalesDashboard';
import BranchManagerDashboard from './pages/BranchManagerDashboard';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import PaymentModal from './components/PaymentModal';
import FormalInvoiceModal from './components/FormalInvoiceModal';
import { 
  getStoredOrders, 
  getStoredBatches, 
  saveNewBatch, 
  getStoredProducts, 
  getStoredCategories, 
  saveNewCategory,  
  getStoredUser, 
  setStoredUser, 
  clearStoredUser, 
  getStoredCompanySettings, 
  saveCompanySettings, 
  getStoredCustomers,
  saveNewCustomer,
  updateStoredCustomer,
  deleteStoredCustomer
} from './utils/storage';
import {
  fetchOrdersFromDb,
  createOrderInDb,
  payOrderInDb,
  updateOrderStatusInDb,
  cancelOrderInDb,
  broadcastOrderChange
} from './services/orderService';
import { 
  fetchProductsFromDb, 
  createProductInDb, 
  updateProductInDb, 
  deleteProductFromDb, 
  fetchCategoriesFromDb, 
  createCategoryInDb,
  addInventoryBatchInDb,
  broadcastProductChange
} from './services/productService';
import {
  fetchUsersFromDb,
  updateUserInDb,
  updateProfileInDb,
  broadcastUserChange
} from './services/authService';
import { AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function App() {
  // 1. Profil Pengguna Aktif (Default sebelum login adalah null / Tamu)
  const [currentUser, setCurrentUserState] = useState(() => {
    return getStoredUser(); // Mengembalikan data user bila sudah login, atau null bila belum login
  });

  // Halaman Aktif (Default SEBELUM login adalah 'home' / Profil Perusahaan & Visi Misi)
  const [activePage, setActivePage] = useState(() => {
    const user = getStoredUser();
    if (!user) return 'home'; // Tampilan default sebelum login: Profil Perusahaan
    if (user.role === 'Petugas_Gudang') return 'warehouse-dashboard';
    if (user.role === 'Admin_Penjualan') return 'sales-dashboard';
    if (user.role === 'Kepala_Cabang') return 'branch-dashboard';
    return 'home';
  });

  // 2. State Terpusat yang Tersinkronisasi Antar-Role (Persistent)
  const [orders, setOrders] = useState(() => getStoredOrders());
  const [batches, setBatches] = useState(() => getStoredBatches());
  const [products, setProducts] = useState(() => getStoredProducts());
  const [productsSyncError, setProductsSyncError] = useState(null);
  const [categories, setCategories] = useState(() => getStoredCategories());
  const [companySettings, setCompanySettings] = useState(() => getStoredCompanySettings());
  const [usersList, setUsersList] = useState(() => {
    try {
      const raw = localStorage.getItem('cahya_agro_users_v2');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [customers, setCustomers] = useState(() => getStoredCustomers());

  // Helper ekstrak daftar batch gudang FEFO langsung dari produk di Database
  const extractBatchesFromProducts = (dbProducts) => {
    if (!Array.isArray(dbProducts)) return [];
    const list = [];
    dbProducts.forEach((prod) => {
      (prod.inventoryBatches || []).forEach((b) => {
        list.push({
          id: b.id,
          productId: prod.id,
          productName: prod.packagingSize ? `${prod.name} (${prod.packagingSize})` : prod.name,
          productType: prod.type || 'PUPUK',
          sku: prod.sku || '',
          batchNumber: b.batchNumber,
          currentStock: Number(b.currentStock || 0),
          allocatedStock: Number(b.allocatedStock || 0),
          unit: prod.unit || (prod.type === 'PUPUK' ? 'Sak' : 'Botol'),
          expirationDate: b.expirationDate ? String(b.expirationDate).slice(0, 10) : '',
          receivedDate: b.receivedDate ? String(b.receivedDate).slice(0, 10) : '',
          location: b.warehouseLocation || 'Gudang Utama',
          status: b.status || 'AVAILABLE',
        });
      });
    });
    return list;
  };

  // Fungsi muat ulang produk langsung dari Database (Single Source of Truth)
  const loadProductsFromDb = async () => {
    try {
      const dbProducts = await fetchProductsFromDb();
      if (Array.isArray(dbProducts)) {
        setProducts(dbProducts);
        setProductsSyncError(null);
        localStorage.setItem('cahya_agro_products_v2', JSON.stringify(dbProducts));
        const dbBatches = extractBatchesFromProducts(dbProducts);
        setBatches(dbBatches);
        localStorage.setItem('cahya_agro_batches_v2', JSON.stringify(dbBatches));
        return dbProducts;
      }
    } catch (err) {
      console.error('[App] Gagal memuat produk dari database:', err.message);
      setProductsSyncError(err.message || 'Gagal terhubung ke database produk.');
    }
    return null;
  };

  // Sinkronisasi data produk & kategori dari database saat aplikasi dimuat & antar-tab/antar-browser
  useEffect(() => {
    let isMounted = true;
    const syncDbData = async () => {
      try {
        const [dbProducts, dbCategories] = await Promise.allSettled([
          fetchProductsFromDb(),
          fetchCategoriesFromDb(),
        ]);

        if (isMounted) {
          if (dbProducts.status === 'fulfilled' && Array.isArray(dbProducts.value)) {
            setProducts(dbProducts.value);
            setProductsSyncError(null);
            localStorage.setItem('cahya_agro_products_v2', JSON.stringify(dbProducts.value));
            const dbBatches = extractBatchesFromProducts(dbProducts.value);
            setBatches(dbBatches);
            localStorage.setItem('cahya_agro_batches_v2', JSON.stringify(dbBatches));
          } else if (dbProducts.status === 'rejected') {
            setProductsSyncError(
              dbProducts.reason?.message || 'Gagal memuat katalog produk dari database server.'
            );
          }
          if (dbCategories.status === 'fulfilled' && Array.isArray(dbCategories.value)) {
            setCategories(dbCategories.value);
            localStorage.setItem('cahya_agro_categories_v2', JSON.stringify(dbCategories.value));
          }
        }
      } catch (err) {
        if (isMounted) {
          setProductsSyncError(err.message || 'Gagal sinkronisasi data dari database.');
        }
      }
    };

    syncDbData();

    // Polling berkala setiap 15 detik saat tab aktif agar perubahan dari browser/perangkat lain ikut tersinkron
    const pollInterval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncDbData();
      }
    }, 15000);

    // 1. Cross-tab real-time sync via BroadcastChannel
    let channel;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel('cahya_agro_product_sync');
        channel.onmessage = (event) => {
          if (event.data?.type === 'PRODUCT_MUTATION') {
            syncDbData();
          }
        };
      } catch (e) {
        // BroadcastChannel tidak tersedia di environment tertentu
      }
    }

    // 2. Storage event listener (saat tab lain melakukan perubahan pada browser yang sama)
    const handleStorageSync = (e) => {
      if (e.key === 'cahya_agro_product_ping') {
        syncDbData();
      }
    };

    // 3. Auto-revalidate saat user kembali ke tab ini (Focus / Visibility Change)
    const handleVisibilitySync = () => {
      if (document.visibilityState === 'visible') {
        syncDbData();
      }
    };

    window.addEventListener('storage', handleStorageSync);
    window.addEventListener('focus', handleVisibilitySync);
    document.addEventListener('visibilitychange', handleVisibilitySync);

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
      if (channel) channel.close();
      window.removeEventListener('storage', handleStorageSync);
      window.removeEventListener('focus', handleVisibilitySync);
      document.removeEventListener('visibilitychange', handleVisibilitySync);
    };
  }, []);

  // Fungsi muat ulang pengguna langsung dari Database (Single Source of Truth)
  const loadUsersFromDb = async (userOverride = null) => {
    const activeUser = userOverride || currentUser || getStoredUser();
    const token = activeUser?.token || localStorage.getItem('cahya_agro_token');
    if (!token || !['Kepala_Cabang', 'Admin_Penjualan'].includes(activeUser?.role)) {
      return null;
    }

    try {
      const dbUsers = await fetchUsersFromDb(token);
      setUsersList(dbUsers);
      localStorage.setItem('cahya_agro_users_v2', JSON.stringify(dbUsers));

      // Sinkronkan juga daftar pelanggan (Pelanggan / Mitra Tani) dari PostgreSQL ke Admin Penjualan & Kepala Cabang
      const dbCustomers = dbUsers
        .filter((u) => u.role === 'Pelanggan')
        .map((u) => ({
          id: u.id,
          fullName: u.fullName,
          groupName: u.groupName || 'Mitra Mandiri',
          email: u.email,
          phone: u.phoneNumber || '-',
          city: u.city || '-',
          status: u.status === 'NONAKTIF' ? 'NONAKTIF' : 'VERIFIED',
          totalPurchases: 0,
          landArea: '-',
          primaryCommodity: 'Tanaman Pangan & Hortikultura',
          joinDate: u.createdAt || '-',
        }));
      setCustomers(dbCustomers);
      localStorage.setItem('cahya_agro_customers_v2', JSON.stringify(dbCustomers));

      return dbUsers;
    } catch (err) {
      console.error('[App] Gagal memuat daftar pengguna dari database:', err.message);
      return null;
    }
  };

  // Fungsi muat ulang pesanan langsung dari Database (Single Source of Truth untuk semua role)
  const loadOrdersFromDb = async (userOverride = null) => {
    const activeUser = userOverride || currentUser || getStoredUser();
    const token = activeUser?.token || localStorage.getItem('cahya_agro_token');
    if (!token || !activeUser) {
      return null;
    }

    try {
      const dbOrders = await fetchOrdersFromDb(token);
      setOrders(dbOrders);
      localStorage.setItem('cahya_agro_orders_v2', JSON.stringify(dbOrders));
      return dbOrders;
    } catch (err) {
      console.error('[App] Gagal memuat pesanan dari database:', err.message);
      return null;
    }
  };

  // Sinkronisasi data real-time saat berpindah halaman produk/dashboard
  useEffect(() => {
    if (
      activePage === 'catalog' ||
      activePage === 'sales-dashboard' ||
      activePage === 'branch-dashboard' ||
      activePage === 'warehouse-dashboard'
    ) {
      loadProductsFromDb();
    }
    if (
      activePage === 'orders' ||
      activePage === 'sales-dashboard' ||
      activePage === 'warehouse-dashboard' ||
      activePage === 'branch-dashboard'
    ) {
      loadOrdersFromDb();
    }
    if (activePage === 'sales-dashboard' || activePage === 'branch-dashboard') {
      loadUsersFromDb();
      setCustomers(getStoredCustomers());
    }
  }, [activePage]);

  // Sinkronisasi pesanan antar-tab & antar-browser (polling 15 detik + BroadcastChannel)
  useEffect(() => {
    if (!currentUser) {
      return undefined;
    }

    loadOrdersFromDb(currentUser);

    const orderPoll = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadOrdersFromDb(currentUser);
      }
    }, 15000);

    let oChannel;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        oChannel = new BroadcastChannel('cahya_agro_order_sync');
        oChannel.onmessage = (event) => {
          if (event.data?.type === 'ORDER_MUTATION') {
            loadOrdersFromDb(currentUser);
          }
        };
      } catch {
        // Abaikan jika BroadcastChannel tidak didukung
      }
    }

    const handleOrderStorageSync = (e) => {
      if (e.key === 'cahya_agro_order_ping') {
        loadOrdersFromDb(currentUser);
      }
    };

    window.addEventListener('storage', handleOrderStorageSync);

    return () => {
      clearInterval(orderPoll);
      if (oChannel) oChannel.close();
      window.removeEventListener('storage', handleOrderStorageSync);
    };
  }, [currentUser?.id, currentUser?.role]);

  // Sinkronisasi daftar pengguna antar-tab & polling berkala saat Kepala Cabang membuka dashboard
  useEffect(() => {
    if (!currentUser || !['Kepala_Cabang', 'Admin_Penjualan'].includes(currentUser.role)) {
      return undefined;
    }

    loadUsersFromDb(currentUser);

    const userPoll = setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadUsersFromDb(currentUser);
      }
    }, 15000);

    let uChannel;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        uChannel = new BroadcastChannel('cahya_agro_user_sync');
        uChannel.onmessage = (event) => {
          if (event.data?.type === 'USER_MUTATION') {
            loadUsersFromDb(currentUser);
          }
        };
      } catch {
        // Abaikan jika BroadcastChannel tidak didukung
      }
    }

    const handleUserStorageSync = (e) => {
      if (e.key === 'cahya_agro_user_ping') {
        loadUsersFromDb(currentUser);
      }
    };

    window.addEventListener('storage', handleUserStorageSync);

    return () => {
      clearInterval(userPoll);
      if (uChannel) uChannel.close();
      window.removeEventListener('storage', handleUserStorageSync);
    };
  }, [currentUser?.id, currentUser?.role]);

  // Modals & Drawers
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [activeOrderForPayment, setActiveOrderForPayment] = useState(null);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);
  const [notification, setNotification] = useState(null);
  const [prefilledEmail, setPrefilledEmail] = useState('');

  const showNotice = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Auth Handlers (LOGIN HANYA DARI HALAMAN LOGIN)
  const handleLoginSuccess = (authData) => {
    const user = authData.user;
    if (authData.token) {
      localStorage.setItem('cahya_agro_token', authData.token);
      user.token = authData.token;
    }
    setStoredUser(user);
    setCurrentUserState(user);

    // Refresh state orders, users & customers saat login berhasil
    loadOrdersFromDb(user);
    if (['Kepala_Cabang', 'Admin_Penjualan'].includes(user.role)) {
      loadUsersFromDb(user);
    }
    setCustomers(getStoredCustomers());

    showNotice(
      `Login Berhasil sebagai ${user.fullName} (${user.role.replace('_', ' ')}).`,
      'success'
    );

    // Otomatis arahkan ke antarmuka khusus masing-masing role
    if (user.role === 'Petugas_Gudang') {
      setActivePage('warehouse-dashboard');
    } else if (user.role === 'Admin_Penjualan') {
      setActivePage('sales-dashboard');
    } else if (user.role === 'Kepala_Cabang') {
      setActivePage('branch-dashboard');
    } else {
      setActivePage('catalog');
    }
  };

  const handleRegisterSuccess = (newUserData, shouldNavigate = true) => {
    // Beritahu tab lain (misal Kepala Cabang) agar memuat ulang daftar pengguna dari database
    broadcastUserChange('REGISTER', newUserData);
    loadUsersFromDb();
    setCustomers(getStoredCustomers());

    if (newUserData?.email) {
      setPrefilledEmail(newUserData.email);
    }
    if (shouldNavigate) {
      showNotice(`Registrasi akun "${newUserData?.fullName || 'Petani'}" berhasil! Silakan masuk dengan kata sandi Anda.`, 'success');
      setActivePage('login');
    }
  };

  const handleLogout = () => {
    clearStoredUser();
    localStorage.removeItem('cahya_agro_token');
    setCurrentUserState(null);
    setOrders([]);
    setCart([]);
    showNotice(`Anda telah keluar dari akun. Menampilkan profil perusahaan ${companySettings?.name || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia'}.`, 'info');
    setActivePage('home');
  };

  const handleRequireLogin = (reason) => {
    showNotice(reason, 'warning');
    setActivePage('login');
  };

  // 3. Centralized Order Handlers (SINKRONISASI REAL-TIME VIA POSTGRESQL SUPABASE)
  const isSubmittingOrderRef = useRef(false);
  const handleSubmitOrder = async (orderData) => {
    if (isSubmittingOrderRef.current) return;
    isSubmittingOrderRef.current = true;
    try {
      const activeUser = currentUser || getStoredUser();
      const token = activeUser?.token || localStorage.getItem('cahya_agro_token');
      if (!token) {
        throw new Error('Sesi login tidak ditemukan. Silakan login ulang.');
      }

      const createdOrder = await createOrderInDb(orderData, token);
      await loadOrdersFromDb(activeUser);
      broadcastOrderChange('CREATE', createdOrder);

      setIsCheckoutOpen(false);
      setCart([]);

      showNotice(
        `Pesanan ${createdOrder.orderNumber} berhasil dibuat! Silakan selesaikan pembayaran agar langsung masuk ke Admin Penjualan.`,
        'success'
      );

      setActiveOrderForPayment(createdOrder);
      setIsPaymentOpen(true);
    } catch (err) {
      console.error('Gagal membuat pesanan ke database:', err.message);
      showNotice(`Gagal membuat pesanan: ${err.message}`, 'error');
    } finally {
      isSubmittingOrderRef.current = false;
    }
  };

  const handlePaymentSuccess = async (orderIdentifier) => {
    try {
      const activeUser = currentUser || getStoredUser();
      const token = activeUser?.token || localStorage.getItem('cahya_agro_token');
      if (!token) {
        throw new Error('Sesi login tidak ditemukan. Silakan login ulang.');
      }

      const targetOrderId = activeOrderForPayment?.id || orderIdentifier;
      await payOrderInDb(targetOrderId, activeOrderForPayment?.paymentMethod || 'BCA_VA', token);
      await loadOrdersFromDb(activeUser);
      broadcastOrderChange('PAY', { orderId: targetOrderId });

      setIsPaymentOpen(false);
      setActiveOrderForPayment(null);

      showNotice('Konfirmasi pembayaran berhasil! Menunggu verifikasi Admin Penjualan.', 'success');
      setActivePage('orders');
    } catch (err) {
      console.error('Gagal memproses pembayaran:', err.message);
      showNotice(`Gagal memproses pembayaran: ${err.message}`, 'error');
    }
  };

  const handleCancelOrder = async (orderIdentifier) => {
    if (!window.confirm('Apakah Anda yakin ingin membatalkan pesanan ini?')) {
      return;
    }
    try {
      const activeUser = currentUser || getStoredUser();
      const token = activeUser?.token || localStorage.getItem('cahya_agro_token');
      await cancelOrderInDb(orderIdentifier, token);
      await loadOrdersFromDb(activeUser);
      await loadProductsFromDb();
      broadcastOrderChange('CANCEL', { orderId: orderIdentifier });
      broadcastProductChange('STOCK_SYNC');
      showNotice('Pesanan telah berhasil dibatalkan.', 'info');
    } catch (err) {
      console.error('Gagal membatalkan pesanan:', err.message);
      showNotice(`Gagal membatalkan pesanan: ${err.message}`, 'error');
    }
  };

  // Handler: Update Pesanan dari Admin Penjualan / Gudang
  const handleUpdateOrder = async (orderIdentifier, newFields) => {
    try {
      const activeUser = currentUser || getStoredUser();
      const token = activeUser?.token || localStorage.getItem('cahya_agro_token');
      await updateOrderStatusInDb(
        orderIdentifier,
        {
          status: newFields.status,
          trackingNumber: newFields.trackingNumber,
          shippingCourier: newFields.shippingCourier,
        },
        token
      );
      await loadOrdersFromDb(activeUser);
      broadcastOrderChange('UPDATE', { orderId: orderIdentifier, ...newFields });
      if (newFields.status === 'DIBAYAR') {
        await loadProductsFromDb();
        broadcastProductChange('STOCK_SYNC');
        showNotice('Pembayaran berhasil! Stok produk & gudang otomatis berkurang. Silakan klik "Teruskan ke Gudang".', 'success');
      } else {
        showNotice('Status pesanan berhasil diperbarui secara terpadu.', 'success');
      }
      return true;
    } catch (err) {
      console.error('Gagal memperbarui status pesanan:', err.message);
      showNotice(`Gagal memperbarui pesanan: ${err.message}`, 'error');
      return false;
    }
  };

  // Handler: Konfirmasi Penerimaan Barang oleh Pelanggan (Otomatis SELESAI di Seluruh Role)
  const handleConfirmOrderReceived = async (orderIdentifier) => {
    try {
      const activeUser = currentUser || getStoredUser();
      const token = activeUser?.token || localStorage.getItem('cahya_agro_token');
      await updateOrderStatusInDb(orderIdentifier, { status: 'SELESAI' }, token);
      await loadOrdersFromDb(activeUser);
      broadcastOrderChange('COMPLETE', { orderId: orderIdentifier });
      showNotice(
        `Konfirmasi penerimaan barang berhasil! Pesanan otomatis berstatus SELESAI di sistem Admin Penjualan, Gudang, dan Kepala Cabang.`,
        'success'
      );
    } catch (err) {
      console.error('Gagal konfirmasi penerimaan barang:', err.message);
      showNotice(`Gagal konfirmasi penerimaan: ${err.message}`, 'error');
    }
  };

  // Handler: Batch Baru dari Petugas Gudang (Tersimpan ke PostgreSQL & sinkron ke Admin Penjualan)
  const handleSaveBatch = async (newBatch) => {
    try {
      const activeUser = currentUser || getStoredUser();
      const token = activeUser?.token || localStorage.getItem('cahya_agro_token');
      if (newBatch.productId && token) {
        await addInventoryBatchInDb(newBatch.productId, newBatch, token);
        await loadProductsFromDb();
        broadcastProductChange('BATCH_CREATE', newBatch);
      } else {
        const updated = saveNewBatch(newBatch);
        setBatches(updated);
      }
      showNotice('Batch dan tanggal kedaluwarsa fisik baru berhasil dicatat ke database.', 'success');
    } catch (err) {
      console.error('Gagal menyimpan batch ke database:', err.message);
      showNotice(`Gagal menyimpan batch: ${err.message}`, 'error');
    }
  };

  // Handler: Tambah Produk Baru dari Admin Penjualan (Tersimpan ke Database via Prisma - SSOT)
  const handleSaveProduct = async (newProduct) => {
    try {
      const user = currentUser || getStoredUser();
      const token = user?.token || localStorage.getItem('cahya_agro_token');
      if (!token) {
        throw new Error('Sesi login tidak ditemukan. Silakan login ulang sebagai Admin Penjualan.');
      }

      // 1. Simpan langsung ke database via Backend API (Prisma)
      const response = await createProductInDb(newProduct, token);

      // 2. Ambil data terbaru langsung dari database sebagai Single Source of Truth
      const freshProducts = await loadProductsFromDb();

      // 3. Notifikasi tab lain untuk sinkronisasi seketika
      broadcastProductChange('CREATE', response?.data);

      showNotice(`Produk "${newProduct.name}" berhasil disimpan permanen ke database!`, 'success');
      return { success: true, data: response?.data, products: freshProducts };
    } catch (err) {
      console.error('Gagal menyimpan ke database:', err.message);
      showNotice(`Gagal menyimpan ke database: ${err.message}`, 'error');
      throw err;
    }
  };

  // Handler: Update Produk dari Admin Penjualan (Update ke Database via Prisma - SSOT)
  const handleUpdateProduct = async (productId, updates) => {
    try {
      const user = currentUser || getStoredUser();
      const token = user?.token || localStorage.getItem('cahya_agro_token');
      if (!token) {
        throw new Error('Sesi login tidak ditemukan. Silakan login ulang sebagai Admin Penjualan.');
      }

      // 1. Kirim update ke database via Prisma
      await updateProductInDb(productId, updates, token);

      // 2. Refresh data produk terbaru langsung dari Database
      const freshProducts = await loadProductsFromDb();

      // 3. Sinkronisasi antar-tab
      broadcastProductChange('UPDATE', { productId, updates });

      showNotice(`Data produk "${updates.name || 'Produk'}" berhasil diperbarui di database.`, 'success');
      return { success: true, products: freshProducts };
    } catch (err) {
      console.error('Gagal update di database:', err.message);
      showNotice(`Gagal update ke database: ${err.message}`, 'error');
      throw err;
    }
  };

  // Handler: Hapus Produk dari Admin Penjualan (Hapus dari Database via Prisma - SSOT)
  const handleDeleteProduct = async (productId) => {
    try {
      const user = currentUser || getStoredUser();
      const token = user?.token || localStorage.getItem('cahya_agro_token');
      if (!token) {
        throw new Error('Sesi login tidak ditemukan. Silakan login ulang sebagai Admin Penjualan.');
      }

      // 1. Hapus dari database via Prisma
      await deleteProductFromDb(productId, token);

      // 2. Refresh data produk terbaru langsung dari Database
      const freshProducts = await loadProductsFromDb();

      // 3. Sinkronisasi antar-tab
      broadcastProductChange('DELETE', { productId });

      showNotice('Data produk berhasil dihapus dari database.', 'info');
      return { success: true, products: freshProducts };
    } catch (err) {
      console.error('Gagal hapus dari database:', err.message);
      showNotice(`Gagal hapus dari database: ${err.message}`, 'error');
      throw err;
    }
  };

  // Handler: Tambah Kategori Baru dari Admin Penjualan (Simpan ke Database)
  const handleSaveCategory = async (catData) => {
    try {
      const user = currentUser || getStoredUser();
      const token = user?.token || localStorage.getItem('cahya_agro_token');
      if (!token) {
        throw new Error('Sesi login tidak ditemukan. Silakan login ulang sebagai Admin Penjualan.');
      }

      await createCategoryInDb(catData, token);
      const dbCategories = await fetchCategoriesFromDb();
      if (Array.isArray(dbCategories)) {
        setCategories(dbCategories);
        localStorage.setItem('cahya_agro_categories_v2', JSON.stringify(dbCategories));
      }
      showNotice(`Kategori "${catData.name}" berhasil disimpan ke database.`, 'success');
    } catch (err) {
      console.error('Gagal simpan kategori ke database:', err.message);
      showNotice(`Gagal simpan kategori ke database: ${err.message}`, 'error');
      throw err;
    }
  };

  // Handler: Simpan Pengaturan Website & Profil Perusahaan dari Kepala Cabang
  const handleSaveCompanySettings = (newSettings) => {
    const updated = saveCompanySettings(newSettings);
    setCompanySettings(updated);
    showNotice('Pengaturan website, visi misi, dan legalitas cabang berhasil disimpan.', 'success');
  };

  // Keranjang Handlers
  const handleAddToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      const qtyToAdd = product.quantity || 1;
      if (existing) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + qtyToAdd }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: qtyToAdd }];
    });
    showNotice(`${product.name} telah dimasukkan ke keranjang belanja.`, 'info');
  };

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const handleRemoveFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
    showNotice('Produk dihapus dari keranjang belanja.', 'info');
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleUpdateProfile = async (updatedUser) => {
    try {
      const activeUser = currentUser || getStoredUser();
      const token = activeUser?.token || localStorage.getItem('cahya_agro_token');
      if (!token) {
        throw new Error('Sesi login tidak ditemukan. Silakan login ulang.');
      }

      const savedProfile = await updateProfileInDb(updatedUser, token);
      const mergedUser = {
        ...activeUser,
        ...updatedUser,
        ...savedProfile,
        token,
      };
      setStoredUser(mergedUser);
      setCurrentUserState(mergedUser);
      broadcastUserChange('PROFILE_UPDATE', mergedUser);
      showNotice('Profil Anda telah berhasil disimpan permanen ke database.', 'success');
      return mergedUser;
    } catch (err) {
      console.error('Gagal memperbarui profil ke database:', err.message);
      showNotice(`Gagal memperbarui profil: ${err.message}`, 'error');
      throw err;
    }
  };

  const handleUpdateUserAccount = async (userId, updates) => {
    try {
      const activeUser = currentUser || getStoredUser();
      const token = activeUser?.token || localStorage.getItem('cahya_agro_token');
      if (!token) {
        throw new Error('Sesi login tidak ditemukan. Silakan login ulang sebagai Kepala Cabang.');
      }

      const updatedUserFromDb = await updateUserInDb(userId, updates, token);
      const freshUsers = await loadUsersFromDb(activeUser);

      // Sinkronisasi ke tab lain di browser yang sama
      broadcastUserChange('UPDATE', updatedUserFromDb);

      // Jika yang diubah adalah akun yang sedang aktif login
      if (currentUser && String(currentUser.id) === String(userId) && updatedUserFromDb) {
        const mergedCurrent = {
          ...currentUser,
          ...updatedUserFromDb,
          token,
        };
        setCurrentUserState(mergedCurrent);
        setStoredUser(mergedCurrent);
      }

      showNotice('Perubahan data akun & hak akses berhasil disimpan permanen ke database.', 'success');
      return { success: true, user: updatedUserFromDb, users: freshUsers };
    } catch (err) {
      console.error('Gagal menyimpan perubahan akun ke database:', err.message);
      showNotice(`Gagal menyimpan perubahan akun: ${err.message}`, 'error');
      throw err;
    }
  };

  const handleSaveCustomer = (newCust) => {
    const updated = saveNewCustomer(newCust);
    setCustomers(updated);
    showNotice(`Data mitra tani "${newCust.fullName}" berhasil ditambahkan.`, 'success');
  };

  const handleUpdateCustomer = (custId, updates) => {
    const updated = updateStoredCustomer(custId, updates);
    setCustomers(updated);
    showNotice('Data mitra tani berhasil diperbarui.', 'success');
  };

  const handleDeleteCustomer = (custId) => {
    const updated = deleteStoredCustomer(custId);
    setCustomers(updated);
    showNotice('Data mitra tani berhasil dihapus.', 'info');
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#1c2a22] flex flex-col font-sans selection:bg-[#c4e0ce] selection:text-[#0d2419]">
      
      {/* Toast Notification Responsif */}
      {notification && (
        <div className="fixed top-4 right-3 sm:right-4 left-3 sm:left-auto sm:max-w-md z-50 animate-in slide-in-from-top-2 duration-200 pointer-events-none">
          <div
            className={`p-3.5 sm:p-4 rounded-xl shadow-float flex items-start gap-3 border pointer-events-auto ${
              notification.type === 'success'
                ? 'bg-agro-950 text-white border-agro-800'
                : notification.type === 'error'
                ? 'bg-pesticide-900 text-white border-pesticide-700'
                : notification.type === 'warning'
                ? 'bg-harvest-950 text-harvest-100 border-harvest-800'
                : 'bg-stone-900 text-stone-100 border-stone-800'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-agro-400 shrink-0 mt-0.5" />
            ) : notification.type === 'warning' ? (
              <ShieldAlert className="w-5 h-5 text-harvest-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-stone-400 shrink-0 mt-0.5" />
            )}
            <div className="text-xs leading-relaxed font-medium">
              {notification.message}
            </div>
          </div>
        </div>
      )}

      {/* Global Navbar */}
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        currentUser={currentUser}
        onLogout={handleLogout}
        cartCount={cart.reduce((sum, i) => sum + i.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        companySettings={companySettings}
      />

      {/* Banner Peringatan Sinkronisasi Database Produk */}
      {productsSyncError && (
        <div className="bg-pesticide-50 border-b border-pesticide-200 px-4 py-2.5 text-xs text-pesticide-900">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-pesticide-700 shrink-0" />
              <span>
                <strong>Sinkronisasi Database Gagal:</strong> {productsSyncError}
              </span>
            </div>
            <button
              type="button"
              onClick={loadProductsFromDb}
              className="px-3 py-1 rounded-md bg-pesticide-700 hover:bg-pesticide-800 text-white font-semibold transition-colors"
            >
              Coba Muat Ulang
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area Sesuai Halaman & Role */}
      <main className="flex-1">
        
        {/* 1. TAMPILAN HOME: PROFIL PERUSAHAAN & VISI MISI (DEFAULT SEBELUM LOGIN) */}
        {activePage === 'home' && (
          <CompanyProfileHome
            currentUser={currentUser}
            onNavigateToCatalog={() => setActivePage('catalog')}
            onNavigateToLogin={() => setActivePage('login')}
            onNavigateToRegister={() => setActivePage('register')}
            companySettings={companySettings}
          />
        )}

        {/* 2. KATALOG PRODUK (DAPAT DILIHAT SEBELUM ATAU SETELAH LOGIN) */}
        {activePage === 'catalog' && (
          <CustomerProductCatalog
            currentUser={currentUser}
            products={products}
            categories={categories}
            onAddToCart={handleAddToCart}
            onRequireLogin={handleRequireLogin}
            onOpenCart={() => setIsCartOpen(true)}
          />
        )}

        {/* 3. RIWAYAT PESANAN (KHUSUS PELANGGAN LOGIN - HANYA PESANAN MILIK AKUN AKTIF) */}
        {currentUser?.role === 'Pelanggan' && activePage === 'orders' && (
          <CustomerOrderHistory
            orders={orders.filter((order) => {
              const userEmail = currentUser?.email?.toLowerCase().trim();
              const orderEmail = order?.customerEmail?.toLowerCase().trim();
              if (orderEmail && userEmail) {
                return orderEmail === userEmail;
              }
              if (order?.userId != null && currentUser?.id != null) {
                return String(order.userId) === String(currentUser.id);
              }
              // Fallback untuk data lama yang belum memiliki customerEmail/userId
              const userFullName = currentUser?.fullName?.toLowerCase().trim();
              const orderCustName = order?.customerName?.toLowerCase().trim();
              if (userEmail === 'petani.subur@gmail.com' && orderCustName?.includes('sudirman')) {
                return true;
              }
              return Boolean(userFullName && orderCustName && orderCustName === userFullName);
            })}
            onPayOrder={(order) => {
              setActiveOrderForPayment(order);
              setIsPaymentOpen(true);
            }}
            onCancelOrder={handleCancelOrder}
            onViewInvoice={(order) => setSelectedInvoiceOrder(order)}
            onConfirmReceived={handleConfirmOrderReceived}
          />
        )}

        {/* 4. PROFIL PELANGGAN (KHUSUS PELANGGAN LOGIN) */}
        {currentUser?.role === 'Pelanggan' && activePage === 'profile' && (
          <CustomerProfile
            currentUser={currentUser}
            onUpdateProfile={handleUpdateProfile}
          />
        )}

        {/* 5. ROLE PETUGAS GUDANG */}
        {currentUser?.role === 'Petugas_Gudang' && activePage === 'warehouse-dashboard' && (
          <WarehouseStaffDashboard
            currentUser={currentUser}
            orders={orders}
            onUpdateOrder={handleUpdateOrder}
            batches={batches}
            onSaveBatch={handleSaveBatch}
            products={products}
          />
        )}

        {/* 6. ROLE ADMIN PENJUALAN */}
        {currentUser?.role === 'Admin_Penjualan' && activePage === 'sales-dashboard' && (
          <AdminSalesDashboard
            currentUser={currentUser}
            orders={orders}
            onUpdateOrder={handleUpdateOrder}
            products={products}
            onSaveProduct={handleSaveProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            categories={categories}
            onSaveCategory={handleSaveCategory}
            customers={customers}
            onSaveCustomer={handleSaveCustomer}
            onUpdateCustomer={handleUpdateCustomer}
            onDeleteCustomer={handleDeleteCustomer}
          />
        )}

        {/* 7. ROLE KEPALA CABANG */}
        {currentUser?.role === 'Kepala_Cabang' && activePage === 'branch-dashboard' && (
          <BranchManagerDashboard
            currentUser={currentUser}
            orders={orders}
            products={products}
            batches={batches}
            companySettings={companySettings}
            onSaveCompanySettings={handleSaveCompanySettings}
            usersList={usersList}
            onUpdateUserAccount={handleUpdateUserAccount}
            customers={customers}
          />
        )}

        {/* 8. HALAMAN LOGIN & REGISTRASI (AKSES PUBLIK) */}
        {activePage === 'login' && (
          <LoginPage
            onLoginSuccess={handleLoginSuccess}
            onNavigateToRegister={() => setActivePage('register')}
            onNavigateToHome={() => setActivePage('home')}
            registeredEmail={prefilledEmail}
          />
        )}

        {activePage === 'register' && (
          <RegisterPage
            onRegisterSuccess={handleRegisterSuccess}
            onNavigateToLogin={() => setActivePage('login')}
            onNavigateToHome={() => setActivePage('home')}
          />
        )}

      </main>

      {/* Cart Drawer (Pelanggan) */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onProceedToCheckout={handleProceedToCheckout}
        currentUser={currentUser}
        onRequireLogin={handleRequireLogin}
      />

      {/* Checkout Modal (Pelanggan) */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        currentUser={currentUser}
        onSubmitOrder={handleSubmitOrder}
      />

      {/* Payment Modal (Pelanggan) */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => {
          setIsPaymentOpen(false);
          setActiveOrderForPayment(null);
        }}
        order={activeOrderForPayment}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Modal Faktur Penjualan Formal Lengkap dengan Kop Surat & List Produk */}
      <FormalInvoiceModal
        isOpen={!!selectedInvoiceOrder}
        order={selectedInvoiceOrder}
        onClose={() => setSelectedInvoiceOrder(null)}
      />

      {/* Footer Berstandar Agribisnis Indonesia */}
      <footer className="bg-white border-t border-[#ded7c8] py-10 mt-16 text-earth-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-agro-950 font-serif">
            <span>{companySettings?.name || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia'}</span>
            <span className="text-earth-400">•</span>
            <span className="text-agro-800 font-sans font-bold uppercase tracking-wider">{companySettings?.tagline || 'Distributor Resmi Kementan RI'}</span>
          </div>
          <p className="max-w-2xl mx-auto text-[11px] text-earth-600 leading-relaxed">
            {companySettings?.contact?.address || 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi • SOP Pengelolaan Gudang FEFO K3 Kimia Pertanian (B3) • Pengantaran Mobil Operasional Khusus Kantor Cabang Langsung ke Titik Lahan Petani'}
          </p>
          <div className="pt-2 border-t border-[#f0ede6] flex flex-col sm:flex-row items-center justify-between text-[10px] text-earth-500 font-mono gap-2 max-w-4xl mx-auto">
            <span>Izin Edar Kementan RI No. 448/Kpts/SR.320/M/08/2024</span>
            <span>Hak Cipta © {new Date().getFullYear()} {companySettings?.name || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia'}. Seluruh hak cipta dilindungi undang-undang.</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
