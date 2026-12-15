# API Contracts & Specifications — TrustApp

> **Versi Dokumen**: 1.0  
> **Tanggal**: 15 Desember 2026  
> **Base URL**: `/api/v1`  
> **Format**: `application/json` (UTF-8)  
> **Autentikasi Admin**: Laravel Sanctum SPA Cookie (`withCredentials: true`, `X-XSRF-TOKEN` via `GET /sanctum/csrf-cookie`)

---

## 1. Standar Amplop Respons (Response Envelope)

### Sukses (`200 OK`, `201 Created`)
```json
{
  "success": true,
  "message": "Pesanan berhasil dibuat.",
  "data": {},
  "meta": {
    "current_page": 1,
    "per_page": 15,
    "total": 42,
    "last_page": 3
  }
}
```
*(Objek `meta` hanya disertakan pada endpoint berpaginasi.)*

### Error Standar (`400`, `401`, `403`, `404`, `422`, `429`, `500`)
```json
{
  "success": false,
  "message": "Data yang dimasukkan tidak valid.",
  "error_code": "VALIDATION_ERROR",
  "errors": {
    "customer_email": ["Format email aktif tidak valid."]
  }
}
```
> **Aturan Keamanan**: Pada environment `production`, error `500` dilarang menampilkan stack trace, query SQL, atau path file server.

---

## 2. Endpoint Publik (Storefront Pelanggan — Tanpa Login)

