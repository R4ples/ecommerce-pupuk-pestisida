/**
 * Centralized Persistent Storage Module
 * Menyimpan data pesanan, batch inventaris, produk, dan profil pengguna
 * secara persisten di browser (localStorage) dan tersinkronisasi antar-role.
 * 
 * Ketika Pelanggan memesan barang:
 * -> Tersimpan otomatis ke shared storage
 * -> Admin Penjualan langsung melihat pesanan baru & invoice baru
 * -> Petugas Gudang langsung melihat pesanan baru di daftar picking
 * -> Kepala Cabang langsung melihat omset & rekapitulasi audit ter-update
 */

const STORAGE_KEYS = {
  ORDERS: 'cahya_agro_orders_v2',
  BATCHES: 'cahya_agro_batches_v2',
  PRODUCTS: 'cahya_agro_products_v2',
  CATEGORIES: 'cahya_agro_categories_v2',
  USERS: 'cahya_agro_users_v2',
  CURRENT_USER: 'cahya_agro_active_user_v2',
  COMPANY_SETTINGS: 'cahya_agro_company_settings_v2',
  CUSTOMERS: 'cahya_agro_customers_v2',
};

// Fallback migrasi transparan dari key lama
const LEGACY_STORAGE_KEYS = {
  ORDERS: 'agro_commerce_orders_v2',
  BATCHES: 'agro_commerce_batches_v2',
  PRODUCTS: 'agro_commerce_products_v2',
  CATEGORIES: 'agro_commerce_categories_v2',
  CURRENT_USER: 'agro_commerce_active_user_v2',
  COMPANY_SETTINGS: 'agro_commerce_company_settings_v2',
  CUSTOMERS: 'agro_commerce_customers_v2',
};

function getRawWithMigration(newKey, legacyKey) {
  let val = localStorage.getItem(newKey);
  if (!val && legacyKey) {
    val = localStorage.getItem(legacyKey);
    if (val) {
      localStorage.setItem(newKey, val);
    }
  }
  return val;
}

// Initial Seed Data untuk Pesanan
const INITIAL_ORDERS = [
  {
    id: 101,
    orderNumber: 'ORD-20261102-88192',
    orderDate: '02/11/2026, 09:15',
    customerName: 'H. Sudirman (Poktan Tani Jaya)',
    recipientName: 'H. Sudirman (Poktan Tani Jaya)',
    customerPhone: '081298457812',
    recipientPhone: '081298457812',
    shippingAddress: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
    shippingCourier: 'Mobil Operasional Kantor Cabang',
    shippingNotes: 'Kebutuhan pemupukan musim tanam I - Poktan Tani Jaya',
    keterangan: 'Kebutuhan pemupukan musim tanam I - Poktan Tani Jaya',
    trackingNumber: 'SJ-OPR-20261102-88192',
    shippedAt: '02/11/2026, 11:30',
    status: 'DIKIRIM',
    paymentStatus: 'PAID',
    paymentMethod: 'BRI_VA',
    totalAmount: 545000,
    shippingCost: 25000,
    grandTotal: 570000,
    items: [
      { id: 1, name: 'Pupuk NPK Phonska Plus 15-15-15 (50 Kg)', qty: 1, price: 360000, packagingSize: '50 Kg', batch: 'BATCH-2025-NPK109', picked: true },
      { id: 2, name: 'Insektisida Prevathon 50 SC (250 ml)', qty: 1, price: 185000, packagingSize: '250 ml', batch: 'BATCH-2024-PV882', picked: true },
    ],
    statusHistory: [
      {
        status: 'MENUNGGU_PEMBAYARAN',
        timestamp: '02/11/2026, 09:15',
        actor: 'Pelanggan: H. Sudirman',
        notes: 'Pesanan dibuat melalui sistem resmi PT Cahya Agro Niaga Tumbuh Indah Kurnia',
      },
      {
        status: 'DIBAYAR',
        timestamp: '02/11/2026, 09:25',
        actor: 'Admin Penjualan / Sistem VA',
        notes: 'Pembayaran tagihan diverifikasi lunas',
      },
      {
        status: 'DIPROSES_GUDANG',
        timestamp: '02/11/2026, 10:00',
        actor: 'Admin Penjualan: ZULKARNAIN',
        notes: 'Diteruskan ke gudang & diterbitkan Surat Jalan SJ-OPR-20261102-88192',
      },
      {
        status: 'DIKIRIM',
        timestamp: '02/11/2026, 11:30',
        actor: 'Admin Penjualan: ZULKARNAIN',
        notes: 'Armada mobil operasional kantor diberangkatkan membawa barang fisik & surat jalan',
      },
    ],
    invoice: {
      number: 'INV-20261102-0045',
      status: 'PAID',
      dueDate: '03/11/2026',
    },
  },
  {
    id: 102,
    orderNumber: 'ORD-20261101-77140',
    orderDate: '01/11/2026, 11:30',
    customerName: 'Bambang Kusuma',
    recipientName: 'Bambang Kusuma',
    customerPhone: '085732194851',
    recipientPhone: '085732194851',
    shippingAddress: 'Kec. Sukamandi, Kab. Subang',
    shippingCourier: 'Mobil Operasional Kantor Cabang',
    shippingNotes: 'Pengiriman ke lokasi kios tani Desa Sukamandi',
    keterangan: 'Pengiriman ke lokasi kios tani Desa Sukamandi',
    trackingNumber: '',
    status: 'DIBAYAR',
    paymentStatus: 'PAID',
    paymentMethod: 'BCA_VA',
    totalAmount: 810000,
    shippingCost: 25000,
    grandTotal: 835000,
    items: [
      { id: 4, name: 'Fungisida Amistartop 325 SC (100 ml)', qty: 6, price: 135000, packagingSize: '100 ml', batch: 'BATCH-2024-AMS041', picked: false },
    ],
    statusHistory: [
      {
        status: 'MENUNGGU_PEMBAYARAN',
        timestamp: '01/11/2026, 11:30',
        actor: 'Pelanggan: Bambang Kusuma',
        notes: 'Pesanan dibuat melalui sistem resmi PT Cahya Agro Niaga Tumbuh Indah Kurnia',
      },
      {
        status: 'DIBAYAR',
        timestamp: '01/11/2026, 11:45',
        actor: 'Admin Penjualan / Sistem VA',
        notes: 'Pembayaran transfer bank terverifikasi',
      },
    ],
    invoice: {
      number: 'INV-20261101-0046',
      status: 'PAID',
      dueDate: '02/11/2026',
    },
  },
];

