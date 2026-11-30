const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { authenticateJWT } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/rbac.middleware');

/**
 * Rute Pengelolaan Pesanan
 * Seluruh endpoint mewajibkan `authenticateJWT` (Memenuhi aturan <<include>> Login)
 * dan `authorizeRoles` untuk pembagian kewenangan aktor:
 * - Pelanggan: Membuat Pesanan, Membayar, Melihat Riwayat Sendiri
 * - Admin_Penjualan: Mengelola Seluruh Pesanan, Mengubah Status & Resi Pengiriman
 * - Petugas_Gudang: Menyiapkan Pesanan & Alokasi Fisik
 * - Kepala_Cabang: Rekapitulasi & Monitoring Pesanan
 */

// Semua rute pesanan wajib login (<<include>> Login)
router.use(authenticateJWT);

// 1. Membuat Pesanan (Khusus Aktor: Pelanggan)
router.post(
  '/',
  authorizeRoles('Pelanggan'),
  orderController.createOrder
);

// 2. Melihat Daftar Pesanan (Dapat diakses oleh semua aktor terautentikasi sesuai scope)
router.get(
  '/',
  authorizeRoles('Pelanggan', 'Admin_Penjualan', 'Petugas_Gudang', 'Kepala_Cabang'),
  orderController.getAllOrders
);

// 3. Melihat Detail Pesanan Spesifik
router.get(
  '/:id',
  authorizeRoles('Pelanggan', 'Admin_Penjualan', 'Petugas_Gudang', 'Kepala_Cabang'),
  orderController.getOrderById
);

// 4. Mengubah Status Pesanan & Nomor Resi Pengiriman (Admin_Penjualan, Petugas_Gudang, atau Pelanggan saat konfirmasi SELESAI)
router.patch(
  '/:id/status',
  authorizeRoles('Admin_Penjualan', 'Petugas_Gudang', 'Pelanggan'),
  orderController.updateOrderStatus
);

// 5. Melakukan Pembayaran (Pelanggan)
router.post(
  '/:id/pay',
  authorizeRoles('Pelanggan'),
  orderController.processPayment
);

// 6. Membatalkan Pesanan (Pelanggan atau Admin_Penjualan)
router.patch(
  '/:id/cancel',
  authorizeRoles('Pelanggan', 'Admin_Penjualan'),
  orderController.cancelOrder
);

module.exports = router;