### 2.1 Beranda & Pengaturan Publik
| Method | Endpoint | Rate Limit | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/public/home` | 60 req/min | Mengembalikan kategori aktif, produk unggulan, metode bayar aktif, dan info kontak toko (`whatsapp_number`, `operating_hours`, `email`). |
| `GET` | `/api/v1/public/categories` | 60 req/min | Daftar seluruh kategori aktif beserta jumlah produk aktif. |
| `GET` | `/api/v1/public/products` | 60 req/min | Katalog produk dengan query params: `?category=slug&search=capcut&sort=price_asc\|price_desc\|latest&page=1`. |
| `GET` | `/api/v1/public/products/{slug}` | 60 req/min | Detail produk lengkap dengan daftar varian aktif (`cost_price` tidak pernah disertakan) & metode pembayaran aktif. |
| `GET` | `/api/v1/public/payment-methods` | 60 req/min | Daftar metode pembayaran aktif (QRIS, Transfer Bank, E-Wallet). |

### 2.2 Pemesanan Guest (Tanpa Login)
- **Endpoint**: `POST /api/v1/public/orders`
- **Rate Limit**: `5 req / 10 min` per IP
- **Request Body**:
```json
{
  "customer_email": "budi@gmail.com",
  "customer_phone": "081234567890",
  "payment_method_id": 1,
  "customer_note": "Tolong proses cepat ya min",
  "items": [
    {
      "product_variant_id": 3,
      "quantity": 1
    }
  ]
}
```
- **Response (`201 Created`)**:
```json
{
  "success": true,
  "message": "Pesanan berhasil dibuat. Simpan Kode Order Anda untuk cek status pembelian.",
  "data": {
    "order_code": "TA-20261215-7K9M",
    "status": "pending_payment",
    "customer_email": "budi@gmail.com",
    "customer_phone": "6281234567890",
    "subtotal": 25000,
    "grand_total": 25000,
    "items": [
      {
        "product_name": "CapCut Pro",
        "variant_name": "1 Bulan Private",
        "duration_label": "30 Hari",
        "account_type": "private",
        "unit_price": 25000,
        "quantity": 1,
        "line_total": 25000
      }
    ],
    "payment_method": {
      "name": "QRIS TrustApp",
      "type": "qris",
      "account_number": null,
      "account_holder": "TrustApp Official",
      "qris_image_url": "https://api.trustapp.local/storage/payments/qris.png",
      "instructions": "Scan QRIS sesuai nominal total lalu klik tombol Konfirmasi WhatsApp."
    },
    "whatsapp_message": "Halo Admin TrustApp, saya ingin konfirmasi pesanan:\nKode Order: TA-20261215-7K9M\nProduk: CapCut Pro - 1 Bulan Private (x1)\nTotal: Rp 25.000\nEmail: budi@gmail.com\nNo HP: 6281234567890",
    "whatsapp_url": "https://wa.me/6281200000000?text=Halo%20Admin%20TrustApp...",
    "created_at": "2026-12-15T12:15:00+07:00"
  }
}
```

### 2.3 Cek Pembelian (Order Tracking Tanpa Login)
- **Endpoint**: `POST /api/v1/public/orders/track` *(menggunakan `POST` bukan `GET` agar `order_code`, email, dan nomor HP tidak tercatat di access logs/browser history URL)*
- **Rate Limit**: `15 req / 5 min` per IP
- **Request Body**:
```json
{
  "order_code": "TA-20261215-7K9M",
  "contact": "budi@gmail.com"
}
```
*(Field `contact` menerima **Email** ATAU **Nomor HP/WA** seperti `081234567890` / `6281234567890`.)*
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "message": "Data pembelian ditemukan.",
  "data": {
    "order_code": "TA-20261215-7K9M",
    "status": "processing",
    "status_label": "Sedang Diproses",
    "customer_email_masked": "bu***@gmail.com",
    "customer_phone_masked": "62812****7890",
    "payment_method_name": "QRIS TrustApp",
    "grand_total": 25000,
    "admin_note": "Pembayaran diterima, akun sedang disiapkan.",
    "items": [
      {
        "product_name": "CapCut Pro",
        "variant_name": "1 Bulan Private",
        "duration_label": "30 Hari",
        "quantity": 1,
        "unit_price": 25000,
        "line_total": 25000
      }
    ],
    "timeline": [
      { "status": "pending_payment", "label": "Menunggu Pembayaran", "timestamp": "2026-12-15T12:15:00+07:00" },
      { "status": "processing", "label": "Sedang Diproses", "timestamp": "2026-12-15T12:20:00+07:00" }
    ],
    "whatsapp_help_url": "https://wa.me/6281200000000?text=Halo%20Admin%2C%20saya%20ingin%20tanya%20pesanan%20TA-20261215-7K9M"
  }
}
```
- **Response Tidak Cocok (`404 Not Found`)**:
```json
{
  "success": false,
  "message": "Pesanan tidak ditemukan atau email/nomor HP tidak cocok.",
  "error_code": "ORDER_NOT_FOUND"
}
```

### 2.4 Kirim Pesan Kontak
- **Endpoint**: `POST /api/v1/public/contact`
- **Rate Limit**: `5 req / 10 min` per IP
- **Request Body**: `{ "name", "email", "phone", "subject", "message" }`
- **Response (`201 Created`)**: `{ "success": true, "message": "Pesan Anda berhasil dikirim. Tim TrustApp akan segera menghubungi Anda." }`

---

## 3. Endpoint Terproteksi (Dashboard Admin POS — Wajib Login Admin)

Seluruh endpoint di bawah memerlukan sesi Sanctum valid (`auth:sanctum` + middleware `admin.active`), kecuali `login`.

### 3.1 Autentikasi Admin
| Method | Endpoint | Rate Limit | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/sanctum/csrf-cookie` | 60 req/min | Inisialisasi cookie CSRF sebelum login SPA. |
| `POST` | `/api/v1/admin/auth/login` | `5 req / 1 min` | Login Admin (`email`, `password`). Set session cookie `httpOnly`. |
| `GET` | `/api/v1/admin/auth/me` | 60 req/min | Ambil profil admin yang sedang login. |
| `POST` | `/api/v1/admin/auth/logout` | 30 req/min | Hapus sesi & regenerasi token CSRF. |

### 3.2 Dashboard Ringkasan
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/v1/admin/dashboard` | KPI hari ini & bulan ini (omzet, jumlah transaksi, order pending, order selesai), grafik tren 7/30 hari, 5 transaksi terbaru. |

