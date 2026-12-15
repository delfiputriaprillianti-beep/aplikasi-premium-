# Entity Relationship Diagram (ERD) & Data Modeling — TrustApp

> **Versi Dokumen**: 1.0  
> **Tanggal**: 15 Desember 2026  
> **DBMS**: PostgreSQL 16+  
> **Konvensi Moneter**: Semua nominal Rupiah disimpan sebagai `BIGINT` (satuan penuh IDR, tanpa desimal/float) untuk mencegah *floating-point rounding error*.

---

## 1. Visual Diagram Relasi Data (`erDiagram`)

```mermaid
erDiagram
    admins {
        bigint id PK
        varchar name
        varchar email UK
        varchar password
        varchar role
        boolean is_active
        timestamp last_login_at
        timestamp created_at
        timestamp updated_at
    }

    categories {
        bigint id PK
        varchar name
        varchar slug UK
        text description
        varchar icon
        int sort_order
        boolean is_active
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    products {
        bigint id PK
        bigint category_id FK
        varchar name
        varchar slug UK
        varchar short_description
        text description
        varchar image_path
        boolean is_featured
        boolean is_active
        int sort_order
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    product_variants {
        bigint id PK
        bigint product_id FK
        varchar name
        varchar duration_label
        varchar account_type
        bigint price
        bigint cost_price
        boolean is_available
        boolean is_active
        int sort_order
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    payment_methods {
        bigint id PK
        varchar name
        varchar type
        varchar account_number
        varchar account_holder
        varchar qris_image_path
        text instructions
        boolean is_active
        int sort_order
        timestamp created_at
        timestamp updated_at
    }

    orders {
        bigint id PK
        varchar order_code UK
        varchar source
        varchar customer_email
        varchar customer_phone
        varchar customer_name
        bigint payment_method_id FK
        varchar payment_method_snapshot
        bigint subtotal
        bigint discount_amount
        bigint grand_total
        varchar status
        text customer_note
        text admin_note
        bigint created_by_admin_id FK
        bigint updated_by_admin_id FK
        timestamp paid_at
        timestamp completed_at
        timestamp cancelled_at
        timestamp created_at
        timestamp updated_at
    }

    order_items {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        bigint product_variant_id FK
        varchar product_name_snapshot
        varchar variant_name_snapshot
        varchar duration_snapshot
        varchar account_type_snapshot
        bigint unit_price
        bigint unit_cost_price
        int quantity
        bigint line_total
        timestamp created_at
        timestamp updated_at
    }

    order_status_logs {
        bigint id PK
        bigint order_id FK
        varchar from_status
        varchar to_status
        text note
        bigint changed_by_admin_id FK
        timestamp created_at
    }

    contact_messages {
        bigint id PK
        varchar name
        varchar email
        varchar phone
        varchar subject
        text message
        varchar status
        text admin_reply_note
        bigint handled_by_admin_id FK
        timestamp created_at
        timestamp updated_at
    }

    store_settings {
        bigint id PK
        varchar key UK
        text value
        varchar group
        timestamp updated_at
    }

    categories ||--o{ products : "has_many"
    products ||--o{ product_variants : "has_many"
    payment_methods ||--o{ orders : "used_in"
    orders ||--|{ order_items : "contains"
    products ||--o{ order_items : "referenced_by"
    product_variants ||--o{ order_items : "referenced_by"
    orders ||--o{ order_status_logs : "tracks"
    admins ||--o{ orders : "creates_or_updates"
    admins ||--o{ order_status_logs : "logs"
    admins ||--o{ contact_messages : "handles"
```

---

## 2. Definisi Detail Tabel & Aturan Bisnis

### 2.1 `admins`
Menyimpan akun pengelola Dashboard Admin / POS. Tidak digunakan untuk pelanggan.
- `id` (`BIGSERIAL PRIMARY KEY`)
- `name` (`VARCHAR(100) NOT NULL`)
- `email` (`VARCHAR(150) UNIQUE NOT NULL`)
- `password` (`VARCHAR(255) NOT NULL` — Argon2id / Bcrypt cost >= 12)
- `role` (`VARCHAR(30) NOT NULL DEFAULT 'admin'` — enum: `super_admin`, `admin`, `cashier`)
- `is_active` (`BOOLEAN NOT NULL DEFAULT TRUE`)
- `last_login_at` (`TIMESTAMPTZ NULL`)

