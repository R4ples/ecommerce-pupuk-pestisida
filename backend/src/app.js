require('dotenv').config();
const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes');
const errorHandler = require('./middlewares/error.middleware');

const app = express();

// Global Middlewares
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root Welcome Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'AgroCommerce API (Sistem E-Commerce Pupuk & Pestisida)',
    version: '1.0.0',
    status: 'ONLINE',
    message: 'Backend server aktif dan siap melayani permintaan.',
    endpoints: {
      healthCheck: 'GET /api/health',
      catalogProducts: 'GET /api/products',
      authLogin: 'POST /api/auth/login',
      authRegister: 'POST /api/auth/register',
      orders: 'GET /api/orders',
    },
    note: 'Untuk mengakses antarmuka pengguna (UI Web), silakan buka frontend di http://localhost:5173',
  });
});

// Rute Utama API
app.use('/api', apiRoutes);

// Fallback 404 Not Found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint rute ${req.method} ${req.originalUrl} tidak ditemukan pada server ini.`,
  });
});

// Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;
