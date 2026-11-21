-- ============================================================================
-- SKEMA BASIS DATA POSTGRESQL (DDL)
-- Aplikasi E-Commerce Pupuk dan Pestisida Berbasis Web
-- ============================================================================

-- Ekstensi UUID (opsional, jika menggunakan UUID)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABEL ROLES (Hak Akses Multi-Aktor)
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE, -- 'Pelanggan', 'Admin_Penjualan', 'Petugas_Gudang', 'Kepala_Cabang'
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABEL USERS (Pengguna Sistem)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone_number VARCHAR(25),
    password_hash VARCHAR(255) NOT NULL,
    address TEXT,
    city VARCHAR(100),
    province VARCHAR(100),
    postal_code VARCHAR(15),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role_id ON users(role_id);

-- 3. TABEL PASSWORD RESETS (Fitur Lupa Password <<extend>> Login)
CREATE TABLE password_resets (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_password_resets_token ON password_resets(token);

-- 4. TABEL PRODUCT CATEGORIES
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('PUPUK', 'PESTISIDA', 'ALAT_PERTANIAN')),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. TABEL PRODUCTS (Pupuk & Pestisida dengan Data Teknis Khusus)
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    sku VARCHAR(50) NOT NULL UNIQUE,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    name VARCHAR(200) NOT NULL,
    brand VARCHAR(100),
    type VARCHAR(50) NOT NULL CHECK (type IN ('PUPUK', 'PESTISIDA')),
    description TEXT,
    
    -- Informasi Teknis & Kepatuhan Regulasi (Khusus Pupuk & Pestisida)
    registration_number VARCHAR(100) NOT NULL, -- Nomor Izin Edar Kementan RI
    active_ingredient TEXT NOT NULL,           -- Bahan Aktif & Konsentrasi (e.g., 'Klorantraniliprol 50g/l' atau 'N: 16%, P2O5: 16%, K2O: 16%')
    dosage_instruction TEXT NOT NULL,          -- Petunjuk Dosis dan Cara Aplikasi
    target_pests_or_crops TEXT,                -- Sasaran Hama / Tanaman Rekomendasi
    safety_classification VARCHAR(100),        -- Klasifikasi Toksisitas / Bahaya (e.g., 'Kelas II - Berbahaya')
    
    unit VARCHAR(20) NOT NULL,                 -- 'Botol', 'Sak', 'Jerigen', 'Kg', 'Liter'
    packaging_size VARCHAR(50) NOT NULL,       -- '1 Liter', '50 Kg', '500 ml', '100 Gram'
    price NUMERIC(15, 2) NOT NULL CHECK (price >= 0),
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_type ON products(type);
CREATE INDEX idx_products_sku ON products(sku);

-- 6. TABEL INVENTORY / BATCHES (Pengelolaan Gudang & Tanggal Kedaluwarsa)
CREATE TABLE inventory_batches (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    batch_number VARCHAR(100) NOT NULL,
    current_stock INTEGER NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
    allocated_stock INTEGER NOT NULL DEFAULT 0 CHECK (allocated_stock >= 0),
    expiration_date DATE NOT NULL,             -- Tanggal Kedaluwarsa Efektivitas Bahan Aktif
    received_date DATE NOT NULL DEFAULT CURRENT_DATE,
    warehouse_location VARCHAR(100),           -- Lokasi Rak / Blok Gudang
    status VARCHAR(50) DEFAULT 'AVAILABLE' CHECK (status IN ('AVAILABLE', 'EXPIRED', 'QUARANTINED', 'DEPLETED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_product_batch UNIQUE (product_id, batch_number)
);

CREATE INDEX idx_inventory_product_id ON inventory_batches(product_id);
CREATE INDEX idx_inventory_exp_date ON inventory_batches(expiration_date);

-- 7. TABEL ORDERS (Transaksi Pesanan)
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    order_number VARCHAR(60) NOT NULL UNIQUE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    order_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) NOT NULL DEFAULT 'MENUNGGU_PEMBAYARAN' CHECK (
        status IN (
            'MENUNGGU_PEMBAYARAN',
            'DIBAYAR',
            'DIPROSES_GUDANG',
            'SIAP_DIKIRIM',
            'DIKIRIM',
            'SELESAI',
            'DIBATALKAN'
        )
    ),
    payment_status VARCHAR(50) NOT NULL DEFAULT 'UNPAID' CHECK (
        payment_status IN ('UNPAID', 'PAID', 'REFUNDED', 'EXPIRED')
    ),
    payment_method VARCHAR(50),
    total_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
    shipping_cost NUMERIC(15, 2) NOT NULL DEFAULT 0,
    grand_total NUMERIC(15, 2) NOT NULL DEFAULT 0,
    
    -- Informasi Pengiriman
    recipient_name VARCHAR(150) NOT NULL,
    recipient_phone VARCHAR(25) NOT NULL,
    shipping_address TEXT NOT NULL,
    shipping_courier VARCHAR(100),
    tracking_number VARCHAR(100),
    shipping_notes TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_order_number ON orders(order_number);

-- 8. TABEL ORDER_ITEMS (Item Detail Pesanan)
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    batch_id INTEGER REFERENCES inventory_batches(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(15, 2) NOT NULL CHECK (unit_price >= 0),
    subtotal NUMERIC(15, 2) NOT NULL CHECK (subtotal >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- 9. TABEL INVOICES (Pengelolaan Faktur Pembelian & Penjualan)
CREATE TABLE invoices (
    id SERIAL PRIMARY KEY,
    invoice_number VARCHAR(60) NOT NULL UNIQUE,
    order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    issued_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    payment_received_date TIMESTAMP WITH TIME ZONE,
    amount_paid NUMERIC(15, 2) NOT NULL DEFAULT 0,
    pdf_url VARCHAR(500),
    status VARCHAR(50) DEFAULT 'ISSUED' CHECK (status IN ('ISSUED', 'PAID', 'CANCELLED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SEED DATA AWAL (Roles, User Demo, Kategori)
-- ============================================================================
INSERT INTO roles (name, description) VALUES
('Pelanggan', 'Pengguna akhir/petani pembeli produk pupuk & pestisida'),
('Admin_Penjualan', 'Administrator operasional penjualan, invoice, dan data pelanggan'),
('Petugas_Gudang', 'Pengelola fisik stok inventaris, batch, dan tanggal kedaluwarsa'),
('Kepala_Cabang', 'Pimpinan manajerial pemantau performa penjualan dan laporan rekap');

INSERT INTO categories (name, type, description) VALUES
('Pupuk Makro Tunggal & Majemuk', 'PUPUK', 'Pupuk NPK, Urea, TSP, ZA, KCL dan pelengkap hara makro'),
('Pupuk Organik & Hayati', 'PUPUK', 'Pupuk kompos terfermentasi, pupuk cair organik, dan mikroba penyubur'),
('Insektisida', 'PESTISIDA', 'Pengendali hama serangga tanaman pertanian'),
('Fungisida', 'PESTISIDA', 'Pengendali penyakit jamur dan cendawan pada tanaman'),
('Herbisida', 'PESTISIDA', 'Pengendali gulma dan rumput liar berdaya basmi terukur');
