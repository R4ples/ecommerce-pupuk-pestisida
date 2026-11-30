/**
 * Service Autentikasi API
 * Menghubungkan Login & Registrasi Frontend langsung ke Backend Express & PostgreSQL Supabase.
 */

const getPrimaryBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  return '/api';
};

const FALLBACK_DEV_URL = 'http://localhost:5000/api';

const safeAuthFetch = async (endpoint, options = {}) => {
  const primaryUrl = `${getPrimaryBaseUrl()}${endpoint}`;
  const headers = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  try {
    return await fetch(primaryUrl, { ...options, headers });
  } catch (err) {
    if (!import.meta.env.PROD && !import.meta.env.VITE_API_URL && getPrimaryBaseUrl() === '/api') {
      return await fetch(`${FALLBACK_DEV_URL}${endpoint}`, { ...options, headers });
    }
    throw err;
  }
};

export const loginWithApi = async (email, password) => {
  const response = await safeAuthFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: String(email || '').trim().toLowerCase(),
      password,
    }),
  });

  let result = null;
  try {
    result = await response.json();
  } catch {
    throw new Error(`Server mengembalikan respons tidak valid (HTTP ${response.status}).`);
  }

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Gagal login (HTTP ${response.status}).`);
  }

  return result.data; // { token, user }
};

export const registerWithApi = async (userData) => {
  const response = await safeAuthFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: String(userData.fullName || '').trim(),
      email: String(userData.email || '').trim().toLowerCase(),
      password: userData.password,
      phoneNumber: userData.phoneNumber || null,
      groupName: userData.groupName ? String(userData.groupName).trim() : 'Mitra Mandiri',
      address: userData.address || null,
      city: userData.city || null,
      province: userData.province || null,
      postalCode: userData.postalCode || null,
    }),
  });

  let result = null;
  try {
    result = await response.json();
  } catch {
    throw new Error(`Server mengembalikan respons tidak valid (HTTP ${response.status}).`);
  }

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Gagal registrasi (HTTP ${response.status}).`);
  }

  return result.data;
};

const userSyncChannel = typeof BroadcastChannel !== 'undefined'
  ? new BroadcastChannel('cahya_agro_user_sync')
  : null;

export const broadcastUserChange = (action, data = null) => {
  try {
    if (userSyncChannel) {
      userSyncChannel.postMessage({
        type: 'USER_MUTATION',
        action,
        data,
        timestamp: Date.now(),
      });
    }
    localStorage.setItem('cahya_agro_user_ping', String(Date.now()));
  } catch {
    // Abaikan jika browser membatasi
  }
};

export const fetchUsersFromDb = async (token) => {
  const finalToken = token || localStorage.getItem('cahya_agro_token');
  if (!finalToken) {
    throw new Error('Token autentikasi tidak ditemukan. Silakan login ulang.');
  }

  const response = await safeAuthFetch('/auth/users', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${finalToken}`,
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
    },
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Gagal memuat daftar pengguna (HTTP ${response.status}).`);
  }

  return Array.isArray(result.data) ? result.data : [];
};

export const updateUserInDb = async (userId, updates, token) => {
  const finalToken = token || localStorage.getItem('cahya_agro_token');
  if (!finalToken) {
    throw new Error('Token autentikasi tidak ditemukan. Silakan login ulang.');
  }

  const response = await safeAuthFetch(`/auth/users/${userId}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${finalToken}`,
    },
    body: JSON.stringify(updates),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Gagal menyimpan perubahan pengguna (HTTP ${response.status}).`);
  }

  return result.data;
};

export const updateProfileInDb = async (profileData, token) => {
  const finalToken = token || localStorage.getItem('cahya_agro_token');
  if (!finalToken) {
    throw new Error('Token autentikasi tidak ditemukan. Silakan login ulang.');
  }

  const response = await safeAuthFetch('/auth/profile', {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${finalToken}`,
    },
    body: JSON.stringify({
      fullName: profileData.fullName,
      phoneNumber: profileData.phoneNumber,
      address: profileData.address,
      city: profileData.city,
    }),
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `Gagal memperbarui profil (HTTP ${response.status}).`);
  }

  return result.data;
};
