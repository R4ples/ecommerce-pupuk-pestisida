const prisma = require('../config/database');
const { sendSuccess, sendError } = require('../utils/response.util');

/**
 * Controller Pengelolaan Pesanan (CRUD)
 * Melayani Aktor:
 * - Pelanggan: Membuat Pesanan, Melihat Riwayat Pesanan, Membayar, Membatalkan
 * - Admin_Penjualan: Mengelola Pesanan, Mengelola Pengiriman, Mengelola Invoice
 * - Petugas_Gudang: Menyiapkan Pesanan & Alokasi Batch
 * - Kepala_Cabang: Rekap & Monitoring Pesanan
 */

// Helper: Generate No Pesanan Unik (Format: ORD-YYYYMMDD-XXXXX)
const generateOrderNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(10000 + Math.random() * 90000);
  return `ORD-${dateStr}-${randomSuffix}`;
};

// Helper: Generate No Invoice Unik (Format: INV-YYYYMMDD-XXXXX)
const generateInvoiceNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(10000 + Math.random() * 90000);
  return `INV-${dateStr}-${randomSuffix}`;
};

// 1. Membuat Pesanan (Pelanggan) - <<include>> Login
const createOrder = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { items, shippingAddress, recipientName, recipientPhone, shippingCourier, paymentMethod, shippingNotes } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return sendError(res, 400, 'Keranjang belanja kosong. Harap pilih minimal 1 produk.');
    }

    if (!shippingAddress || !recipientName || !recipientPhone) {
      return sendError(res, 400, 'Nama penerima, nomor telepon, dan alamat pengiriman wajib diisi.');
    }

    // Hitung total dan verifikasi ketersediaan produk & stok batch
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      include: {
        inventoryBatches: {
          where: {
            status: 'AVAILABLE',
            currentStock: { gt: 0 },
            expirationDate: { gt: new Date() }, // Hanya batch yang belum kedaluwarsa
          },
        },
      },
    });

    if (products.length !== productIds.length) {
      return sendError(res, 400, 'Sebagian produk yang dipilih tidak ditemukan atau non-aktif.');
    }

    let calculatedTotal = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        return sendError(res, 400, `Produk ID ${item.productId} tidak tersedia.`);
      }

      // Hitung total stok tersedia dari batch yang valid
      const totalAvailableStock = product.inventoryBatches.reduce(
        (sum, batch) => sum + (batch.currentStock - batch.allocatedStock),
        0
      );

      if (totalAvailableStock < item.quantity) {
        return sendError(
          res,
          400,
          `Stok produk "${product.name}" tidak mencukupi. Tersedia: ${totalAvailableStock} ${product.unit}, diminta: ${item.quantity}.`
        );
      }

      const unitPrice = Number(product.price);
      const subtotal = unitPrice * item.quantity;
      calculatedTotal += subtotal;

      orderItemsData.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: unitPrice,
        subtotal: subtotal,
      });
    }

    // Biaya ongkos kirim standar (bisa diintegrasikan dengan ekspedisi pertanian)
    const shippingCost = 25000;
    const grandTotal = calculatedTotal + shippingCost;
    const orderNumber = generateOrderNumber();
    const invoiceNumber = generateInvoiceNumber();

    // Buat Pesanan, Item Pesanan, dan Faktur / Invoice dalam satu database transaction
    const newOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: 'MENUNGGU_PEMBAYARAN',
          paymentStatus: 'UNPAID',
          paymentMethod: paymentMethod || 'TRANSFER_BANK',
          totalAmount: calculatedTotal,
          shippingCost: shippingCost,
          grandTotal: grandTotal,
          recipientName,
          recipientPhone,
          shippingAddress,
          shippingCourier: shippingCourier || 'JNE TRUCKING (Kargo Pupuk)',
          shippingNotes: shippingNotes || null,
          orderItems: {
            create: orderItemsData,
          },
        },
        include: {
          orderItems: {
            include: { product: true },
          },
        },
      });

      // Buat Invoice otomatis (Mengelola Invoice)
      const dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 jam untuk pembayaran
      await tx.invoice.create({
        data: {
          invoiceNumber,
          orderId: order.id,
          dueDate,
          amountPaid: 0,
          status: 'ISSUED',
        },
      });

      return order;
    });

    return sendSuccess(res, 201, 'Pesanan berhasil dibuat.', newOrder);
  } catch (error) {
    next(error);
  }
};

