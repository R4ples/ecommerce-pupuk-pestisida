const { sendError } = require('../utils/response.util');

const errorHandler = (err, req, res, next) => {
  console.error(`[API Error ${req.method} ${req.originalUrl}]:`, err.message || err);
  if (err.stack) {
    console.error(err.stack);
  }

  // Prisma unique constraint error
  if (err.code === 'P2002') {
    const fields = err.meta?.target ? (Array.isArray(err.meta.target) ? err.meta.target.join(', ') : err.meta.target) : 'field';
    return sendError(res, 409, `Data duplikat: ${fields} sudah terdaftar dalam sistem.`, err.meta);
  }

  // Prisma record not found error
  if (err.code === 'P2025') {
    return sendError(res, 404, 'Data yang diminta tidak ditemukan di database.', err.meta);
  }

  // Prisma foreign key constraint failed
  if (err.code === 'P2003') {
    return sendError(res, 400, 'Relasi data tidak valid atau dependensi data belum terpenuhi.', err.meta);
  }

  // Prisma database connection / initialization / URL validation error
  if (
    err.code === 'P1001' ||
    err.code === 'P1002' ||
    err.name === 'PrismaClientInitializationError' ||
    err.name === 'PrismaClientValidationError'
  ) {
    return sendError(
      res,
      503,
      'Tidak dapat terhubung ke database PostgreSQL Supabase. Periksa konfigurasi DATABASE_URL dan DIRECT_URL pada environment backend.',
      process.env.NODE_ENV === 'development' ? err.message : undefined
    );
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Terjadi gangguan internal pada server.';

  return sendError(res, statusCode, message, process.env.NODE_ENV === 'development' ? err.stack : undefined);
};

module.exports = errorHandler;
