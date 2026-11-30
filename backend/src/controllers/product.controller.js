const prisma = require('../config/database');
const { sendSuccess, sendError } = require('../utils/response.util');

/**
 * Controller Produk Pupuk dan Pestisida
 * Melayani:
 * - Pelanggan: Melihat dan Mencari Produk, Melihat Info Teknis (<<extend>>)
 * - Admin_Penjualan: Mengelola Produk (CRUD Lengkap)
 * - Petugas_Gudang: Mengelola Batch & Kedaluwarsa
 */

// 1. Melihat dan Mencari Produk (Katalog Pelanggan & Admin)
const getProducts = async (req, res, next) => {
  try {
    const { search, type, categoryId, minPrice, maxPrice, page = 1, limit = 50 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const where = {
      isActive: true,
    };

    if (type && type !== 'ALL') {
      where.type = type.toUpperCase(); // 'PUPUK' atau 'PESTISIDA'
    }

    if (categoryId) {
      where.categoryId = Number(categoryId);
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { brand: { contains: search } },
        { activeIngredient: { contains: search } },
        { targetPestsOrCrops: { contains: search } },
        { sku: { contains: search } },
        { registrationNumber: { contains: search } },
      ];
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }

    const [totalProducts, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          category: {
            select: { id: true, name: true, type: true },
          },
          inventoryBatches: {
            where: {
              status: 'AVAILABLE',
            },
            select: {
              id: true,
              currentStock: true,
              allocatedStock: true,
              batchNumber: true,
              expirationDate: true,
              warehouseLocation: true,
            },
          },
        },
      }),
    ]);

    // Format produk dengan kalkulasi total sisa stok tersedia dan nama kategori
    const formattedProducts = products.map((prod) => {
      const batchStock = prod.inventoryBatches.reduce(
        (sum, b) => sum + (b.currentStock - b.allocatedStock),
        0
      );
      const totalAvailable = batchStock > 0 ? batchStock : (prod.stock || 0);

      return {
        ...prod,
        category: prod.category?.name || (prod.type === 'PUPUK' ? 'Pupuk Majemuk Anorganik' : 'Insektisida Kontak & Lambung'),
        stock: prod.stock !== undefined ? prod.stock : totalAvailable,
        totalAvailableStock: totalAvailable,
      };
    });

    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    });

    return sendSuccess(res, 200, 'Katalog produk berhasil dimuat dari database.', {
      products: formattedProducts,
      pagination: {
        total: totalProducts,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(totalProducts / Number(limit)) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 2. Melihat Informasi Teknis Produk (<<extend>> Melihat dan Mencari Produk)
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
      include: {
        category: true,
        inventoryBatches: {
          where: {
            status: 'AVAILABLE',
          },
          select: {
            id: true,
            batchNumber: true,
            currentStock: true,
            allocatedStock: true,
            expirationDate: true,
            warehouseLocation: true,
          },
        },
      },
    });

    if (!product) {
      return sendError(res, 404, 'Produk tidak ditemukan dalam database.');
    }

    const batchStock = product.inventoryBatches.reduce(
      (sum, b) => sum + (b.currentStock - b.allocatedStock),
      0
    );
    const totalAvailableStock = batchStock > 0 ? batchStock : (product.stock || 0);

    return sendSuccess(res, 200, 'Detail spesifikasi teknis produk berhasil dimuat.', {
      ...product,
      category: product.category?.name,
      totalAvailableStock,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Mengelola Produk: Tambah Produk Baru (Admin_Penjualan)
const createProduct = async (req, res, next) => {
  try {
    const {
      sku,
      categoryId,
      category,
      name,
      brand,
      type = 'PUPUK',
      description,
      registrationNumber,
      activeIngredient,
      dosageInstruction,
      targetPestsOrCrops,
      safetyClassification,
      unit,
      packagingSize,
      price,
      stock = 50,
      imageUrl,
    } = req.body;

    if (!sku || !name || !registrationNumber || price === undefined || price === null || price === '') {
      return sendError(
        res,
        400,
        'Harap lengkapi field wajib: SKU, Nama Produk, Nomor Izin Kementan RI, dan Harga.'
      );
    }

    const prodType = (type || 'PUPUK').toUpperCase();

    // Resolusi Kategori: jika categoryId ada, gunakan. Jika string category diberikan, upsert otomatis
    let finalCategoryId = Number(categoryId) || null;
    if (!finalCategoryId && category) {
      const categoryName = String(category).trim();
      const cat = await prisma.category.upsert({
        where: { name: categoryName },
        update: {},
        create: {
          name: categoryName,
          type: prodType,
          description: `Kategori ${categoryName}`,
        },
      });
      finalCategoryId = cat.id;
    }

    // Fallback kategori jika masih kosong
    if (!finalCategoryId) {
      const defaultCatName = prodType === 'PUPUK' ? 'Pupuk Majemuk Anorganik' : 'Insektisida Kontak & Lambung';
      const defaultCat = await prisma.category.upsert({
        where: { name: defaultCatName },
        update: {},
        create: {
          name: defaultCatName,
          type: prodType,
          description: `Kategori Bawaan ${defaultCatName}`,
        },
      });
      finalCategoryId = defaultCat.id;
    }

    // Periksa apakah SKU sudah digunakan
    const existingSku = await prisma.product.findUnique({
      where: { sku: String(sku).trim() },
    });

    if (existingSku) {
      if (!existingSku.isActive) {
        // Jika produk dengan SKU ini sebelumnya dinonaktifkan (soft-delete), aktifkan kembali & perbarui
        const reactivated = await prisma.product.update({
          where: { id: existingSku.id },
          data: {
            isActive: true,
            categoryId: finalCategoryId,
            name: String(name).trim(),
            brand: (brand || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia').trim(),
            type: prodType,
            description: description ? String(description).trim() : null,
            registrationNumber: String(registrationNumber).trim(),
            activeIngredient: (activeIngredient || '-').trim(),
            dosageInstruction: (dosageInstruction || '-').trim(),
            targetPestsOrCrops: targetPestsOrCrops ? String(targetPestsOrCrops).trim() : null,
            safetyClassification: safetyClassification ? String(safetyClassification).trim() : null,
            unit: unit || (prodType === 'PUPUK' ? 'Sak' : 'Botol'),
            packagingSize: packagingSize || (prodType === 'PUPUK' ? '50 Kg' : '250 ml'),
            price: Number(price),
            stock: Number(stock || 0),
            imageUrl: imageUrl || existingSku.imageUrl,
          },
          include: { category: true },
        });

        return sendSuccess(res, 201, 'Data produk berhasil diaktifkan kembali dan disimpan ke database.', {
          ...reactivated,
          category: reactivated.category?.name,
          totalAvailableStock: Number(stock || 0),
        });
      }

      return sendError(
        res,
        409,
        `SKU "${sku}" sudah terdaftar pada produk "${existingSku.name}". Harap gunakan SKU lain.`
      );
    }

    const defaultImage = prodType === 'PUPUK'
      ? 'https://images.unsplash.com/photo-1592417817098-8f3d6ef171bb?auto=format&fit=crop&w=600&q=80'
      : 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80';

    const numStock = Number(stock || 0);

    const newProduct = await prisma.product.create({
      data: {
        sku: String(sku).trim(),
        categoryId: finalCategoryId,
        name: String(name).trim(),
        brand: (brand || 'PT Cahya Agro Niaga Tumbuh Indah Kurnia').trim(),
        type: prodType,
        description: description ? String(description).trim() : null,
        registrationNumber: String(registrationNumber).trim(),
        activeIngredient: (activeIngredient || '-').trim(),
        dosageInstruction: (dosageInstruction || '-').trim(),
        targetPestsOrCrops: targetPestsOrCrops ? String(targetPestsOrCrops).trim() : null,
        safetyClassification: safetyClassification ? String(safetyClassification).trim() : null,
        unit: unit || (prodType === 'PUPUK' ? 'Sak' : 'Botol'),
        packagingSize: packagingSize || (prodType === 'PUPUK' ? '50 Kg' : '250 ml'),
        price: Number(price),
        stock: numStock,
        imageUrl: imageUrl || defaultImage,
        isActive: true,
      },
      include: {
        category: true,
      },
    });

    // Otomatis buat Batch Fisik awal jika stok > 0 untuk mendukung Use Case Gudang FEFO
    if (numStock > 0) {
      const cleanSku = String(sku).replace(/[^a-zA-Z0-9]/g, '').slice(-6) || 'BATCH';
      const batchNumber = `BATCH-${new Date().getFullYear()}-${cleanSku}`;
      
      try {
        await prisma.inventoryBatch.create({
          data: {
            productId: newProduct.id,
            batchNumber,
            currentStock: numStock,
            allocatedStock: 0,
            expirationDate: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000), // 2 Tahun
            warehouseLocation: prodType === 'PUPUK' ? 'Gudang Palet A - Blok 1' : 'Gudang Utama - Rak B2',
            status: 'AVAILABLE',
          },
        });
      } catch (batchErr) {
        console.warn('Gagal membuat batch awal:', batchErr.message);
      }
    }

    const responseData = {
      ...newProduct,
      category: newProduct.category?.name,
      totalAvailableStock: numStock,
    };

    return sendSuccess(res, 201, 'Data produk baru berhasil disimpan ke database.', responseData);
  } catch (error) {
    next(error);
  }
};

// 4. Mengelola Produk: Update Data Produk (Admin_Penjualan)
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      sku,
      categoryId,
      category,
      name,
      brand,
      type,
      description,
      registrationNumber,
      activeIngredient,
      dosageInstruction,
      targetPestsOrCrops,
      safetyClassification,
      unit,
      packagingSize,
      price,
      stock,
      imageUrl,
    } = req.body;

    const numId = Number(id);
    let existing = null;
    if (!isNaN(numId) && Number.isInteger(numId) && numId < 2147483647) {
      existing = await prisma.product.findUnique({
        where: { id: numId },
      });
    }
    if (!existing) {
      existing = await prisma.product.findUnique({
        where: { sku: String(id).trim() },
      });
    }

    if (!existing) {
      return sendError(res, 404, 'Produk tidak ditemukan untuk diperbarui.');
    }

    const prodType = type ? type.toUpperCase() : existing.type;

    // Resolusi Kategori jika dikirim
    let finalCategoryId = categoryId ? Number(categoryId) : existing.categoryId;
    if (category) {
      const categoryName = String(category).trim();
      const cat = await prisma.category.upsert({
        where: { name: categoryName },
        update: {},
        create: {
          name: categoryName,
          type: prodType,
          description: `Kategori ${categoryName}`,
        },
      });
      finalCategoryId = cat.id;
    }

    const updateData = {};
    if (sku) updateData.sku = String(sku).trim();
    if (name) updateData.name = String(name).trim();
    if (brand !== undefined) updateData.brand = String(brand).trim();
    if (type) updateData.type = prodType;
    if (finalCategoryId) updateData.categoryId = finalCategoryId;
    if (description !== undefined) updateData.description = description;
    if (registrationNumber) updateData.registrationNumber = String(registrationNumber).trim();
    if (activeIngredient !== undefined && activeIngredient !== null) updateData.activeIngredient = String(activeIngredient).trim() || '-';
    if (dosageInstruction !== undefined && dosageInstruction !== null) updateData.dosageInstruction = String(dosageInstruction).trim() || '-';
    if (targetPestsOrCrops !== undefined) updateData.targetPestsOrCrops = targetPestsOrCrops;
    if (safetyClassification !== undefined) updateData.safetyClassification = safetyClassification;
    if (unit) updateData.unit = unit;
    if (packagingSize) updateData.packagingSize = packagingSize;
    if (price !== undefined) updateData.price = Number(price);
    if (stock !== undefined) updateData.stock = Number(stock);
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id: existing.id },
        data: updateData,
        include: { category: true },
      });

      // Sinkronkan stok batch gudang apabila Admin memperbarui stok master produk
      if (stock !== undefined) {
        const targetStock = Math.max(0, Number(stock));
        const batches = await tx.inventoryBatch.findMany({
          where: { productId: existing.id },
          orderBy: { expirationDate: 'asc' },
        });

        if (batches.length === 1) {
          await tx.inventoryBatch.update({
            where: { id: batches[0].id },
            data: {
              currentStock: targetStock,
              status: targetStock <= 0 ? 'DEPLETED' : 'AVAILABLE',
            },
          });
        } else if (batches.length > 1) {
          const currentTotal = batches.reduce((s, b) => s + Number(b.currentStock || 0), 0);
          let delta = targetStock - currentTotal;
          if (delta > 0) {
            await tx.inventoryBatch.update({
              where: { id: batches[batches.length - 1].id },
              data: {
                currentStock: Number(batches[batches.length - 1].currentStock || 0) + delta,
                status: 'AVAILABLE',
              },
            });
          } else if (delta < 0) {
            let toReduce = Math.abs(delta);
            for (const b of batches) {
              if (toReduce <= 0) break;
              const take = Math.min(Number(b.currentStock || 0), toReduce);
              const nextVal = Number(b.currentStock || 0) - take;
              await tx.inventoryBatch.update({
                where: { id: b.id },
                data: {
                  currentStock: nextVal,
                  status: nextVal <= 0 ? 'DEPLETED' : 'AVAILABLE',
                },
              });
              toReduce -= take;
            }
          }
        }
      }

      return prod;
    });

    return sendSuccess(res, 200, 'Data produk berhasil diperbarui di database.', {
      ...updated,
      category: updated.category?.name,
    });
  } catch (error) {
    next(error);
  }
};

