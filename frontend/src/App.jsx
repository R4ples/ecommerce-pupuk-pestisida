import React, { useState, useEffect } from 'react';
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
  saveNewOrder, 
  updateStoredOrder, 
  getStoredBatches, 
  saveNewBatch, 
  getStoredProducts, 
  saveNewProduct, 
  updateStoredProduct, 
  deleteStoredProduct, 
  getStoredCategories, 
  saveNewCategory, 
  getStoredUser, 
  setStoredUser, 
  clearStoredUser, 
  getStoredCompanySettings, 
  saveCompanySettings, 
  getStoredUsers, 
  updateStoredUserAccount,
  getStoredCustomers,
  saveNewCustomer,
  updateStoredCustomer,
  deleteStoredCustomer
} from './utils/storage';
import { 
  fetchProductsFromDb, 
  createProductInDb, 
  updateProductInDb, 
  deleteProductFromDb, 
  fetchCategoriesFromDb, 
  createCategoryInDb,
  broadcastProductChange
} from './services/productService';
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
  const [categories, setCategories] = useState(() => getStoredCategories());
  const [companySettings, setCompanySettings] = useState(() => getStoredCompanySettings());
  const [usersList, setUsersList] = useState(() => getStoredUsers());
  const [customers, setCustomers] = useState(() => getStoredCustomers());

  // Fungsi muat ulang produk langsung dari Database (Single Source of Truth)
  const loadProductsFromDb = async () => {
    try {
      const dbProducts = await fetchProductsFromDb();
      if (Array.isArray(dbProducts)) {
        setProducts(dbProducts);
        localStorage.setItem('cahya_agro_products_v2', JSON.stringify(dbProducts));
        return dbProducts;
      }
    } catch (err) {
      console.warn('[App] Gagal memuat produk dari database:', err.message);
    }
    return null;
  };

  // Sinkronisasi data produk & kategori dari database saat aplikasi dimuat & antar-tab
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
            localStorage.setItem('cahya_agro_products_v2', JSON.stringify(dbProducts.value));
          }
          if (dbCategories.status === 'fulfilled' && Array.isArray(dbCategories.value)) {
            setCategories(dbCategories.value);
            localStorage.setItem('cahya_agro_categories_v2', JSON.stringify(dbCategories.value));
          }
        }
      } catch (err) {
        console.warn('Gagal sinkronisasi data awal dari database:', err);
      }
    };

    syncDbData();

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
      if (channel) channel.close();
      window.removeEventListener('storage', handleStorageSync);
      window.removeEventListener('focus', handleVisibilitySync);
      document.removeEventListener('visibilitychange', handleVisibilitySync);
    };
  }, []);

  // Sinkronisasi data real-time saat berpindah ke dashboard operasional Admin & Kepala Cabang
  useEffect(() => {
    if (activePage === 'sales-dashboard' || activePage === 'branch-dashboard') {
      setUsersList(getStoredUsers());
      setCustomers(getStoredCustomers());
    }
  }, [activePage]);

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

    // Refresh state users & customers saat login berhasil
    setUsersList(getStoredUsers());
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
    // Sinkronisasi database seketika ke state aplikasi saat registrasi berhasil
    const freshUsers = getStoredUsers();
    const freshCustomers = getStoredCustomers();
    setUsersList(freshUsers);
    setCustomers(freshCustomers);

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
    setCurrentUserState(null);
    setCart([]);
    showNotice(`Anda telah keluar dari akun. Menampilkan profil perusahaan ${companySettings?.name || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia'}.`, 'info');
    setActivePage('home');
  };

  const handleRequireLogin = (reason) => {
    showNotice(reason, 'warning');
    setActivePage('login');
  };

  // 3. Centralized Order Handlers (SINKRONISASI REAL-TIME KE SELURUH ROLE)
  const handleSubmitOrder = (orderData) => {
    setIsCheckoutOpen(false);
    setCart([]);

    // Simpan ke storage terpusat
    const updated = saveNewOrder(orderData);
    setOrders(updated);

    showNotice(
      `Pesanan ${orderData.orderNumber} berhasil dibuat! Data otomatis masuk ke Gudang, Admin, dan Kepala Cabang.`,
      'success'
    );

    setActiveOrderForPayment(orderData);
    setIsPaymentOpen(true);
  };

  const handlePaymentSuccess = (orderIdentifier) => {
    const updated = updateStoredOrder(orderIdentifier, {
      status: 'DIBAYAR',
      paymentStatus: 'PAID',
      invoice: {
        status: 'PAID',
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('id-ID'),
      },
    });

    setOrders(updated);
    setIsPaymentOpen(false);
    setActiveOrderForPayment(null);

    showNotice('Pembayaran berhasil diverifikasi! Pesanan otomatis masuk antrean Petugas Gudang.', 'success');
    setActivePage('orders');
  };

  const handleCancelOrder = (orderIdentifier) => {
    if (window.confirm('Apakah Anda yakin ingin membatalkan pesanan ini?')) {
      const updated = updateStoredOrder(orderIdentifier, {
        status: 'DIBATALKAN',
      });
      setOrders(updated);
      showNotice('Pesanan telah berhasil dibatalkan.', 'info');
    }
  };

  // Handler: Update Pesanan dari Admin Penjualan / Gudang
  const handleUpdateOrder = (orderIdentifier, newFields) => {
    const updated = updateStoredOrder(orderIdentifier, newFields);
    setOrders(updated);
    showNotice('Status pesanan berhasil diperbarui secara terpadu.', 'success');
  };

  // Handler: Konfirmasi Penerimaan Barang oleh Pelanggan (Otomatis SELESAI di Seluruh Role)
  const handleConfirmOrderReceived = (orderIdentifier, confirmationData = {}) => {
    const timestamp = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const receivedBy = confirmationData.receivedBy || currentUser?.fullName || 'Petani / Kelompok Tani';
    const notes = confirmationData.notes || 'Barang diterima lengkap, segel utuh, dan sesuai pesanan';

    const updated = updateStoredOrder(orderIdentifier, {
      status: 'SELESAI',
      receivedAt: timestamp,
      receivedBy: receivedBy,
      receivedNotes: notes,
      confirmedByCustomer: true,
      confirmationSource: 'PELANGGAN',
      statusHistoryEntry: {
        status: 'SELESAI',
        timestamp,
        actor: `Pelanggan: ${receivedBy}`,
        notes: `Dikonfirmasi diterima oleh pelanggan via sistem Cahya Agro Niaga. ${notes}`,
      },
      invoice: {
        status: 'PAID',
        completionDate: timestamp,
      },
    });

    setOrders(updated);
    showNotice(
      `Konfirmasi penerimaan barang berhasil! Pesanan ${orderIdentifier} otomatis berstatus SELESAI di sistem Admin Penjualan, Gudang, dan Kepala Cabang.`,
      'success'
    );
  };

  // Handler: Batch Baru dari Petugas Gudang
  const handleSaveBatch = (newBatch) => {
    const updated = saveNewBatch(newBatch);
    setBatches(updated);
    showNotice('Batch dan tanggal kedaluwarsa fisik baru berhasil dicatat.', 'success');
  };

  // Handler: Tambah Produk Baru dari Admin Penjualan (Tersimpan ke Database via Prisma - SSOT)
  const handleSaveProduct = async (newProduct) => {
    try {
      const user = currentUser || getStoredUser();
      const token = user?.token || localStorage.getItem('cahya_agro_token') || 'jwt-cahya-agro-admin';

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
      const token = user?.token || localStorage.getItem('cahya_agro_token') || 'jwt-cahya-agro-admin';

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
      const token = user?.token || localStorage.getItem('cahya_agro_token') || 'jwt-cahya-agro-admin';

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
      const token = user?.token || 'jwt-cahya-agro-admin';

      await createCategoryInDb(catData, token);
      const updated = saveNewCategory(catData);
      setCategories(updated);
      showNotice(`Kategori "${catData.name}" berhasil disimpan ke database.`, 'success');
    } catch (err) {
      console.warn('Gagal simpan kategori ke database:', err.message);
      const updated = saveNewCategory(catData);
      setCategories(updated);
      showNotice(`Kategori "${catData.name}" berhasil ditambahkan secara lokal.`, 'info');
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

  const handleUpdateProfile = (updatedUser) => {
    setStoredUser(updatedUser);
    setCurrentUserState(updatedUser);
    showNotice('Profil Anda telah berhasil diperbarui.', 'success');
  };

  const handleUpdateUserAccount = (userId, updates) => {
    const updatedUsers = updateStoredUserAccount(userId, updates);
    setUsersList(updatedUsers);
    setCustomers(getStoredCustomers());

    // Jika yang diubah adalah akun yang sedang aktif login
    if (currentUser && (currentUser.id === userId || String(currentUser.id) === String(userId))) {
      const refreshed = updatedUsers.find((u) => u.id === userId || String(u.id) === String(userId));
      if (refreshed) {
        setCurrentUserState(refreshed);
        setStoredUser(refreshed);
      }
    }
    showNotice('Data akun pengguna berhasil diperbarui.', 'success');
  };

  const handleSaveCustomer = (newCust) => {
    const updated = saveNewCustomer(newCust);
    setCustomers(updated);
    setUsersList(getStoredUsers());
    showNotice(`Data mitra tani "${newCust.fullName}" berhasil ditambahkan.`, 'success');
  };

  const handleUpdateCustomer = (custId, updates) => {
    const updated = updateStoredCustomer(custId, updates);
    setCustomers(updated);
    setUsersList(getStoredUsers());
    showNotice('Data mitra tani berhasil diperbarui.', 'success');
  };

  const handleDeleteCustomer = (custId) => {
    const updated = deleteStoredCustomer(custId);
    setCustomers(updated);
    setUsersList(getStoredUsers());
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

        {/* 3. RIWAYAT PESANAN (KHUSUS PELANGGAN LOGIN) */}
        {currentUser?.role === 'Pelanggan' && activePage === 'orders' && (
          <CustomerOrderHistory
            orders={orders}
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
