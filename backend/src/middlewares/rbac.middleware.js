const { sendError } = require('../utils/response.util');

/**
 * Middleware RBAC (Role-Based Access Control)
 * Memvalidasi apakah role pengguna yang sedang login diizinkan mengakses rute / use case ini.
 * 
 * Daftar Aktor:
 * - 'Pelanggan'
 * - 'Admin_Penjualan'
 * - 'Petugas_Gudang'
 * - 'Kepala_Cabang'
 * 
 * @param  {...string} allowedRoles
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return sendError(
        res,
        401,
        'Otentikasi diperlukan. Pengguna belum teridentifikasi.'
      );
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      return sendError(
        res,
        403,
        `Akses Terlarang (403 Forbidden): Aktor '${userRole}' tidak memiliki hak akses untuk tindakan ini. Diperlukan peran: [${allowedRoles.join(', ')}].`
      );
    }

    next();
  };
};

module.exports = {
  authorizeRoles,
};