// Initial Seed Data untuk Batch Gudang
const INITIAL_BATCHES = [
  {
    id: 1,
    productName: 'Insektisida Prevathon 50 SC (250 ml)',
    productType: 'PESTISIDA',
    sku: 'PST-INS-002',
    batchNumber: 'BATCH-2024-PV882',
    currentStock: 48,
    allocatedStock: 8,
    expirationDate: '2026-12-15',
    receivedDate: '2024-12-10',
    location: 'Gudang Utama - Rak B2 (B3 Pestisida Terisolasi)',
    status: 'AVAILABLE',
  },
  {
    id: 2,
    productName: 'Pupuk NPK Phonska Plus 15-15-15 (50 Kg)',
    productType: 'PUPUK',
    sku: 'PPK-NPK-001',
    batchNumber: 'BATCH-2025-NPK109',
    currentStock: 120,
    allocatedStock: 15,
    expirationDate: '2028-06-30',
    receivedDate: '2025-06-01',
    location: 'Gudang Palet A - Blok 1 (Pupuk Karungan)',
    status: 'AVAILABLE',
  },
  {
    id: 3,
    productName: 'Fungisida Amistartop 325 SC (100 ml)',
    productType: 'PESTISIDA',
    sku: 'PST-FNG-004',
    batchNumber: 'BATCH-2024-AMS041',
    currentStock: 19,
    allocatedStock: 0,
    expirationDate: '2026-11-20',
    receivedDate: '2024-11-15',
    location: 'Gudang Utama - Rak B4',
    status: 'AVAILABLE',
  },
  {
    id: 4,
    productName: 'Herbisida Gramoxone 276 SL (1 Liter)',
    productType: 'PESTISIDA',
    sku: 'PST-HRB-005',
    batchNumber: 'BATCH-2025-GRX912',
    currentStock: 65,
    allocatedStock: 5,
    expirationDate: '2027-08-25',
    receivedDate: '2025-08-10',
    location: 'Gudang Utama - Rak B1',
    status: 'AVAILABLE',
  },
];

