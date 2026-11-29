const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const prisma = require('../config/database');
const { sendError } = require('../utils/response.util');

/**
 * Middleware Autentikasi JWT & Sesi Terpadu
 * Mengimplementasikan aturan arsitektur:
 * "Semua Use Case kecuali 'Registrasi Akun' dan 'Melihat Produk' wajib terotentikasi."
 */
const authenticateJWT = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 401, 'Akses ditolak. Token autentikasi tidak ditemukan. Harap login terlebih dahulu.');
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, jwtConfig.secret);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return sendError(res, 401, 'Sesi login telah kedaluwarsa. Silakan login kembali.');
      }
      return sendError(res, 401, 'Token autentikasi tidak valid. Silakan login ulang.');
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { role: true },
    });

    if (!user) {
      return sendError(res, 401, 'Pengguna pemilik token tidak ditemukan di database.');
    }

    if (!user.isActive) {
      return sendError(res, 403, 'Akun pengguna dinonaktifkan. Hubungi administrator.');
    }

    // Lampirkan informasi aktor ke dalam objek request
    req.user = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role?.name || 'Admin_Penjualan',
      roleId: user.roleId,
      city: user.city,
      address: user.address,
    };

    next();
  } catch (error) {
    console.error('Auth Middleware Error:', error);
    return sendError(res, 500, 'Kesalahan internal saat memvalidasi otentikasi.');
  }
};

module.exports = {
  authenticateJWT,
};