// 5. Mengelola Produk: Hapus Produk (Admin_Penjualan)
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const numId = Number(id);
    let existing = null;
    if (!isNaN(numId) && Number.isInteger(numId) && numId < 2147483647) {
      existing = await prisma.product.findUnique({
        where: { id: numId },
      });
    }
    if (!existing) {
      existing = await prisma.product.findUnique({
        where: { sku: String(id).trim() },
      });
    }

    if (!existing) {
      return sendError(res, 404, 'Produk tidak ditemukan.');
    }

    // Cek apakah produk memiliki relasi pesanan
    const orderItemsCount = await prisma.orderItem.count({
      where: { productId: existing.id },
    });

    if (orderItemsCount > 0) {
      // Soft delete jika pernah dipesan agar riwayat faktur tetap valid
      await prisma.product.update({
        where: { id: existing.id },
        data: { isActive: false },
      });
      return sendSuccess(res, 200, 'Produk dinonaktifkan dari katalog karena memiliki riwayat transaksi.');
    }

    // Hard delete jika belum pernah ada transaksi
    await prisma.inventoryBatch.deleteMany({
      where: { productId: existing.id },
    });

    await prisma.product.delete({
      where: { id: existing.id },
    });

    return sendSuccess(res, 200, 'Data produk berhasil dihapus dari database.');
  } catch (error) {
    next(error);
  }
};