// Initial Seed Data untuk Produk
const INITIAL_PRODUCTS = [
  {
    id: 1,
    sku: 'PPK-NPK-001',
    name: 'Pupuk NPK Phonska Plus 15-15-15 + Zinc',
    brand: 'Petrokimia Gresik',
    type: 'PUPUK',
    category: 'Pupuk Majemuk Anorganik',
    registrationNumber: 'RI. 01012019488',
    activeIngredient: 'N: 15%, P2O5: 15%, K2O: 15%, Sulfur: 9%, Zinc: 2.000 ppm',
    dosageInstruction: 'Dosis: 250 - 350 Kg/Ha. Taburkan merata saat pemupukan dasar (0-7 HST) dan susulan (21-28 HST).',
    targetPestsOrCrops: 'Padi Sawah, Jagung Hibrida, Bawang Merah, Kedelai.',
    unit: 'Sak',
    packagingSize: '50 Kg',
    price: 360000,
    stock: 45,
    imageUrl: 'https://images.unsplash.com/photo-1585314062604-1a357de8b000?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 2,
    sku: 'PST-INS-002',
    name: 'Insektisida Prevathon 50 SC',
    brand: 'FMC Agricultural Solutions',
    type: 'PESTISIDA',
    category: 'Insektisida Kontak & Lambung',
    registrationNumber: 'RI. 01010120072895',
    activeIngredient: 'Klorantraniliprol (chlorantraniliprole) 50 g/l',
    dosageInstruction: '1.5 - 2.0 ml per liter air. Aplikasi semprot volume tinggi saat populasi ulat instar 1-2 mencapai ambang ekonomi.',
    targetPestsOrCrops: 'Penggerek Batang Padi, Ulat Grayak pada Cabai dan Jagung.',
    safetyClassification: 'Kelas IV - Relatif Aman Terhadap Predator Alami',
    unit: 'Botol',
    packagingSize: '250 ml',
    price: 185000,
    stock: 28,
    imageUrl: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 3,
    sku: 'PPK-ORG-003',
    name: 'Pupuk Hayati Cair Petroganik Max Bio',
    brand: 'Petro Bio Solution',
    type: 'PUPUK',
    category: 'Pupuk Organik Hayati',
    registrationNumber: 'RI. 02022020150',
    activeIngredient: 'Mikroba Pelarut Fosfat (Bacillus sp.), Penambat N (Azotobacter sp.) C-Organik > 15%',
    dosageInstruction: '3 - 5 ml per liter air. Kocorkan pada lubang tanam tiap 10-14 hari sekali guna restorasi kesuburan biologi tanah.',
    targetPestsOrCrops: 'Hortikultura Buah (Melon, Semangka), Sayuran Daun, Palawija.',
    unit: 'Jerigen',
    packagingSize: '5 Liter',
    price: 125000,
    stock: 60,
    imageUrl: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 4,
    sku: 'PST-FNG-004',
    name: 'Fungisida Amistartop 325 SC',
    brand: 'Syngenta',
    type: 'PESTISIDA',
    category: 'Fungisida Sistemik & ZPT',
    registrationNumber: 'RI. 01020120052228',
    activeIngredient: 'Azoksistrobin 200 g/l + Difenokonazol 125 g/l',
    dosageInstruction: '0.5 - 1.0 ml per liter air. Disemprotkan preventif sebelum serangan bercak daun atau hawar pelepah meluas.',
    targetPestsOrCrops: 'Penyakit Hawar Daun, Blas Padi, Antraknosa Cabai.',
    safetyClassification: 'Kelas III - Cukup Berbahaya (Wajib APD Lengkap)',
    unit: 'Botol',
    packagingSize: '100 ml',
    price: 135000,
    stock: 19,
    imageUrl: 'https://images.unsplash.com/photo-1597916829826-02e5bb4a54e0?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 5,
    sku: 'PST-HRB-005',
    name: 'Herbisida Gramoxone 276 SL',
    brand: 'Syngenta Crop Protection',
    type: 'PESTISIDA',
    category: 'Herbisida Kontak Purna Tumbuh',
    registrationNumber: 'RI. 010301197416',
    activeIngredient: 'Parakuat Diklorida 276 g/l (setara ion parakuat 200 g/l)',
    dosageInstruction: '1.5 - 2.5 liter/Ha (15-20 ml per tangki 16L). Hindari terkena bagian hijau tanaman pokok.',
    targetPestsOrCrops: 'Gulma berdaun lebar dan sempit pada lahan tanpa tanaman (TOT).',
    safetyClassification: 'Kelas I B - Sangat Berbahaya (Terbatas)',
    unit: 'Botol',
    packagingSize: '1 Liter',
    price: 95000,
    stock: 34,
    imageUrl: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80',
  },
];

// 1. ORDERS STORAGE FUNCTIONS
export const getStoredOrders = () => {
  try {
    const raw = getRawWithMigration(STORAGE_KEYS.ORDERS, LEGACY_STORAGE_KEYS.ORDERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_ORDERS;
  }
};

export const saveNewOrder = (orderData) => {
  try {
    const currentOrders = getStoredOrders();
    const timestamp = orderData.orderDate || new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const initialHistory = orderData.statusHistory || [
      {
        status: orderData.status || 'MENUNGGU_PEMBAYARAN',
        timestamp,
        actor: `Pelanggan: ${orderData.recipientName || orderData.customerName || 'Petani'}`,
        notes: 'Pesanan baru dibuat dan menunggu pembayaran',
      },
    ];

    const orderWithHistory = {
      ...orderData,
      statusHistory: initialHistory,
    };

    const updated = [orderWithHistory, ...currentOrders];
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Error saving order to localStorage', e);
    return [];
  }
};

export const updateStoredOrder = (orderId, updates) => {
  try {
    const currentOrders = getStoredOrders();
    const updated = currentOrders.map((ord) => {
      if (ord.id === orderId || ord.orderNumber === orderId) {
        const existingHistory = Array.isArray(ord.statusHistory) ? ord.statusHistory : [];
        let newHistory = existingHistory;

        // Auto-assign shippedAt & Surat Jalan jika beralih ke DIKIRIM dan belum terisi
        const extraUpdates = {};
        if (updates.status === 'DIKIRIM') {
          const timestamp = new Date().toLocaleString('id-ID', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });

          if (!ord.shippedAt && !updates.shippedAt) {
            extraUpdates.shippedAt = timestamp;
          }
          if (!ord.trackingNumber && !updates.trackingNumber) {
            const cleanNum = (ord.orderNumber || '').replace(/[^0-9]/g, '').slice(-5);
            extraUpdates.trackingNumber = `SJ-OPR-20261103-${cleanNum || '8819'}`;
          }
          if (!ord.shippingCourier && !updates.shippingCourier) {
            extraUpdates.shippingCourier = 'Mobil Operasional Kantor Cabang';
          }
        }

        if (updates.statusHistoryEntry) {
          newHistory = [...existingHistory, updates.statusHistoryEntry];
        } else if (updates.status && updates.status !== ord.status) {
          const timestamp = new Date().toLocaleString('id-ID', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });
          newHistory = [
            ...existingHistory,
            {
              status: updates.status,
              timestamp,
              actor: updates.actor || 'Sistem',
              notes: updates.notes || `Status pesanan diubah menjadi ${updates.status}`,
            },
          ];
        }

        const { statusHistoryEntry, actor, notes, ...otherUpdates } = updates;
        return {
          ...ord,
          ...extraUpdates,
          ...otherUpdates,
          statusHistory: newHistory,
        };
      }
      return ord;
    });
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Error updating order in localStorage', e);
    return [];
  }
};

