# Aplikasi E-Commerce Pupuk dan Pestisida Berbasis Web

Sistem e-commerce terintegrasi untuk penjualan pupuk dan pestisida dengan pembagian akses multi-aktor, manajemen inventaris batch & kedaluwarsa, pemenuhan izin legalitas Kementerian Pertanian RI, dan transaksi pesanan aman.

---

## 🌾 Aktor Sistem & Batasan Hak Akses (RBAC)

1. **Pelanggan (Petani/Pembeli)**
   - Registrasi Akun (*Akses publik, satu-satunya use case tanpa include Login*)
   - Mengelola Profil (`<<include>> Login`)
   - Melihat dan Mencari Produk (Publik/Pelanggan)
   - Melihat Informasi Teknis Produk (`<<extend>> Melihat dan Mencari Produk`)
   - Mengelola Keranjang (`<<include>> Login`)
   - Membuat Pesanan (`<<include>> Login`)
   - Melakukan Pembayaran (`<<include>> Login`)
   - Mengelola Pesanan & Riwayat Transaksi (`<<include>> Login`)

2. **Admin Penjualan**
   - Mengelola Produk (`<<include>> Login`)
   - Mengelola Data Pelanggan (`<<include>> Login`)
   - Mengelola Pengiriman & Nomor Resi Kargo (`<<include>> Login`)
   - Mengelola Pesanan (`<<include>> Login`)
   - Mengelola Invoice / Faktur Penjualan (`<<include>> Login`)

3. **Petugas Gudang**
   - Mengelola Persediaan Barang (`<<include>> Login`)
   - Mencatat Batch dan Tanggal Kedaluwarsa Bahan Aktif (`<<include>> Mengelola Persediaan Barang`)
   - Mengelola Stok Barang (`<<include>> Login`)
   - Menyiapkan Pesanan & Alokasi Fisik Barang (`<<include>> Login`)
   - Memantau Persediaan Gudang (`<<include>> Login`)

4. **Kepala Cabang**
   - Melihat Laporan Performa Toko (`<<include>> Login`)
   - Melihat Rekap Pesanan (`<<include>> Login`)
   - Mengekspor Laporan (`<<include>> Login`)

---

## 🛠️ Stack Teknologi
- **Backend:** Node.js & Express.js
- **Database:** SQLite (Embedded & Zero-Config bawaan) / PostgreSQL
- **ORM:** Prisma ORM
- **Autentikasi & Keamanan:** JWT (JSON Web Token), bcryptjs, Middleware RBAC
- **Frontend:** React (Vite)
- **Styling:** Tailwind CSS & Native CSS, Lucide Icons

---

## 🚀 Panduan Menjalankan Sistem

### 1. Inisialisasi & Menjalankan Backend
```bash
cd backend
npm install
# Sinkronkan skema dan seed data produk awal ke basis data
npm run prisma:push
npm run seed
# Jalankan server API
npm run dev
```
Backend berjalan di: `http://localhost:5000`

### 2. Menjalankan Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend berjalan di: `http://localhost:5173` (otomatis terhubung & tersinkronisasi langsung ke database backend).