### 2.2 `categories`
Mengelompokkan aplikasi premium (mis. Video Editing, Desain Grafis, Musik & Hiburan, Produktivitas).
- `slug` (`VARCHAR(120) UNIQUE NOT NULL`)
- `sort_order` (`INTEGER NOT NULL DEFAULT 0`)
- `deleted_at` (`TIMESTAMPTZ NULL` — Soft delete agar historis produk tidak rusak)

### 2.3 `products`
Katalog aplikasi premium (mis. CapCut Pro, Alight Motion Pro, Canva Pro).
- `category_id` (`BIGINT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT`)
- `slug` (`VARCHAR(150) UNIQUE NOT NULL`)
- `image_path` (`VARCHAR(255) NULL`)
- `is_featured` (`BOOLEAN NOT NULL DEFAULT FALSE`)
- `is_active` (`BOOLEAN NOT NULL DEFAULT TRUE`)
- `deleted_at` (`TIMESTAMPTZ NULL`)

### 2.4 `product_variants`
Pilihan paket/durasi/tipe akun dari setiap produk (mis. 1 Bulan Sharing, 1 Bulan Private, 1 Tahun Private).
- `product_id` (`BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE`)
- `name` (`VARCHAR(120) NOT NULL`, mis. `1 Bulan Private`)
- `duration_label` (`VARCHAR(60) NOT NULL`, mis. `30 Hari`, `1 Tahun`)
- `account_type` (`VARCHAR(30) NOT NULL`, enum: `private`, `sharing`, `invite`, `voucher`)
- `price` (`BIGINT NOT NULL CHECK (price >= 0)`) — Harga jual ke pelanggan
- `cost_price` (`BIGINT NOT NULL DEFAULT 0 CHECK (cost_price >= 0)`) — Harga modal opsional untuk laporan profit Admin (tidak pernah diekspos ke API publik)
- `is_available` (`BOOLEAN NOT NULL DEFAULT TRUE`) — Menandai stok tersedia/habis
- `is_active` (`BOOLEAN NOT NULL DEFAULT TRUE`)
- `deleted_at` (`TIMESTAMPTZ NULL`)

### 2.5 `payment_methods`
Metode pembayaran yang tampil saat pelanggan selesai membuat pesanan & di Kasir POS.
- `type` (`VARCHAR(30) NOT NULL`, enum: `qris`, `bank_transfer`, `ewallet`, `cash`)
- `account_number` (`VARCHAR(80) NULL`)
- `account_holder` (`VARCHAR(120) NULL`)
- `qris_image_path` (`VARCHAR(255) NULL`)
- `instructions` (`TEXT NULL`)
- `is_active` (`BOOLEAN NOT NULL DEFAULT TRUE`)

### 2.6 `orders`
Inti pencatatan transaksi POS (baik dari Storefront Guest maupun Kasir POS Manual Admin).
- `order_code` (`VARCHAR(32) UNIQUE NOT NULL`, format contoh: `TA-20261215-7K9M`)
- `source` (`VARCHAR(20) NOT NULL DEFAULT 'web'`, enum: `web`, `pos_manual`)
- `customer_email` (`VARCHAR(150) NOT NULL` — disimpan lowercase hasil normalisasi)
- `customer_phone` (`VARCHAR(25) NOT NULL` — disimpan format E.164 tanpa `+`, mis. `6281234567890`)
- `customer_name` (`VARCHAR(100) NULL` — opsional, berguna pada POS manual)
- `payment_method_id` (`BIGINT NULL REFERENCES payment_methods(id) ON DELETE SET NULL`)
- `payment_method_snapshot` (`VARCHAR(100) NOT NULL` — menjaga riwayat nama metode bayar meski master diubah)
- `subtotal`, `discount_amount`, `grand_total` (`BIGINT NOT NULL CHECK (>= 0)`)
- `status` (`VARCHAR(30) NOT NULL DEFAULT 'pending_payment'`, enum: `pending_payment`, `waiting_verification`, `processing`, `completed`, `cancelled`, `expired`)
- `customer_note`, `admin_note` (`TEXT NULL`)
- `created_by_admin_id`, `updated_by_admin_id` (`BIGINT NULL REFERENCES admins(id) ON DELETE SET NULL`)
- `paid_at`, `completed_at`, `cancelled_at` (`TIMESTAMPTZ NULL`)