// 2. BATCHES STORAGE FUNCTIONS
export const getStoredBatches = () => {
  try {
    const raw = getRawWithMigration(STORAGE_KEYS.BATCHES, LEGACY_STORAGE_KEYS.BATCHES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(INITIAL_BATCHES));
      return INITIAL_BATCHES;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_BATCHES;
  }
};

export const saveNewBatch = (batchData) => {
  try {
    const currentBatches = getStoredBatches();
    const updated = [batchData, ...currentBatches];
    localStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(updated));
    return updated;
  } catch (e) {
    return [];
  }
};

// 3. PRODUCTS STORAGE FUNCTIONS (Cache Lokal untuk Akselerasi Awal, DB adalah SSOT)
export const getStoredProducts = () => {
  try {
    const raw = getRawWithMigration(STORAGE_KEYS.PRODUCTS, LEGACY_STORAGE_KEYS.PRODUCTS);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
};

export const saveNewProduct = (productData) => {
  try {
    const currentProducts = getStoredProducts();
    const newId = productData.id || Date.now();
    const productWithId = {
      ...productData,
      id: newId,
      stock: Number(productData.stock || 0),
      price: Number(productData.price || 0),
      imageUrl: productData.imageUrl || 'https://images.unsplash.com/photo-1592417817098-8f3d6ef171bb?auto=format&fit=crop&w=600&q=80',
    };
    const filtered = currentProducts.filter(
      (p) => p.id !== newId && String(p.id) !== String(newId) && p.sku !== productData.sku
    );
    const updated = [productWithId, ...filtered];
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
    return updated;
  } catch (e) {
    return [];
  }
};

export const updateStoredProduct = (productId, updates) => {
  try {
    const currentProducts = getStoredProducts();
    const updated = currentProducts.map((p) => {
      if (p.id === productId || String(p.id) === String(productId) || p.sku === productId) {
        return {
          ...p,
          ...updates,
          price: updates.price !== undefined ? Number(updates.price) : p.price,
          stock: updates.stock !== undefined ? Number(updates.stock) : p.stock,
        };
      }
      return p;
    });
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Error updating product in localStorage', e);
    return [];
  }
};

export const deleteStoredProduct = (productId) => {
  try {
    const currentProducts = getStoredProducts();
    const updated = currentProducts.filter(
      (p) => p.id !== productId && String(p.id) !== String(productId) && p.sku !== productId
    );
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Error deleting product from localStorage', e);
    return [];
  }
};

// 3.1 CATEGORIES STORAGE FUNCTIONS
export const INITIAL_CATEGORIES = [
  { id: 'cat-1', name: 'Pupuk Majemuk Anorganik', type: 'PUPUK' },
  { id: 'cat-2', name: 'Pupuk Organik Hayati', type: 'PUPUK' },
  { id: 'cat-3', name: 'Pupuk Tunggal Nitrogen', type: 'PUPUK' },
  { id: 'cat-4', name: 'Insektisida Kontak & Lambung', type: 'PESTISIDA' },
  { id: 'cat-5', name: 'Fungisida Sistemik', type: 'PESTISIDA' },
  { id: 'cat-6', name: 'Herbisida Non-Selektif', type: 'PESTISIDA' },
];

export const getStoredCategories = () => {
  try {
    const raw = getRawWithMigration(STORAGE_KEYS.CATEGORIES, LEGACY_STORAGE_KEYS.CATEGORIES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_CATEGORIES));
      return INITIAL_CATEGORIES;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_CATEGORIES;
  }
};

export const saveNewCategory = (catData) => {
  try {
    const current = getStoredCategories();
    const newCategory = {
      id: `cat-${Date.now()}`,
      name: catData.name,
      type: catData.type || 'PUPUK',
      description: catData.description || '',
    };
    const updated = [...current, newCategory];
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Error saving category to localStorage', e);
    return [];
  }
};

// 4. USER ACCOUNTS & AUTH STORAGE FUNCTIONS (DATABASE USER RESMI)
export const INITIAL_USERS = [
  {
    id: 1,
    email: 'petani.subur@gmail.com',
    password: 'rahasia123',
    fullName: 'H. Sudirman',
    role: 'Pelanggan',
    groupName: 'Poktan Tani Jaya',
    phoneNumber: '081298457812',
    address: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
    city: 'Jambi',
    primaryCommodity: 'Padi Sawah & Jagung Hibrida',
    landArea: '4.5 Ha',
    status: 'VERIFIED',
    createdAt: '01/01/2025, 08:00',
  },
  {
    id: 2,
    email: 'admin.sales@cahyaagroniaga.com',
    password: 'admin123',
    fullName: 'ZULKARNAIN',
    role: 'Admin_Penjualan',
    groupName: 'Kantor Pemasaran & Logistik Wilayah Jambi',
    phoneNumber: '081399881122',
    address: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
    city: 'Jambi',
    status: 'VERIFIED',
    createdAt: '01/01/2025, 08:00',
  },
  {
    id: 3,
    email: 'gudang.pupuk@cahyaagroniaga.com',
    password: 'gudang123',
    fullName: 'BURDIANSYAH PAUZI',
    role: 'Petugas_Gudang',
    groupName: 'Divisi Pergudangan FEFO & Mutasi B3 Jambi',
    phoneNumber: '087812398451',
    address: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
    city: 'Jambi',
    status: 'VERIFIED',
    createdAt: '01/01/2025, 08:00',
  },
  {
    id: 4,
    email: 'kepala.cabang@cahyaagroniaga.com',
    password: 'pimpinan123',
    fullName: 'M KURDANI FAUZI',
    role: 'Kepala_Cabang',
    groupName: 'Pimpinan Eksekutif Kantor Cabang Jambi',
    phoneNumber: '081198765432',
    address: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
    city: 'Jambi',
    status: 'VERIFIED',
    createdAt: '01/01/2025, 08:00',
  },
];