// 2. Melihat Daftar Pesanan (Pelanggan / Admin_Penjualan / Petugas_Gudang / Kepala_Cabang)
const getAllOrders = async (req, res, next) => {
  try {
    const { role, id: userId } = req.user;
    const { status, search, page = 1, limit = 10 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    // Kriteria filter
    const where = {};

    // Jika aktor adalah Pelanggan, hanya dapat melihat pesanannya sendiri
    if (role === 'Pelanggan') {
      where.userId = userId;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { recipientName: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [totalOrders, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, fullName: true, email: true, phoneNumber: true },
          },
          orderItems: {
            include: {
              product: {
                select: { id: true, name: true, sku: true, type: true, packagingSize: true },
              },
            },
          },
          invoice: true,
        },
      }),
    ]);

    return sendSuccess(res, 200, 'Daftar pesanan berhasil diambil.', {
      orders,
      pagination: {
        total: totalOrders,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(totalOrders / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// 3. Melihat Detail Pesanan Berdasarkan ID
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, id: userId } = req.user;

    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, phoneNumber: true, address: true },
        },
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
                type: true,
                unit: true,
                packagingSize: true,
                registrationNumber: true,
                activeIngredient: true,
                dosageInstruction: true,
              },
            },
            batch: true,
          },
        },
        invoice: true,
      },
    });

    if (!order) {
      return sendError(res, 404, 'Pesanan tidak ditemukan.');
    }

    // Batasan akses: Pelanggan hanya bisa melihat pesanannya sendiri
    if (role === 'Pelanggan' && order.userId !== userId) {
      return sendError(res, 403, 'Akses ditolak: Anda tidak memiliki akses ke rincian pesanan ini.');
    }

    return sendSuccess(res, 200, 'Rincian pesanan berhasil diambil.', order);
  } catch (error) {
    next(error);
  }
};

// 4. Mengubah Status Pesanan & Nomor Resi Pengiriman
// Diperuntukkan bagi Admin_Penjualan & Petugas_Gudang
const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, trackingNumber, shippingCourier } = req.body;

    const existingOrder = await prisma.order.findUnique({
      where: { id: Number(id) },
      include: { orderItems: true },
    });

    if (!existingOrder) {
      return sendError(res, 404, 'Pesanan tidak ditemukan.');
    }

    // Update status pesanan dan invoice jika relevan
    const updatedOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: Number(id) },
        data: {
          status: status || undefined,
          trackingNumber: trackingNumber || undefined,
          shippingCourier: shippingCourier || undefined,
          paymentStatus: status === 'DIBAYAR' ? 'PAID' : undefined,
        },
        include: {
          invoice: true,
          orderItems: { include: { product: true } },
        },
      });

      // Sinkronisasi status faktur
      if (status === 'DIBAYAR' && order.invoice) {
        await tx.invoice.update({
          where: { id: order.invoice.id },
          data: {
            status: 'PAID',
            amountPaid: order.grandTotal,
            paymentReceivedDate: new Date(),
          },
        });
      }

      return order;
    });

    return sendSuccess(res, 200, `Status pesanan berhasil diperbarui menjadi ${status}.`, updatedOrder);
  } catch (error) {
    next(error);
  }
};

// 5. Melakukan Pembayaran (Pelanggan) - <<include>> Login
const processPayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { paymentMethod } = req.body;
    const userId = req.user.id;

    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
      include: { invoice: true },
    });

    if (!order) {
      return sendError(res, 404, 'Pesanan tidak ditemukan.');
    }

    if (order.userId !== userId) {
      return sendError(res, 403, 'Akses ditolak: Anda bukan pemilik pesanan ini.');
    }

    if (order.paymentStatus === 'PAID') {
      return sendError(res, 400, 'Pesanan ini sudah dibayar sebelumnya.');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const paidOrder = await tx.order.update({
        where: { id: Number(id) },
        data: {
          status: 'DIBAYAR',
          paymentStatus: 'PAID',
          paymentMethod: paymentMethod || order.paymentMethod,
        },
      });

      if (order.invoice) {
        await tx.invoice.update({
          where: { id: order.invoice.id },
          data: {
            status: 'PAID',
            amountPaid: order.grandTotal,
            paymentReceivedDate: new Date(),
          },
        });
      }

      return paidOrder;
    });

    return sendSuccess(res, 200, 'Pembayaran pesanan berhasil dikonfirmasi.', updated);
  } catch (error) {
    next(error);
  }
};

// 6. Membatalkan Pesanan (Pelanggan / Admin_Penjualan)
const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, id: userId } = req.user;

    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
    });

    if (!order) {
      return sendError(res, 404, 'Pesanan tidak ditemukan.');
    }

    if (role === 'Pelanggan' && order.userId !== userId) {
      return sendError(res, 403, 'Anda tidak memiliki hak untuk membatalkan pesanan ini.');
    }

    if (['SIAP_DIKIRIM', 'DIKIRIM', 'SELESAI'].includes(order.status)) {
      return sendError(res, 400, 'Pesanan tidak dapat dibatalkan karena barang sudah disiapkan atau dalam proses kirim.');
    }

    const cancelledOrder = await prisma.order.update({
      where: { id: Number(id) },
      data: {
        status: 'DIBATALKAN',
      },
    });

    return sendSuccess(res, 200, 'Pesanan telah berhasil dibatalkan.', cancelledOrder);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  processPayment,
  cancelOrder,
};
