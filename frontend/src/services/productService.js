/**
 * Service Komunikasi API Database Produk & Kategori
 * Menghubungkan Frontend secara langsung ke Backend Express & SQLite Database (Prisma)
 * Bertindak sebagai perantara ke Single Source of Truth (Database).
 */

const getPrimaryBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  // Di mode produksi (Vercel), gunakan /api
  if (import.meta.env.PROD) {
    return '/api';
  }
  // Di mode dev, Vite mem-proxy /api ke backend http://localhost:5000
  // Kita coba /api terlebih dahulu, jika gagal fallback ke http://localhost:5000/api
  return '/api';
};

const FALLBACK_DEV_URL = 'http://localhost:5000/api';

const getAuthHeaders = (token) => {
  const finalToken = token || localStorage.getItem('cahya_agro_token');
  const headers = {
    'Content-Type': 'application/json',
  };
  if (finalToken) {
    headers['Authorization'] = `Bearer ${finalToken}`;
  }
  return headers;
};

/**
 * Universal resilient fetcher yang mendukung fallback URL dan no-cache header
 */
const safeFetch = async (endpoint, options = {}) => {
  const primaryUrl = `${getPrimaryBaseUrl()}${endpoint}`;
  const defaultHeaders = {
    'Accept': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    ...(options.headers || {}),
  };

  try {
    const res = await fetch(primaryUrl, {
      ...options,
      headers: defaultHeaders,
    });
    return res;
  } catch (err) {
    // Jika di development dan request /api gagal (misal proxy belum jalan), coba direct localhost:5000
    if (!import.meta.env.PROD && !import.meta.env.VITE_API_URL && getPrimaryBaseUrl() === '/api') {
      try {
        const fallbackUrl = `${FALLBACK_DEV_URL}${endpoint}`;
        const fallbackRes = await fetch(fallbackUrl, {
          ...options,
          headers: defaultHeaders,
        });
        return fallbackRes;
      } catch (fallbackErr) {
        throw err;
      }
    }
    throw err;
  }
};

/**
 * Mekanisme Sinkronisasi Antar-Tab (Cross-Tab Synchronization)
 */
const syncChannel = typeof BroadcastChannel !== 'undefined'
  ? new BroadcastChannel('cahya_agro_product_sync')
  : null;

export const broadcastProductChange = (action, data = null) => {
  try {
    if (syncChannel) {
      syncChannel.postMessage({
        type: 'PRODUCT_MUTATION',
        action,
        data,
        timestamp: Date.now(),
      });
    }
    // Storage event fallback untuk tab di browser lain atau konteks terisolasi
    localStorage.setItem('cahya_agro_product_ping', String(Date.now()));
  } catch (e) {
    // Abaikan jika browser tidak mengizinkan
  }
};

/**
 * 1. Mengambil seluruh data produk dari Database (SSOT)
 */
export const fetchProductsFromDb = async () => {
  try {
    const response = await safeFetch('/products?limit=100', {
      method: 'GET',
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.message || `HTTP error! status: ${response.status}`);
    }

    if (data?.success && data?.data && Array.isArray(data.data.products)) {
      return data.data.products;
    }
    return [];
  } catch (error) {
    console.error('[productService] Gagal fetch dari API database:', error.message);
    throw error;
  }
};

/**
 * 2. Menyimpan Produk Baru ke Database (Create Product via Prisma)
 */
export const createProductInDb = async (productData, token) => {
  try {
    const payload = {
      sku: productData.sku,
      name: productData.name,
      brand: productData.brand || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia',
      type: (productData.type || 'PUPUK').toUpperCase(),
      category: productData.category || (productData.type === 'PUPUK' ? 'Pupuk Majemuk Anorganik' : 'Insektisida Kontak & Lambung'),
      categoryId: productData.categoryId ? Number(productData.categoryId) : undefined,
      registrationNumber: productData.registrationNumber || productData.regNo,
      price: Number(productData.price),
      stock: Number(productData.stock || 0),
      unit: productData.unit || (productData.type === 'PUPUK' ? 'Sak' : 'Botol'),
      packagingSize: productData.packagingSize || (productData.type === 'PUPUK' ? '50 Kg' : '250 ml'),
      activeIngredient: productData.activeIngredient || '-',
      dosageInstruction: productData.dosageInstruction || '-',
      targetPestsOrCrops: productData.targetPestsOrCrops || null,
      safetyClassification: productData.safetyClassification || null,
      imageUrl: productData.imageUrl || '',
      description: productData.description || null,
    };

    const response = await safeFetch('/products', {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || `Gagal menyimpan ke database (HTTP ${response.status})`);
    }

    return result;
  } catch (error) {
    console.error('[productService] Error createProductInDb:', error);
    throw error;
  }
};

/**
 * 3. Memperbarui Data Produk di Database (Update Product via Prisma)
 */
export const updateProductInDb = async (productId, updates, token) => {
  try {
    const payload = {
      ...updates,
      price: updates.price !== undefined ? Number(updates.price) : undefined,
      stock: updates.stock !== undefined ? Number(updates.stock) : undefined,
      type: updates.type ? updates.type.toUpperCase() : undefined,
      category: updates.category,
    };

    const response = await safeFetch(`/products/${productId}`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || `Gagal update di database (HTTP ${response.status})`);
    }

    return result;
  } catch (error) {
    console.error('[productService] Error updateProductInDb:', error);
    throw error;
  }
};

/**
 * 4. Menghapus Produk dari Database (Delete Product via Prisma)
 */
export const deleteProductFromDb = async (productId, token) => {
  try {
    const response = await safeFetch(`/products/${productId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || `Gagal menghapus dari database (HTTP ${response.status})`);
    }

    return result;
  } catch (error) {
    console.error('[productService] Error deleteProductFromDb:', error);
    throw error;
  }
};

/**
 * 5. Mengambil Kategori dari Database
 */
export const fetchCategoriesFromDb = async () => {
  try {
    const response = await safeFetch('/products/categories', {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    if (data.success && Array.isArray(data.data)) {
      return data.data;
    }
    return [];
  } catch (error) {
    console.warn('[productService] Gagal fetch kategori dari database:', error.message);
    throw error;
  }
};

/**
 * 6. Menyimpan Kategori Baru ke Database
 */
export const createCategoryInDb = async (catData, token) => {
  try {
    const response = await safeFetch('/products/categories', {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(catData),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || `Gagal membuat kategori (HTTP ${response.status})`);
    }

    return result;
  } catch (error) {
    console.error('[productService] Error createCategoryInDb:', error);
    throw error;
  }
};

/**
 * 7. Mencatat Batch Inventaris Fisik Baru ke Database (Petugas Gudang)
 */
export const addInventoryBatchInDb = async (productId, batchData, token) => {
  const response = await safeFetch(`/products/${productId}/batches`, {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify({
      batchNumber: batchData.batchNumber,
      currentStock: Number(batchData.currentStock),
      expirationDate: batchData.expirationDate,
      warehouseLocation: batchData.location || batchData.warehouseLocation || 'Gudang Utama',
    }),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Gagal menyimpan batch ke database (HTTP ${response.status})`);
  }
  return result;
};