export const getStoredUsers = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    const parsed = JSON.parse(raw);
    let needsUpdate = false;

    // Migrasi otomatis nama, alamat kantor & kota wilayah kerja ke Jambi
    parsed.forEach((u) => {
      if (u.email === 'admin.sales@cahyaagroniaga.com' && u.fullName !== 'ZULKARNAIN') {
        u.fullName = 'ZULKARNAIN';
        needsUpdate = true;
      }
      if (u.email === 'gudang.pupuk@cahyaagroniaga.com' && u.fullName !== 'BURDIANSYAH PAUZI') {
        u.fullName = 'BURDIANSYAH PAUZI';
        needsUpdate = true;
      }
      if (u.email === 'kepala.cabang@cahyaagroniaga.com' && u.fullName !== 'M KURDANI FAUZI') {
        u.fullName = 'M KURDANI FAUZI';
        needsUpdate = true;
      }
      if (u.city !== 'Jambi') {
        u.city = 'Jambi';
        needsUpdate = true;
      }
      if (!u.address || u.address.includes('Karawang') || u.address.includes('Bandung')) {
        u.address = 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi';
        needsUpdate = true;
      }
    });

    const existingEmails = new Set(parsed.map((u) => (u.email || '').toLowerCase().trim()));
    for (const initUser of INITIAL_USERS) {
      if (!existingEmails.has(initUser.email.toLowerCase())) {
        parsed.push(initUser);
        needsUpdate = true;
      }
    }
    if (needsUpdate) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(parsed));
    }
    return parsed;
  } catch (e) {
    return INITIAL_USERS;
  }
};

export const findUserByEmail = (email) => {
  const users = getStoredUsers();
  const cleanEmail = (email || '').toLowerCase().trim();
  return users.find((u) => (u.email || '').toLowerCase().trim() === cleanEmail);
};

export const saveNewUser = (userData) => {
  try {
    const users = getStoredUsers();
    const cleanEmail = (userData.email || '').toLowerCase().trim();

    if (!cleanEmail) {
      return { success: false, message: 'Alamat email wajib diisi!' };
    }

    if (users.some((u) => (u.email || '').toLowerCase().trim() === cleanEmail)) {
      return { 
        success: false, 
        message: 'Alamat email sudah terdaftar dalam sistem. Silakan gunakan email lain atau langsung masuk ke akun Anda.' 
      };
    }

    const newUser = {
      id: Date.now(),
      email: cleanEmail,
      password: userData.password,
      fullName: (userData.fullName || '').trim(),
      role: userData.role || 'Pelanggan',
      groupName: (userData.groupName || '').trim() || 'Mitra Mandiri',
      phoneNumber: (userData.phoneNumber || '').trim(),
      address: (userData.address || '').trim(),
      city: (userData.city || '').trim(),
      primaryCommodity: userData.primaryCommodity || 'Tanaman Pangan & Hortikultura',
      landArea: userData.landArea || '1.0 Ha',
      status: 'VERIFIED',
      createdAt: new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const updated = [newUser, ...users];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));

    // Sinkronisasi otomatis ke master data Pelanggan / Poktan Admin Penjualan
    try {
      const currentCustomers = getStoredCustomers();
      const newCust = {
        id: newUser.id,
        fullName: newUser.fullName,
        groupName: newUser.groupName,
        email: newUser.email,
        phone: newUser.phoneNumber,
        city: newUser.city,
        status: newUser.status || 'VERIFIED',
        totalPurchases: 0,
        landArea: newUser.landArea,
        primaryCommodity: newUser.primaryCommodity,
        joinDate: new Date().toLocaleDateString('id-ID'),
      };
      
      const filtered = currentCustomers.filter(
        (c) => (c.email || '').toLowerCase().trim() !== cleanEmail && c.id !== newUser.id
      );
      saveStoredCustomers([newCust, ...filtered]);
    } catch (err) {
      console.error('Error auto-syncing customer during registration:', err);
    }

    return {
      success: true,
      user: newUser,
      message: 'Registrasi akun berhasil! Silakan masuk menggunakan email dan kata sandi Anda.'
    };
  } catch (e) {
    return {
      success: false,
      message: 'Gagal menyimpan data pendaftaran: ' + e.message
    };
  }
};

