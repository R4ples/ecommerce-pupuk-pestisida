const { sendError } = require('../utils/response.util');

const errorHandler = (err, req, res, next) => {
  console.error('Unhandled Application Error:', err);

  // Prisma unique constraint error
  if (err.code === 'P2002') {
    const fields = err.meta?.target ? err.meta.target.join(', ') : 'field';
    return sendError(res, 409, `Data duplikat: ${fields} sudah terdaftar dalam sistem.`, err.meta);
  }

  // Prisma record not found error
  if (err.code === 'P2025') {
    return sendError(res, 404, 'Data yang diminta tidak ditemukan di database.', err.meta);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Terjadi gangguan internal pada server.';

  return sendError(res, statusCode, message, process.env.NODE_ENV === 'development' ? err.stack : undefined);
};

module.exports = errorHandler;