### 3.3 Kelola Kategori, Produk & Varian
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/v1/admin/categories` | Daftar kategori (termasuk jumlah produk). |
| `POST` | `/api/v1/admin/categories` | Buat kategori baru. |
| `PUT` | `/api/v1/admin/categories/{id}` | Perbarui kategori. |
| `DELETE` | `/api/v1/admin/categories/{id}` | Soft-delete kategori (tolak `422` jika masih memiliki produk aktif). |
| `GET` | `/api/v1/admin/products` | Daftar produk dengan filter kategori, status, pencarian, paginasi. |
| `POST` | `/api/v1/admin/products` | Buat produk baru (`multipart/form-data` jika ada upload gambar, maks 2MB). |
| `GET` | `/api/v1/admin/products/{id}` | Detail produk beserta seluruh variannya (termasuk `cost_price`). |
| `PUT` / `POST` | `/api/v1/admin/products/{id}` | Update produk & gambar. |
| `DELETE` | `/api/v1/admin/products/{id}` | Soft-delete produk. |
| `POST` | `/api/v1/admin/products/{id}/variants` | Tambah varian baru untuk produk tertentu. |
| `PUT` | `/api/v1/admin/variants/{id}` | Perbarui varian (harga jual, harga modal, durasi, tipe, status tersedia). |
| `DELETE` | `/api/v1/admin/variants/{id}` | Soft-delete varian produk. |

### 3.4 Pencatatan Transaksi & Kasir POS
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/v1/admin/transactions` | Daftar transaksi (`?status=&source=&search=&start_date=&end_date=&page=`). |
| `GET` | `/api/v1/admin/transactions/{id}` | Detail lengkap transaksi, item, dan `status_logs`. |
| `POST` | `/api/v1/admin/transactions` | **Input Kasir POS Manual** (multi-item, email, no HP, metode bayar, status awal, catatan admin) -> menghasilkan `order_code`. |
| `PATCH` | `/api/v1/admin/transactions/{id}/status` | Update status transaksi (`status`, `admin_note`) dengan validasi transisi state machine. |

### 3.5 Laporan Penjualan
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/v1/admin/reports/sales` | Laporan omzet, estimasi profit, total order, AOV, grafik harian/bulanan, top produk & varian, breakdown metode bayar (`?start_date=&end_date=&source=&payment_method_id=`). |
| `GET` | `/api/v1/admin/reports/sales/export` | Unduh file `text/csv` laporan transaksi terfilter (dengan sanitasi anti CSV Formula Injection). |

### 3.6 Metode Pembayaran, Pengaturan Toko & Pesan Kontak
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/v1/admin/payment-methods` | Kelola QRIS, rekening transfer bank, dan e-wallet. |
| `GET` / `PUT` | `/api/v1/admin/settings` | Kelola nomor WhatsApp admin, template pesan order WA, email toko, jam operasional. |
| `GET` / `PATCH` | `/api/v1/admin/contact-messages` | Lihat pesan dari halaman Kontak & perbarui status (`read`/`replied`). |

### 3.7 Healthcheck
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Endpoint pemantauan kesehatan API & koneksi PostgreSQL (tanpa membocorkan info versi sensitif). |

---

## 4. Webhook & Ekstensibilitas (Fase Lanjutan)
Pada v1.0, pembayaran menggunakan alur **Hybrid (QRIS/Transfer Manual + Konfirmasi WhatsApp)** sehingga belum memerlukan webhook eksternal aktif. Jika pada fase 2 ditambahkan Payment Gateway (mis. Midtrans/Tripay/Xendit):
- Endpoint dicadangkan pada `POST /api/v1/webhooks/payment`.
- Wajib memverifikasi signature HMAC (`hash_equals`) menggunakan secret di `.env`, validasi idempotency key, dan mengeksekusi perubahan status di dalam transaksi database.