export const authenticateUser = (email, password) => {
  const users = getStoredUsers();
  const cleanEmail = (email || '').toLowerCase().trim();
  const user = users.find((u) => (u.email || '').toLowerCase().trim() === cleanEmail);

  if (!user) {
    return {
      success: false,
      message: 'Alamat email tidak terdaftar dalam sistem. Silakan periksa kembali atau buat akun baru di menu Registrasi.'
    };
  }

  // Pengecekan status akun aktif / non-aktif (Kebijakan Kepala Cabang)
  if (user.status === 'NONAKTIF' || user.status === 'INACTIVE') {
    return {
      success: false,
      message: 'Akun Anda berstatus NON-AKTIF atas instruksi Kepala Cabang. Silakan hubungi pimpinan kantor cabang untuk permohonan reaktivasi akun.'
    };
  }

  if (user.password !== password) {
    return {
      success: false,
      message: 'Kata sandi yang Anda masukkan salah. Silakan periksa kembali huruf besar dan kecil.'
    };
  }

  return {
    success: true,
    authData: {
      token: 'jwt-cahya-agro-' + Date.now(),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        address: user.address,
        phoneNumber: user.phoneNumber,
        city: user.city,
        groupName: user.groupName,
        primaryCommodity: user.primaryCommodity,
        landArea: user.landArea,
        status: user.status || 'VERIFIED',
      }
    }
  };
};

export const updateStoredUserAccount = (userId, updates) => {
  try {
    const users = getStoredUsers();
    const updated = users.map((u) => {
      if (u.id === userId || String(u.id) === String(userId) || (u.email && updates.email && u.email.toLowerCase() === updates.email.toLowerCase())) {
        return { ...u, ...updates };
      }
      return u;
    });
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));

    // Sinkronisasi session aktif jika user yang diedit sedang login
    const activeUser = getStoredUser();
    if (activeUser && (activeUser.id === userId || String(activeUser.id) === String(userId) || (activeUser.email && updates.email && activeUser.email.toLowerCase() === updates.email.toLowerCase()))) {
      setStoredUser({ ...activeUser, ...updates });
    }

    // Sinkronisasi ke master data Pelanggan (CUSTOMERS) jika akun yang diedit adalah pelanggan
    try {
      const customers = getStoredCustomers();
      const updatedCust = customers.map((c) => {
        if (c.id === userId || String(c.id) === String(userId) || (c.email && updates.email && c.email.toLowerCase() === updates.email.toLowerCase())) {
          return {
            ...c,
            fullName: updates.fullName || c.fullName,
            groupName: updates.groupName || c.groupName,
            phone: updates.phoneNumber || updates.phone || c.phone,
            city: updates.city || c.city,
            status: updates.status || c.status,
          };
        }
        return c;
      });
      saveStoredCustomers(updatedCust);
    } catch (e) {}

    return updated;
  } catch (e) {
    console.error('Error updating user account:', e);
    return getStoredUsers();
  }
};

export const getStoredUser = () => {
  try {
    const raw = getRawWithMigration(STORAGE_KEYS.CURRENT_USER, LEGACY_STORAGE_KEYS.CURRENT_USER);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
};

export const setStoredUser = (user) => {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } catch (e) {}
};

export const clearStoredUser = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(LEGACY_STORAGE_KEYS.CURRENT_USER);
  } catch (e) {}
};

// 5. INITIAL CUSTOMERS SEED DATA
export const INITIAL_CUSTOMERS = [
  {
    id: 1,
    fullName: 'H. Sudirman',
    groupName: 'Poktan Tani Jaya',
    email: 'petani.subur@gmail.com',
    phone: '081298457812',
    city: 'Jambi',
    status: 'VERIFIED',
    totalPurchases: 25400000,
    landArea: '4.5 Ha',
    primaryCommodity: 'Padi Sawah & Jagung',
    joinDate: '15/01/2025',
  },
  {
    id: 2,
    fullName: 'Bambang Kusuma',
    groupName: 'Mandiri Sejahtera',
    email: 'bambang.k@gmail.com',
    phone: '085732194851',
    city: 'Jambi',
    status: 'VERIFIED',
    totalPurchases: 18200000,
    landArea: '3.2 Ha',
    primaryCommodity: 'Hortikultura & Cabai',
    joinDate: '03/03/2025',
  },
  {
    id: 3,
    fullName: 'Kelompok Tani Makmur Subur',
    groupName: 'Poktan Makmur Subur',
    email: 'poktan.makmur@gmail.com',
    phone: '081390882143',
    city: 'Jambi',
    status: 'VERIFIED',
    totalPurchases: 32600000,
    landArea: '8.0 Ha',
    primaryCommodity: 'Padi Organik & Palawija',
    joinDate: '12/10/2024',
  },
  {
    id: 4,
    fullName: 'Drs. H. Mulyadi',
    groupName: 'Gapoktan Harapan Mulya',
    email: 'gapoktan.mulyadi@gmail.com',
    phone: '081287654321',
    city: 'Jambi',
    status: 'VERIFIED',
    totalPurchases: 45000000,
    landArea: '12.0 Ha',
    primaryCommodity: 'Padi Ciherang & Inpari',
    joinDate: '20/08/2024',
  },
];

