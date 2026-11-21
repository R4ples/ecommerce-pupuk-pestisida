const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const orderRoutes = require('./order.routes');
const productRoutes = require('./product.routes');

// Mount Modules
router.use('/auth', authRoutes);
router.use('/orders', orderRoutes);
router.use('/products', productRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'Agro-Commerce Backend API (Pupuk & Pestisida)',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
