const { PrismaClient } = require('@prisma/client');

const prismaClientSingleton = () => {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });
};

const globalForPrisma = globalThis;
const prisma = globalForPrisma.prismaGlobal || prismaClientSingleton();

// Selalu simpan di globalThis agar pada container warm serverless tidak membuat koneksi baru berulang
globalForPrisma.prismaGlobal = prisma;

module.exports = prisma;