export const getStoredCustomers = () => {
  try {
    const raw = getRawWithMigration(STORAGE_KEYS.CUSTOMERS, LEGACY_STORAGE_KEYS.CUSTOMERS);
    let customers = raw ? JSON.parse(raw) : [...INITIAL_CUSTOMERS];

    // Sinkronisasi otomatis: Pastikan semua user yang terdaftar dengan role 'Pelanggan'
    // selalu ada di database master pelanggan Admin dan Kepala Cabang!
    try {
      const rawUsers = localStorage.getItem(STORAGE_KEYS.USERS);
      const users = rawUsers ? JSON.parse(rawUsers) : INITIAL_USERS;
      const existingEmails = new Set(customers.map((c) => (c.email || '').toLowerCase().trim()));
      let hasNew = false;

      users.forEach((u) => {
        const email = (u.email || '').toLowerCase().trim();
        if ((u.role === 'Pelanggan' || !u.role) && email && !existingEmails.has(email)) {
          customers.unshift({
            id: u.id,
            fullName: u.fullName || 'Mitra Petani',
            groupName: u.groupName || 'Mitra Mandiri',
            email: u.email,
            phone: u.phoneNumber || '-',
            city: u.city || 'Jambi',
            status: u.status || 'VERIFIED',
            totalPurchases: 0,
            landArea: u.landArea || '1.0 Ha',
            primaryCommodity: u.primaryCommodity || 'Padi Sawah & Palawija',
            joinDate: u.createdAt ? u.createdAt.split(',')[0] : new Date().toLocaleDateString('id-ID'),
          });
          existingEmails.add(email);
          hasNew = true;
        }
      });

      if (hasNew || !raw) {
        localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
      }
    } catch (err) {
      console.error('Error syncing customers from users:', err);
    }

    return customers;
  } catch (e) {
    return INITIAL_CUSTOMERS;
  }
};

export const saveStoredCustomers = (customers) => {
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
    return customers;
  } catch (e) {
    console.error('Error saving customers to localStorage', e);
    return [];
  }
};

export const saveNewCustomer = (customerData) => {
  try {
    const current = getStoredCustomers();
    const newCust = {
      id: customerData.id || Date.now(),
      fullName: (customerData.fullName || '').trim(),
      groupName: (customerData.groupName || '').trim() || 'Mitra Mandiri',
      email: (customerData.email || '').trim().toLowerCase(),
      phone: (customerData.phone || customerData.phoneNumber || '').trim(),
      city: (customerData.city || '').trim() || 'Jambi',
      status: customerData.status || 'VERIFIED',
      totalPurchases: customerData.totalPurchases || 0,
      landArea: customerData.landArea || '1.0 Ha',
      primaryCommodity: customerData.primaryCommodity || 'Tanaman Pangan',
      joinDate: customerData.joinDate || new Date().toLocaleDateString('id-ID'),
    };
    const updated = [newCust, ...current];
    saveStoredCustomers(updated);
    return updated;
  } catch (e) {
    console.error('Error saving new customer', e);
    return getStoredCustomers();
  }
};

export const updateStoredCustomer = (customerId, updates) => {
  try {
    const current = getStoredCustomers();
    const updated = current.map((c) => {
      if (c.id === customerId || String(c.id) === String(customerId)) {
        return { ...c, ...updates };
      }
      return c;
    });
    saveStoredCustomers(updated);
    return updated;
  } catch (e) {
    console.error('Error updating customer', e);
    return getStoredCustomers();
  }
};

export const deleteStoredCustomer = (customerId) => {
  try {
    const current = getStoredCustomers();
    const updated = current.filter((c) => c.id !== customerId && String(c.id) !== String(customerId));
    saveStoredCustomers(updated);
    return updated;
  } catch (e) {
    console.error('Error deleting customer', e);
    return getStoredCustomers();
  }
};

// 6. INITIAL COMPANY SETTINGS SEED DATA
export const INITIAL_COMPANY_SETTINGS = {
  name: 'PT Cahya Agro Niaga Tumbuh Indah Kurnia',
  shortName: 'Cahya Agro Niaga',
  tagline: 'Distributor Resmi Pupuk & Pestisida Bersertifikasi Kementan RI',
  headline: 'Solusi Sarana Produksi Pertanian Terpadu, Resmi & Berkelanjutan',
  subheadline: 'Mitra strategis petani, gabungan kelompok tani (Gapoktan), kios resmi, dan perkebunan dalam menyediakan pupuk berkualitas SNI dan pestisida terdaftar Kementerian Pertanian RI dengan jaminan keaslian serta rantai pasok terintegrasi.',
  aboutDescription: 'PT Cahya Agro Niaga Tumbuh Indah Kurnia didirikan sebagai pusat distribusi sarana produksi pertanian (Saprodi) terpadu yang memadukan teknologi rantai pasok modern, kepatuhan regulasi distribusi B3 (Bahan Berbahaya & Beracun), sistem tata kelola pergudangan FEFO bersertifikasi, serta armada distribusi operasional khusus untuk menjamin kepastian pasokan bagi petani Indonesia.',
  vision: 'Menjadi perusahaan distribusi sarana produksi pertanian dan rantai pasok agrikultur terpercaya nomor 1 di Indonesia yang menjamin ketersediaan pupuk dan pestisida resmi, berkualitas, ramah lingkungan, serta berkontribusi nyata pada kedaulatan pangan nasional.',
  missions: [
    'Menjamin 100% keaslian dan mutu pupuk bersertifikat SNI serta pestisida berizin resmi Kementerian Pertanian RI.',
    'Menerapkan tata kelola pergudangan berstandar tinggi dengan audit First-Expired, First-Out (FEFO) dan kepatuhan K3 keselamatan B3.',
    'Menyediakan layanan pengiriman langsung ke lokasi menggunakan armada mobil operasional khusus berizin angkut bahan agrokimia.',
    'Memberikan pendampingan teknis rekomendasi takaran dosis presisi serta konsultasi agronomi guna mencegah resistensi hama.',
    'Mengembangkan ekosistem digital pertanian yang transparan, akuntabel, dan memudahkan transaksi multi-role dari petani hingga manajemen cabang.',
  ],
  bankAccounts: [
    { bank: 'BCA', noRek: '8575468043', an: 'PT Cahya Agro Niaga Tumbuh Indah Kurnia' },
  ],
  legal: {
    nib: '0220108920192 (KBLI 46691 - Perdagangan Besar Pupuk & Produk Agrokimia)',
    npwp: '01.892.456.3-412.000 (PKP Terdaftar Ditjen Pajak)',
    kementanLicense: 'Kepmentan RI No. 448/Kpts/SR.320/M/08/2024',
    warehouseSafety: 'Standar K3 Pergudangan Pestisida & Agrokimia Bersertifikat No. WHS-B3-2025',
  },
  contact: {
    address: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
    phone: '(0267) 845-9921',
    whatsapp: '0812-3456-7890',
    email: 'layanan@cahyaagroniaga.co.id',
    operatingHours: 'Senin - Sabtu: 07.30 - 17.00 WIB (Gudang & Pengiriman)',
  },
  management: {
    branchManagerName: 'M KURDANI FAUZI',
    branchManagerNip: '19780415 200312 1 004',
    branchCity: 'Jambi',
    monthlyTargetRevenue: 350000000,
  },
};

