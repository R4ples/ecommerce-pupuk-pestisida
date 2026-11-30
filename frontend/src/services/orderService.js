/**
 * Service Komunikasi API Pesanan & Pembayaran
 * Menghubungkan Frontend (Pelanggan, Admin Penjualan, Petugas Gudang, Kepala Cabang)
 * langsung ke Backend Express & PostgreSQL Supabase.
 */

const getPrimaryBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  return '/api';
};

const FALLBACK_DEV_URL = 'http://localhost:5000/api';

const safeOrderFetch = async (endpoint, options = {}) => {
  const primaryUrl = `${getPrimaryBaseUrl()}${endpoint}`;
  const defaultHeaders = {
    'Accept': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    ...(options.headers || {}),
  };

  try {
    return await fetch(primaryUrl, { ...options, headers: defaultHeaders });
  } catch (err) {
    if (!import.meta.env.PROD && !import.meta.env.VITE_API_URL && getPrimaryBaseUrl() === '/api') {
      return await fetch(`${FALLBACK_DEV_URL}${endpoint}`, { ...options, headers: defaultHeaders });
    }
    throw err;
  }
};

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

const orderSyncChannel = typeof BroadcastChannel !== 'undefined'
  ? new BroadcastChannel('cahya_agro_order_sync')
  : null;

export const broadcastOrderChange = (action, data = null) => {
  try {
    if (orderSyncChannel) {
      orderSyncChannel.postMessage({
        type: 'ORDER_MUTATION',
        action,
        data,
        timestamp: Date.now(),
      });
    }
    localStorage.setItem('cahya_agro_order_ping', String(Date.now()));
  } catch {
    // Abaikan jika browser membatasi
  }
};

export const fetchOrdersFromDb = async (token) => {
  const response = await safeOrderFetch('/orders?limit=100', {
    method: 'GET',
    headers: getAuthHeaders(token),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Gagal memuat daftar pesanan (HTTP ${response.status}).`);
  }

  return Array.isArray(result.data?.orders) ? result.data.orders : [];
};

export const createOrderInDb = async (orderData, token) => {
  const payload = {
    items: (orderData.items || []).map((item) => ({
      productId: Number(item.productId || item.id),
      quantity: Number(item.quantity || item.qty || 1),
    })),
    recipientName: orderData.recipientName,
    recipientPhone: orderData.recipientPhone,
    shippingAddress: orderData.shippingAddress,
    shippingCourier: orderData.shippingCourier,
    paymentMethod: orderData.paymentMethod,
    shippingNotes: orderData.shippingNotes || orderData.notes || null,
  };

  const response = await safeOrderFetch('/orders', {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify(payload),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Gagal membuat pesanan ke database (HTTP ${response.status}).`);
  }

  return result.data;
};

export const payOrderInDb = async (orderId, paymentMethod, token) => {
  const response = await safeOrderFetch(`/orders/${orderId}/pay`, {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify({ paymentMethod }),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Gagal memproses pembayaran (HTTP ${response.status}).`);
  }

  return result.data;
};

export const updateOrderStatusInDb = async (orderId, updates, token) => {
  const response = await safeOrderFetch(`/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(token),
    body: JSON.stringify(updates),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Gagal memperbarui status pesanan (HTTP ${response.status}).`);
  }

  return result.data;
};

export const cancelOrderInDb = async (orderId, token) => {
  const response = await safeOrderFetch(`/orders/${orderId}/cancel`, {
    method: 'PATCH',
    headers: getAuthHeaders(token),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Gagal membatalkan pesanan (HTTP ${response.status}).`);
  }

  return result.data;
};
