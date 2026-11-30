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

// Helper: Format Order untuk konsistensi Frontend (Admin Penjualan, Gudang, Kepala Cabang, Pelanggan)
const formatOrderResponse = (o) => ({
  id: o.id,
  orderNumber: o.orderNumber,
  userId: o.userId,
  orderDate: o.orderDate
    ? new Date(o.orderDate).toLocaleString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '',
  createdAt: o.createdAt,
  customerName: o.customerName || o.user?.fullName || o.recipientName,
  customerEmail: o.user?.email || null,
  customerPhone: o.customerPhone || o.user?.phoneNumber || o.recipientPhone,
  recipientName: o.recipientName,
  recipientPhone: o.recipientPhone,
  shippingAddress: o.shippingAddress,
  shippingCourier: o.shippingCourier,
  trackingNumber: o.trackingNumber || '',
  shippingNotes: o.shippingNotes || '',
  keterangan: o.shippingNotes || '',
  status: o.status,
  paymentStatus: o.paymentStatus,
  paymentMethod: o.paymentMethod,
  totalAmount: o.totalAmount,
  shippingCost: o.shippingCost,
  grandTotal: o.grandTotal,
  items: Array.isArray(o.orderItems)
    ? o.orderItems.map((it) => ({
        id: it.productId,
        name: it.product?.name || 'Produk Saprodi',
        qty: it.quantity,
        quantity: it.quantity,
        price: it.unitPrice,
        unit: it.product?.unit,
        packagingSize: it.product?.packagingSize,
        type: it.product?.type,
      }))
    : [],
  invoice: o.invoice
    ? {
        number: o.invoice.invoiceNumber,
        status: o.invoice.status,
        dueDate: o.invoice.dueDate
          ? new Date(o.invoice.dueDate).toLocaleDateString('id-ID')
          : '',
      }
    : null,
});

// Helper: Cari order berdasarkan ID numerik atau orderNumber
const findOrderByIdentifier = async (identifier) => {
  const numId = Number(identifier);
  if (!isNaN(numId) && Number.isInteger(numId) && numId > 0 && numId < 2147483647) {
    const byId = await prisma.order.findUnique({
      where: { id: numId },
      include: { invoice: true, orderItems: true },
    });
    if (byId) return byId;
  }
  return prisma.order.findUnique({
    where: { orderNumber: String(identifier).trim() },
    include: { invoice: true, orderItems: true },
  });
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

    // Hitung total dan verifikasi ketersediaan produk & stok
    const productIds = items.map((i) => Number(i.productId || i.id));
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      include: {
        inventoryBatches: {
          where: {
            status: 'AVAILABLE',
            currentStock: { gt: 0 },
            expirationDate: { gt: new Date() },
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
      const targetProdId = Number(item.productId || item.id);
      const qty = Number(item.quantity || item.qty || 1);
      const product = products.find((p) => p.id === targetProdId);
      if (!product) {
        return sendError(res, 400, `Produk ID ${targetProdId} tidak tersedia.`);
      }

      // Hitung total stok tersedia: gunakan batch fisik bila ada, fallback ke stok master produk
      const batchStock = product.inventoryBatches.reduce(
        (sum, batch) => sum + (batch.currentStock - batch.allocatedStock),
        0
      );
      const totalAvailableStock = batchStock > 0 ? batchStock : (product.stock || 0);

      if (totalAvailableStock < qty) {
        return sendError(
          res,
          400,
          `Stok produk "${product.name}" tidak mencukupi. Tersedia: ${totalAvailableStock} ${product.unit}, diminta: ${qty}.`
        );
      }

      const unitPrice = Number(product.price);
      const subtotal = unitPrice * qty;
      calculatedTotal += subtotal;

      orderItemsData.push({
        productId: product.id,
        quantity: qty,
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
          customerName: req.user.fullName || recipientName,
          customerPhone: req.user.phoneNumber || recipientPhone,
          status: 'MENUNGGU_PEMBAYARAN',
          paymentStatus: 'UNPAID',
          paymentMethod: paymentMethod || 'TRANSFER_BANK',
          totalAmount: calculatedTotal,
          shippingCost: shippingCost,
          grandTotal: grandTotal,
          recipientName,
          recipientPhone,
          shippingAddress,
          shippingCourier: shippingCourier || 'Mobil Operasional Kantor Cabang',
          shippingNotes: shippingNotes || null,
          orderItems: {
            create: orderItemsData,
          },
        },
        include: {
          user: {
            select: { id: true, fullName: true, email: true, phoneNumber: true },
          },
          orderItems: {
            include: { product: true },
          },
        },
      });

      // Buat Invoice otomatis (Mengelola Invoice)
      const dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 jam untuk pembayaran
      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          orderId: order.id,
          dueDate,
          amountPaid: 0,
          status: 'ISSUED',
        },
      });

      return { ...order, invoice };
    });

    return sendSuccess(res, 201, 'Pesanan berhasil dibuat.', formatOrderResponse(newOrder));
  } catch (error) {
    next(error);
  }
};

