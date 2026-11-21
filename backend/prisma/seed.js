const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Roles
  const rolesData = [
    { name: 'Pelanggan', description: 'Aktor pembeli / mitra kelompok tani' },
    { name: 'Admin_Penjualan', description: 'Admin pemasaran, katalog produk & verifikasi pesanan' },
    { name: 'Petugas_Gudang', description: 'Petugas logistik, FEFO & mutasi barang gudang' },
    { name: 'Kepala_Cabang', description: 'Pimpinan eksekutif pengawas cabang' },
  ];

  const roles = {};
  for (const r of rolesData) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: {},
      create: r,
    });
    roles[r.name] = role;
  }
  console.log('✅ Roles seeded.');

  // 2. Users
  const salt = await bcrypt.genSalt(10);
  const usersData = [
    {
      fullName: 'H. Sudirman',
      email: 'petani.subur@gmail.com',
      password: 'rahasia123',
      roleId: roles['Pelanggan'].id,
      phoneNumber: '081298457812',
      address: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
      city: 'Jambi',
    },
    {
      fullName: 'ZULKARNAIN',
      email: 'admin.sales@cahyaagroniaga.com',
      password: 'admin123',
      roleId: roles['Admin_Penjualan'].id,
      phoneNumber: '081399881122',
      address: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
      city: 'Jambi',
    },
    {
      fullName: 'BURDIANSYAH PAUZI',
      email: 'gudang.pupuk@cahyaagroniaga.com',
      password: 'gudang123',
      roleId: roles['Petugas_Gudang'].id,
      phoneNumber: '087812398451',
      address: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
      city: 'Jambi',
    },
    {
      fullName: 'M KURDANI FAUZI',
      email: 'kepala.cabang@cahyaagroniaga.com',
      password: 'pimpinan123',
      roleId: roles['Kepala_Cabang'].id,
      phoneNumber: '081198765432',
      address: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
      city: 'Jambi',
    },
  ];

  const users = {};
  for (const u of usersData) {
    const passwordHash = await bcrypt.hash(u.password, salt);
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { passwordHash, fullName: u.fullName, address: u.address, city: u.city },
      create: {
        fullName: u.fullName,
        email: u.email,
        passwordHash,
        roleId: u.roleId,
        phoneNumber: u.phoneNumber,
        address: u.address,
        city: u.city,
      },
    });
    users[u.email] = user;
  }
  console.log('✅ Users seeded.');

  // 3. Categories
  const categoriesData = [
    { name: 'Pupuk Majemuk Anorganik', type: 'PUPUK', description: 'Pupuk kimia majemuk berkadar NPK seimbang' },
    { name: 'Pupuk Organik Hayati', type: 'PUPUK', description: 'Pupuk hayati mikroba penyubur biologi tanah' },
    { name: 'Pupuk Tunggal Nitrogen', type: 'PUPUK', description: 'Pupuk sumber nitrogen murni seperti Urea' },
    { name: 'Insektisida Kontak & Lambung', type: 'PESTISIDA', description: 'Insektisida pembasmi ulat, wereng dan hama serangga' },
    { name: 'Fungisida Sistemik', type: 'PESTISIDA', description: 'Fungisida pengendali jamur, bercak daun dan blast' },
    { name: 'Herbisida Non-Selektif', type: 'PESTISIDA', description: 'Herbisida pengendali gulma liar pratanam' },
  ];

  const categories = {};
  for (const c of categoriesData) {
    const cat = await prisma.category.upsert({
      where: { name: c.name },
      update: {},
      create: c,
    });
    categories[c.name] = cat;
  }
  console.log('✅ Categories seeded.');

  // 4. Products
  const productsData = [
    {
      sku: 'PPK-NPK-001',
      name: 'Pupuk NPK Phonska Plus 15-15-15 + Zinc',
      brand: 'Petrokimia Gresik',
      type: 'PUPUK',
      categoryName: 'Pupuk Majemuk Anorganik',
      registrationNumber: 'RI. 01012019488',
      activeIngredient: 'N: 15%, P2O5: 15%, K2O: 15%, Sulfur: 9%, Zinc: 2.000 ppm',
      dosageInstruction: 'Dosis: 250 - 350 Kg/Ha. Taburkan merata saat pemupukan dasar (0-7 HST) dan susulan (21-28 HST).',
      targetPestsOrCrops: 'Padi Sawah, Jagung Hibrida, Bawang Merah, Kedelai.',
      safetyClassification: 'Aman - Pupuk Anorganik Standar SNI',
      unit: 'Sak',
      packagingSize: '50 Kg',
      price: 360000,
      stock: 45,
      imageUrl: 'https://images.unsplash.com/photo-1585314062604-1a357de8b000?auto=format&fit=crop&w=600&q=80',
    },
    {
      sku: 'PST-INS-002',
      name: 'Insektisida Prevathon 50 SC',
      brand: 'FMC Agricultural Solutions',
      type: 'PESTISIDA',
      categoryName: 'Insektisida Kontak & Lambung',
      registrationNumber: 'RI. 01010120072895',
      activeIngredient: 'Klorantraniliprol (chlorantraniliprole) 50 g/l',
      dosageInstruction: '1.5 - 2.0 ml per liter air. Aplikasi semprot volume tinggi saat populasi ulat instar 1-2 mencapai ambang ekonomi.',
      targetPestsOrCrops: 'Penggerek Batang Padi, Ulat Grayak pada Cabai dan Jagung.',
      safetyClassification: 'Kelas IV - Relatif Aman Terhadap Predator Alami',
      unit: 'Botol',
      packagingSize: '250 ml',
      price: 185000,
      stock: 28,
      imageUrl: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80',
    },
    {
      sku: 'PPK-ORG-003',
      name: 'Pupuk Hayati Cair Petroganik Max Bio',
      brand: 'Petro Bio Solution',
      type: 'PUPUK',
      categoryName: 'Pupuk Organik Hayati',
      registrationNumber: 'RI. 02022020150',
      activeIngredient: 'Mikroba Pelarut Fosfat (Bacillus sp.), Penambat N (Azotobacter sp.) C-Organik > 15%',
      dosageInstruction: '3 - 5 ml per liter air. Kocorkan pada lubang tanam tiap 10-14 hari sekali guna restorasi kesuburan biologi tanah.',
      targetPestsOrCrops: 'Hortikultura Buah (Melon, Semangka), Sayuran Daun, Palawija.',
      safetyClassification: 'Sangat Aman - 100% Organik Ramah Lingkungan',
      unit: 'Jerigen',
      packagingSize: '5 Liter',
      price: 125000,
      stock: 60,
      imageUrl: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
    },
    {
      sku: 'PST-FNG-004',
      name: 'Fungisida Amistartop 325 SC',
      brand: 'Syngenta',
      type: 'PESTISIDA',
      categoryName: 'Fungisida Sistemik',
      registrationNumber: 'RI. 01020120052228',
      activeIngredient: 'Azoksistrobin 200 g/l + Difenokonazol 125 g/l',
      dosageInstruction: '0.5 - 1.0 ml per liter air. Disemprotkan preventif sebelum serangan bercak daun atau hawar pelepah meluas.',
      targetPestsOrCrops: 'Penyakit Hawar Daun, Blas Padi, Antraknosa Cabai.',
      safetyClassification: 'Kelas III - Cukup Berbahaya (Wajib APD Lengkap)',
      unit: 'Botol',
      packagingSize: '100 ml',
      price: 135000,
      stock: 19,
      imageUrl: 'https://images.unsplash.com/photo-1597916829826-02e5bb4a54e0?auto=format&fit=crop&w=600&q=80',
    },
    {
      sku: 'PST-HRB-005',
      name: 'Herbisida Gramoxone 276 SL',
      brand: 'Syngenta Crop Protection',
      type: 'PESTISIDA',
      categoryName: 'Herbisida Non-Selektif',
      registrationNumber: 'RI. 010301197416',
      activeIngredient: 'Parakuat Diklorida 276 g/l (setara ion parakuat 200 g/l)',
      dosageInstruction: '1.5 - 2.5 liter/Ha (15-20 ml per tangki 16L). Hindari terkena bagian hijau tanaman pokok.',
      targetPestsOrCrops: 'Gulma berdaun lebar dan sempit pada lahan tanpa tanaman (TOT).',
      safetyClassification: 'Kelas I B - Sangat Berbahaya (Terbatas)',
      unit: 'Botol',
      packagingSize: '1 Liter',
      price: 95000,
      stock: 34,
      imageUrl: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80',
    },
  ];

  const products = {};
  for (const p of productsData) {
    const cat = categories[p.categoryName] || categories['Pupuk Majemuk Anorganik'];
    const { categoryName, ...rest } = p;
    const prod = await prisma.product.upsert({
      where: { sku: p.sku },
      update: { ...rest, categoryId: cat.id },
      create: { ...rest, categoryId: cat.id },
    });
    products[p.sku] = prod;
  }
  console.log('✅ Products seeded.');

  // 5. Batches
  const batchesData = [
    {
      productId: products['PST-INS-002'].id,
      batchNumber: 'BATCH-2024-PV882',
      currentStock: 48,
      allocatedStock: 8,
      expirationDate: new Date('2026-12-15'),
      receivedDate: new Date('2024-12-10'),
      warehouseLocation: 'Gudang Utama - Rak B2 (B3 Pestisida Terisolasi)',
    },
    {
      productId: products['PPK-NPK-001'].id,
      batchNumber: 'BATCH-2025-NPK109',
      currentStock: 120,
      allocatedStock: 15,
      expirationDate: new Date('2028-06-30'),
      receivedDate: new Date('2025-06-01'),
      warehouseLocation: 'Gudang Palet A - Blok 1 (Pupuk Karungan)',
    },
    {
      productId: products['PST-FNG-004'].id,
      batchNumber: 'BATCH-2024-AMS041',
      currentStock: 19,
      allocatedStock: 0,
      expirationDate: new Date('2026-11-20'),
      receivedDate: new Date('2024-11-15'),
      warehouseLocation: 'Gudang Utama - Rak B4',
    },
    {
      productId: products['PST-HRB-005'].id,
      batchNumber: 'BATCH-2025-GRX912',
      currentStock: 65,
      allocatedStock: 5,
      expirationDate: new Date('2027-08-25'),
      receivedDate: new Date('2025-08-10'),
      warehouseLocation: 'Gudang Utama - Rak B1',
    },
  ];

  for (const b of batchesData) {
    await prisma.inventoryBatch.upsert({
      where: {
        uq_product_batch: {
          productId: b.productId,
          batchNumber: b.batchNumber,
        },
      },
      update: {},
      create: b,
    });
  }
  console.log('✅ Batches seeded.');

  // 6. Initial Order
  const order1 = await prisma.order.upsert({
    where: { orderNumber: 'ORD-20261102-88192' },
    update: {
      shippingAddress: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
    },
    create: {
      orderNumber: 'ORD-20261102-88192',
      userId: users['petani.subur@gmail.com'].id,
      customerName: 'H. Sudirman (Poktan Tani Jaya)',
      recipientName: 'H. Sudirman (Poktan Tani Jaya)',
      customerPhone: '081298457812',
      recipientPhone: '081298457812',
      shippingAddress: 'Kompleks Jambi Trade Centre, Jalan Lingkar Selatan Blok D No. 17 19, Kenali Asam Bawah, Kota Baru, Kota Jambi, Jambi',
      shippingCourier: 'Mobil Operasional Kantor Cabang',
      shippingNotes: 'Kebutuhan pemupukan musim tanam I - Poktan Tani Jaya',
      trackingNumber: 'SJ-OPR-20261102-88192',
      status: 'DIKIRIM',
      paymentStatus: 'PAID',
      paymentMethod: 'BRI_VA',
      totalAmount: 545000,
      shippingCost: 25000,
      grandTotal: 570000,
    },
  });

  await prisma.invoice.upsert({
    where: { orderId: order1.id },
    update: {},
    create: {
      invoiceNumber: 'INV-20261102-0045',
      orderId: order1.id,
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      amountPaid: 570000,
      status: 'PAID',
    },
  });

  console.log('✅ Orders and Invoices seeded.');
  console.log('🎉 Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
