const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticateJWT } = require('../middlewares/auth.middleware');

// Public Routes
// Use Case: Registrasi Akun (Akses publik tanpa autentikasi)
router.post('/register', authController.register);

// Use Case: Login (Autentikasi utama sistem)
router.post('/login', authController.login);

// Use Case: Lupa Password & Reset Password (<<extend>> Login)
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Protected Routes (Semua use case wajib <<include>> Login)
// Use Case: Mengelola Profil (<<include>> Login)
router.get('/me', authenticateJWT, authController.getProfile);
router.put('/profile', authenticateJWT, authController.updateProfile);

module.exports = router;