// 6. Kategori Produk
const getCategories = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
    return sendSuccess(res, 200, 'Daftar kategori berhasil dimuat.', categories);
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, type = 'PUPUK', description } = req.body;

    if (!name) {
      return sendError(res, 400, 'Nama kategori wajib diisi.');
    }

    const cat = await prisma.category.upsert({
      where: { name: String(name).trim() },
      update: { type: type.toUpperCase(), description },
      create: {
        name: String(name).trim(),
        type: type.toUpperCase(),
        description,
      },
    });

    return sendSuccess(res, 201, 'Kategori berhasil disimpan ke database.', cat);
  } catch (error) {
    next(error);
  }
};

// 7. Mencatat Batch & Tanggal Kedaluwarsa (Petugas_Gudang)
const addInventoryBatch = async (req, res, next) => {
  try {
    const { id } = req.params; // Product ID
    const { batchNumber, currentStock, expirationDate, warehouseLocation } = req.body;

    if (!batchNumber || !currentStock || !expirationDate) {
      return sendError(res, 400, 'Nomor Batch, Jumlah Stok, dan Tanggal Kedaluwarsa wajib diisi.');
    }

    const batch = await prisma.inventoryBatch.create({
      data: {
        productId: Number(id),
        batchNumber,
        currentStock: Number(currentStock),
        expirationDate: new Date(expirationDate),
        warehouseLocation: warehouseLocation || 'GUDANG UTAMA RAK A1',
        status: 'AVAILABLE',
      },
    });

    // Update total stok pada produk
    await prisma.product.update({
      where: { id: Number(id) },
      data: {
        stock: {
          increment: Number(currentStock),
        },
      },
    });

    return sendSuccess(res, 201, 'Batch inventaris dan tanggal kedaluwarsa berhasil dicatat ke database.', batch);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  createCategory,
  addInventoryBatch,
};