// 2. Melihat Daftar Pesanan (Pelanggan / Admin_Penjualan / Petugas_Gudang / Kepala_Cabang)
const getAllOrders = async (req, res, next) => {
  try {
    const { role, id: userId } = req.user;
    const { status, search, page = 1, limit = 100 } = req.query;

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

    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    });

    return sendSuccess(res, 200, 'Daftar pesanan berhasil diambil.', {
      orders: orders.map(formatOrderResponse),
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

    const existingOrder = await findOrderByIdentifier(id);

    if (!existingOrder) {
      return sendError(res, 404, 'Pesanan tidak ditemukan.');
    }

    if (req.user.role === 'Pelanggan') {
      if (existingOrder.userId !== req.user.id || status !== 'SELESAI') {
        return sendError(res, 403, 'Pelanggan hanya dapat mengonfirmasi penerimaan (SELESAI) pada pesanannya sendiri.');
      }
    }

    if (status === 'DIBAYAR' && existingOrder.paymentStatus !== 'PAID') {
      return sendError(res, 400, 'Verifikasi gagal: pelanggan belum melakukan konfirmasi pembayaran.');
    }

    let finalTrackingNumber = trackingNumber;
    if (status === 'DIKIRIM' && !finalTrackingNumber && !existingOrder.trackingNumber) {
      const cleanNum = (existingOrder.orderNumber || '').replace(/[^0-9]/g, '').slice(-5);
      finalTrackingNumber = `SJ-OPR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${cleanNum || '8819'}`;
    }

    // Update status pesanan dan invoice jika relevan
    const updatedOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: existingOrder.id },
        data: {
          status: status || undefined,
          trackingNumber: finalTrackingNumber || undefined,
          shippingCourier: shippingCourier || undefined,
          paymentStatus: status === 'DIBAYAR' ? 'PAID' : undefined,
        },
        include: {
          user: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
          invoice: true,
          orderItems: { include: { product: true } },
        },
      });

      // Sinkronisasi status faktur & kurangi stok produk + batch FEFO saat pesanan resmi terverifikasi DIBAYAR
      if (status === 'DIBAYAR' && order.invoice) {
        const updatedInvoice = await tx.invoice.update({
          where: { id: order.invoice.id },
          data: {
            status: 'PAID',
            amountPaid: order.grandTotal,
            paymentReceivedDate: new Date(),
          },
        });
        order.invoice = updatedInvoice;
      }

      if (status === 'DIBAYAR' && existingOrder.status === 'MENUNGGU_PEMBAYARAN') {
        for (const item of existingOrder.orderItems || []) {
          const prod = await tx.product.findUnique({
            where: { id: item.productId },
            select: { id: true, stock: true },
          });
          if (prod) {
            const newStock = Math.max(0, Number(prod.stock || 0) - Number(item.quantity || 0));
            await tx.product.update({
              where: { id: prod.id },
              data: { stock: newStock },
            });
          }

          // Kurangi stok batch fisik gudang sesuai urutan FEFO (expirationDate paling dekat lebih dulu)
          let remainingToDeduct = Number(item.quantity || 0);
          if (remainingToDeduct > 0) {
            const availableBatches = await tx.inventoryBatch.findMany({
              where: {
                productId: item.productId,
                status: 'AVAILABLE',
                currentStock: { gt: 0 },
              },
              orderBy: { expirationDate: 'asc' },
            });

            for (const batch of availableBatches) {
              if (remainingToDeduct <= 0) break;
              const deduct = Math.min(Number(batch.currentStock || 0), remainingToDeduct);
              const nextBatchStock = Number(batch.currentStock || 0) - deduct;
              await tx.inventoryBatch.update({
                where: { id: batch.id },
                data: {
                  currentStock: nextBatchStock,
                  status: nextBatchStock <= 0 ? 'DEPLETED' : 'AVAILABLE',
                },
              });
              remainingToDeduct -= deduct;
            }
          }
        }
      }

      return order;
    });

    return sendSuccess(res, 200, `Status pesanan berhasil diperbarui menjadi ${status || existingOrder.status}.`, formatOrderResponse(updatedOrder));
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

    const order = await findOrderByIdentifier(id);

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
        where: { id: order.id },
        data: {
          status: 'MENUNGGU_PEMBAYARAN',
          paymentStatus: 'PAID',
          paymentMethod: paymentMethod || order.paymentMethod,
        },
        include: {
          user: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
          invoice: true,
          orderItems: { include: { product: true } },
        },
      });

      if (order.invoice) {
        const updatedInvoice = await tx.invoice.update({
          where: { id: order.invoice.id },
          data: {
            status: 'PAID',
            amountPaid: order.grandTotal,
            paymentReceivedDate: new Date(),
          },
        });
        paidOrder.invoice = updatedInvoice;
      }

      return paidOrder;
    });

    return sendSuccess(res, 200, 'Pembayaran pesanan berhasil dikonfirmasi.', formatOrderResponse(updated));
  } catch (error) {
    next(error);
  }
};

// 6. Membatalkan Pesanan (Pelanggan / Admin_Penjualan)
const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, id: userId } = req.user;

    const order = await findOrderByIdentifier(id);

    if (!order) {
      return sendError(res, 404, 'Pesanan tidak ditemukan.');
    }

    if (role === 'Pelanggan' && order.userId !== userId) {
      return sendError(res, 403, 'Anda tidak memiliki hak untuk membatalkan pesanan ini.');
    }

    if (['SIAP_DIKIRIM', 'DIKIRIM', 'SELESAI'].includes(order.status)) {
      return sendError(res, 400, 'Pesanan tidak dapat dibatalkan karena barang sudah disiapkan atau dalam proses kirim.');
    }

    const cancelledOrder = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: order.id },
        data: {
          status: 'DIBATALKAN',
        },
        include: {
          user: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
          invoice: true,
          orderItems: { include: { product: true } },
        },
      });

      // Kembalikan stok produk jika pesanan sebelumnya sudah sempat diverifikasi DIBAYAR / DIPROSES_GUDANG
      if (['DIBAYAR', 'DIPROSES_GUDANG'].includes(order.status)) {
        for (const item of order.orderItems || []) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { increment: Number(item.quantity || 0) },
            },
          });
        }
      }

      return updated;
    });

    return sendSuccess(res, 200, 'Pesanan telah berhasil dibatalkan.', formatOrderResponse(cancelledOrder));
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