export const getStoredCompanySettings = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COMPANY_SETTINGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.COMPANY_SETTINGS, JSON.stringify(INITIAL_COMPANY_SETTINGS));
      return INITIAL_COMPANY_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    let companySettingsChanged = false;

    // Auto-update if legacy company name or e-commerce wording exists in cache
    if (parsed.name && (parsed.name.toLowerCase().includes('agro commerce') || parsed.name.toLowerCase().includes('pasific'))) {
      parsed.name = INITIAL_COMPANY_SETTINGS.name;
      parsed.shortName = INITIAL_COMPANY_SETTINGS.shortName;
      if (parsed.aboutDescription?.includes('Agro Commerce')) {
        parsed.aboutDescription = parsed.aboutDescription.replace(/PT Agro Commerce Nusantara/g, INITIAL_COMPANY_SETTINGS.name);
      }
      companySettingsChanged = true;
    }
    if (parsed.vision?.includes('e-commerce')) {
      parsed.vision = parsed.vision.replace(/platform e-commerce agrikultur/g, 'rantai pasok agrikultur');
      companySettingsChanged = true;
    }

    // Auto-update legacy branch manager and office address to Jambi
    if (parsed.management) {
      if (!parsed.management.branchManagerName || 
          parsed.management.branchManagerName.includes('Bambang') || 
          parsed.management.branchManagerName.includes('Gunawan') ||
          parsed.management.branchManagerName.includes('Wibisono')) {
        parsed.management.branchManagerName = 'M KURDANI FAUZI';
        companySettingsChanged = true;
      }
      if (!parsed.management.branchCity || parsed.management.branchCity.includes('Karawang') || parsed.management.branchCity.includes('Bandung')) {
        parsed.management.branchCity = 'Jambi';
        companySettingsChanged = true;
      }
    } else {
      parsed.management = { ...INITIAL_COMPANY_SETTINGS.management };
      companySettingsChanged = true;
    }

    if (parsed.contact) {
      if (!parsed.contact.address || parsed.contact.address.includes('Karawang') || parsed.contact.address.includes('Kawasan Pergudangan')) {
        parsed.contact.address = 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi';
        companySettingsChanged = true;
      }
    } else {
      parsed.contact = { ...INITIAL_COMPANY_SETTINGS.contact };
      companySettingsChanged = true;
    }

    if (companySettingsChanged) {
      localStorage.setItem(STORAGE_KEYS.COMPANY_SETTINGS, JSON.stringify(parsed));
    }

    // Ensure only BCA 8575468043 is kept as the active company bank account
    parsed.bankAccounts = [{ bank: 'BCA', noRek: '8575468043', an: 'PT Cahya Agro Niaga Tumbuh Indah Kurnia' }];
    return {
      ...INITIAL_COMPANY_SETTINGS,
      ...parsed,
      legal: { ...INITIAL_COMPANY_SETTINGS.legal, ...(parsed.legal || {}) },
      contact: { ...INITIAL_COMPANY_SETTINGS.contact, ...(parsed.contact || {}) },
      management: { ...INITIAL_COMPANY_SETTINGS.management, ...(parsed.management || {}) },
      bankAccounts: parsed.bankAccounts || INITIAL_COMPANY_SETTINGS.bankAccounts,
      missions: Array.isArray(parsed.missions) && parsed.missions.length > 0 ? parsed.missions : INITIAL_COMPANY_SETTINGS.missions,
    };
  } catch (e) {
    return INITIAL_COMPANY_SETTINGS;
  }
};

export const saveCompanySettings = (newSettings) => {
  try {
    localStorage.setItem(STORAGE_KEYS.COMPANY_SETTINGS, JSON.stringify(newSettings));
    return newSettings;
  } catch (e) {
    console.error('Error saving company settings to localStorage', e);
    return INITIAL_COMPANY_SETTINGS;
  }
};