### 2.7 `order_items`
Detail item transaksi dengan **snapshot** nama & harga saat transaksi terjadi (menjamin laporan penjualan historis tidak berubah bila harga produk diperbarui di masa depan).
- `order_id` (`BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE`)
- `product_id` (`BIGINT NULL REFERENCES products(id) ON DELETE SET NULL`)
- `product_variant_id` (`BIGINT NULL REFERENCES product_variants(id) ON DELETE SET NULL`)
- `product_name_snapshot`, `variant_name_snapshot`, `duration_snapshot`, `account_type_snapshot` (`VARCHAR NOT NULL`)
- `unit_price`, `unit_cost_price`, `line_total` (`BIGINT NOT NULL`)
- `quantity` (`INTEGER NOT NULL CHECK (quantity > 0)`)

### 2.8 `order_status_logs`
Jejak audit setiap perubahan status pesanan (juga ditampilkan ringkas sebagai timeline di halaman **Cek Pembelian**).
- `order_id` (`BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE`)
- `from_status` (`VARCHAR(30) NULL`)
- `to_status` (`VARCHAR(30) NOT NULL`)
- `note` (`TEXT NULL`)
- `changed_by_admin_id` (`BIGINT NULL REFERENCES admins(id) ON DELETE SET NULL`)
- `created_at` (`TIMESTAMPTZ NOT NULL`)

### 2.9 `contact_messages`
Pesan masuk dari halaman Kontak publik.
- `status` (`VARCHAR(20) NOT NULL DEFAULT 'unread'`, enum: `unread`, `read`, `replied`)
- `handled_by_admin_id` (`BIGINT NULL REFERENCES admins(id) ON DELETE SET NULL`)

### 2.10 `store_settings`
Konfigurasi dinamis toko berbasis key-value (mis. `whatsapp_admin_number`, `whatsapp_order_template`, `store_email`, `operating_hours`, `store_name`).

---

## 3. Strategi Indexing PostgreSQL

Untuk memastikan latensi API `< 200ms` baik pada Storefront maupun agregasi Laporan Penjualan:

| Tabel | Index | Tujuan |
| :--- | :--- | :--- |
| `products` | `idx_products_active_cat (is_active, category_id, sort_order)` | Query katalog publik & filter kategori cepat |
| `product_variants` | `idx_variants_product_active (product_id, is_active, is_available)` | Ambil varian aktif pada halaman detail produk |
| `orders` | `UNIQUE idx_orders_code (order_code)` | Lookup instan Cek Pembelian & pencarian transaksi |
| `orders` | `idx_orders_track_email (order_code, customer_email)` | Verifikasi kombinasi Kode Order + Email |
| `orders` | `idx_orders_track_phone (order_code, customer_phone)` | Verifikasi kombinasi Kode Order + Nomor HP |
| `orders` | `idx_orders_report_created (status, created_at DESC)` | Agregasi cepat Laporan Penjualan berdasarkan rentang tanggal & status |
| `orders` | `idx_orders_source_created (source, created_at DESC)` | Filter laporan Web vs POS Manual |
| `order_items` | `idx_order_items_order (order_id)` & `idx_order_items_product (product_id, created_at)` | Join detail order & agregasi produk terlaris |
| `order_status_logs` | `idx_status_logs_order (order_id, created_at ASC)` | Timeline progres pada Cek Pembelian & detail Admin |
