const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticateJWT } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/rbac.middleware');

// Use Case: Melihat Kategori Produk (Publik)
router.get('/categories', productController.getCategories);

// Use Case: Menambah Kategori Baru (Admin_Penjualan)
router.post(
  '/categories',
  authenticateJWT,
  authorizeRoles('Admin_Penjualan'),
  productController.createCategory
);

// Use Case: Melihat dan Mencari Produk (Publik/Pelanggan)
router.get('/', productController.getProducts);

// Use Case: Melihat Informasi Teknis Produk (<<extend>> Melihat dan Mencari Produk)
router.get('/:id', productController.getProductById);

// Use Case: Mengelola Produk - Tambah Produk Baru (Admin_Penjualan <<include>> Login)
router.post(
  '/',
  authenticateJWT,
  authorizeRoles('Admin_Penjualan'),
  productController.createProduct
);

// Use Case: Mengelola Produk - Edit/Update Produk (Admin_Penjualan <<include>> Login)
router.put(
  '/:id',
  authenticateJWT,
  authorizeRoles('Admin_Penjualan'),
  productController.updateProduct
);

// Use Case: Mengelola Produk - Hapus Produk (Admin_Penjualan <<include>> Login)
router.delete(
  '/:id',
  authenticateJWT,
  authorizeRoles('Admin_Penjualan'),
  productController.deleteProduct
);

// Use Case: Mencatat Batch dan Tanggal Kedaluwarsa (Petugas_Gudang & Admin <<include>> Login)
router.post(
  '/:id/batches',
  authenticateJWT,
  authorizeRoles('Petugas_Gudang', 'Admin_Penjualan'),
  productController.addInventoryBatch
);

module.exports = router;
