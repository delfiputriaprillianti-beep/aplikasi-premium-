# Software Requirements Specification (SRS) — TrustApp

> **Versi Dokumen**: 1.0  
> **Tanggal**: 15 Desember 2026  
> **Sistem**: TrustApp (POS & Storefront Aplikasi Premium)  
> **Stack Target**: Frontend React 19 + TypeScript + Vite + Tailwind CSS v4 | Backend Laravel 12 REST API | Database PostgreSQL 16+

---

## 1. Pendahuluan & Ruang Lingkup Sistem

Dokumen ini menjabarkan spesifikasi kebutuhan fungsional (FR) dan non-fungsional (NFR) sistem **TrustApp** yang dibangun ulang dari nol (*clean slate*) dengan arsitektur decoupled antara Frontend Vite dan Backend Laravel API.

### Batasan Ruang Lingkup
- **Tidak ada registrasi/login pelanggan** di sisi Storefront. Identitas transaksi pelanggan diikat oleh kombinasi `order_code`, `customer_email`, dan `customer_phone`.
- **Login hanya tersedia untuk Admin** melalui endpoint dan rute terisolasi (`/admin/login`).
- **Pembayaran bersifat Hybrid (Manual QRIS/Transfer + Redirect WhatsApp)** dengan pencatatan penuh di sistem POS Laravel; arsitektur disiapkan bersih bila di fase lanjutan ingin mengintegrasikan Payment Gateway otomatis.

---

## 2. Spesifikasi Kebutuhan Fungsional (Functional Requirements)

### Modul A: Storefront Publik (Tanpa Login)

| ID | Kebutuhan Fungsional | Deskripsi Detail & Aturan Bisnis |
| :--- | :--- | :--- |
| **FR-PUB-01** | Halaman Beranda | Menampilkan hero section, kategori aplikasi aktif, daftar produk unggulan (`is_featured = true`), alur order singkat, dan tautan cepat ke Produk, Cek Pembelian, dan Kontak. |
| **FR-PUB-02** | Katalog & Pencarian Produk | Menampilkan daftar produk aktif (`is_active = true`) beserta rentang harga dari varian aktifnya. Mendukung filter berdasarkan kategori, pencarian teks (nama/deskripsi), dan pengurutan (terbaru, termurah, terpopuler). |
| **FR-PUB-03** | Detail Produk & Pilihan Varian | Menampilkan detail produk, panduan singkat layanan, daftar varian aktif (nama varian, durasi dalam hari/bulan, tipe akun seperti Private/Sharing, harga, status tersedia/habis). Varian dengan status non-aktif/habis tidak dapat dipesan. |
| **FR-PUB-04** | Pemesanan Guest (Tanpa Login) | Pelanggan memilih 1 atau lebih item/varian (default quick-order 1 produk + qty) lalu mengisi `customer_email` (format email valid) dan `customer_phone` (format nomor HP Indonesia valid, mis. `08xx` atau `628xx` yang dinormalisasi ke format E.164 `628...`), serta memilih metode pembayaran aktif. |
| **FR-PUB-05** | Generasi Kode Order & Kalkulasi Server-Side | Server WAJIB mengambil harga dari tabel `product_variants` di PostgreSQL (tidak pernah percaya harga dari payload frontend), menghitung subtotal & `grand_total`, menyimpan order + item dengan status awal `pending_payment`, dan menghasilkan `order_code` unik yang sulit ditebak (mis. `TA-YYMMDD-XXXX` dengan komponen acak kriptografis). |
| **FR-PUB-06** | Format Pesan WhatsApp Otomatis | Setelah order tersimpan, API mengembalikan detail instruksi pembayaran (QRIS/Rekening) dan URL WhatsApp (`https://wa.me/{admin_wa}?text={encoded_message}`) yang memuat: Kode Order, Nama Produk & Varian, Qty, Total Harga, Email Pelanggan, Nomor HP Pelanggan, dan Metode Bayar. |
| **FR-PUB-07** | Halaman Cek Pembelian | Pelanggan memasukkan `order_code` dan `contact` (`email` ATAU `phone` yang dinormalisasi). Sistem hanya mengembalikan detail pesanan jika keduanya cocok secara persis (*case-insensitive* untuk email, ternormalisasi untuk nomor HP). Jika tidak cocok, sistem menampilkan pesan error generik *"Pesanan tidak ditemukan atau data kontak tidak cocok."* |
| **FR-PUB-08** | Halaman Kontak & Kirim Pesan | Menampilkan informasi kontak toko (WhatsApp, Email, jam layanan, FAQ) dan form kirim pesan (`name`, `email`, `phone`, `subject`, `message`) yang disimpan ke tabel `contact_messages` dengan proteksi rate-limit dan sanitasi input. |

### Modul B: Autentikasi Admin

| ID | Kebutuhan Fungsional | Deskripsi Detail & Aturan Bisnis |
| :--- | :--- | :--- |
| **FR-AUTH-01** | Login Admin | Admin login menggunakan `email` dan `password` melalui `POST /api/v1/admin/auth/login`. Autentikasi menggunakan Laravel Sanctum SPA Cookie (`httpOnly`, `SameSite=Lax/Strict`, CSRF protection). |
| **FR-AUTH-02** | Proteksi Rute Admin | Seluruh endpoint `/api/v1/admin/*` (kecuali login) wajib melewati middleware `auth:sanctum` dan guard khusus admin. Akses tanpa sesi valid mengembalikan `401 Unauthorized`. |
| **FR-AUTH-03** | Logout & Sesi Aktif | Admin dapat memeriksa profil sesi (`GET /api/v1/admin/auth/me`) dan logout (`POST /api/v1/admin/auth/logout`) yang langsung menginvalidasi sesi dan regenerasi token CSRF. |

### Modul C: Dashboard Admin — Katalog (Kategori, Produk, Varian)

| ID | Kebutuhan Fungsional | Deskripsi Detail & Aturan Bisnis |
| :--- | :--- | :--- |
| **FR-CAT-01** | CRUD Kategori Produk | Admin dapat membuat, melihat, mengubah, mengaktifkan/menonaktifkan, dan menghapus (soft-delete/cegah jika masih dipakai produk aktif) kategori produk (mis. Editing Video, Desain Grafis, Streaming, Produktivitas). |
| **FR-PRD-01** | CRUD Produk | Admin dapat membuat, mengubah, mengunggah thumbnail/ikon produk (validasi MIME/magic bytes, maks 2MB), mengatur status `is_active` & `is_featured`, serta menghapus (soft-delete) produk. |
| **FR-VAR-01** | CRUD Varian Produk | Admin dapat menambah, mengubah, dan menghapus varian di bawah produk tertentu (mis. `CapCut Pro — 1 Bulan Private`, `1 Bulan Sharing`, `1 Tahun`), mencakup `duration_label`, `account_type`, `price`, `cost_price` (opsional untuk kalkulasi margin), `is_available`, dan `is_active`. |

### Modul D: Dashboard Admin — Pencatatan Transaksi (POS)

| ID | Kebutuhan Fungsional | Deskripsi Detail & Aturan Bisnis |
| :--- | :--- | :--- |
| **FR-POS-01** | Manajemen Daftar Pesanan Web | Admin dapat melihat daftar transaksi dengan paginasi, pencarian (`order_code`, `customer_email`, `customer_phone`), filter status, dan filter rentang tanggal. |
| **FR-POS-02** | Update Status Transaksi & Audit Log | Admin dapat memperbarui status transaksi sesuai state machine yang sah (`pending_payment` -> `waiting_verification` -> `processing` -> `completed`, atau `cancelled` / `expired`) beserta `admin_note`. Setiap perubahan status mencatat timestamp (`paid_at`, `completed_at`, `cancelled_at`) dan `updated_by_admin_id`. |
| **FR-POS-03** | Kasir POS Manual (Walk-in / Direct WA) | Admin dapat membuat transaksi baru langsung dari dashboard POS dengan memilih satu atau beberapa varian produk, qty, memasukkan email & nomor HP pelanggan, metode bayar, dan langsung memilih status (mis. `completed` atau `pending_payment`). Transaksi ditandai `source = 'pos_manual'` dan tetap menghasilkan `order_code` yang dapat dilacak pelanggan. |
| **FR-POS-04** | Pengaturan Metode Pembayaran & Profil Toko | Admin dapat mengelola metode pembayaran aktif (QRIS beserta gambar QR, Transfer Bank/E-Wallet beserta nomor rekening & atas nama) dan nomor WhatsApp admin. |

### Modul E: Dashboard Admin — Laporan Penjualan & Pesan Kontak

| ID | Kebutuhan Fungsional | Deskripsi Detail & Aturan Bisnis |
| :--- | :--- | :--- |
| **FR-RPT-01** | Ringkasan Dashboard & KPI | Menampilkan total omzet hari ini, bulan ini, jumlah pesanan sukses, jumlah pesanan pending, dan grafik tren omzet 7/30 hari terakhir. |
| **FR-RPT-02** | Laporan Penjualan Terfilter | Admin dapat memfilter laporan berdasarkan `start_date`, `end_date`, `status`, `source` (`web` / `pos_manual`), dan `payment_method_id`. Menampilkan total omzet, estimasi profit (jika `cost_price` diisi), jumlah transaksi, rata-rata nilai order (AOV), serta ranking produk & varian terlaris. |
| **FR-RPT-03** | Ekspor Laporan Penjualan | Admin dapat mengunduh rekap transaksi terfilter dalam format **CSV** (UTF-8 dengan sanitasi formula CSV injection) melalui endpoint terproteksi. |
| **FR-MSG-01** | Inbox Pesan Kontak | Admin dapat melihat pesan masuk dari halaman Kontak dan menandai status telah dibaca/ditanggapi (`unread`, `read`, `replied`). |

---

## 3. Spesifikasi Kebutuhan Non-Fungsional (Non-Functional Requirements)

| Kategori | ID | Target & Spesifikasi |
| :--- | :--- | :--- |
| **Performa & Latensi** | **NFR-PERF-01** | Waktu respons API baca (katalog, detail produk, cek pembelian) p95 **< 200ms** pada beban normal. |
| **Performa & Latensi** | **NFR-PERF-02** | Waktu respons API tulis (buat pesanan, transaksi POS) p95 **< 350ms** termasuk transaksi ACID PostgreSQL. |
| **Frontend Speed** | **NFR-PERF-03** | First Contentful Paint (FCP) < 1.5s, Largest Contentful Paint (LCP) < 2.5s, bundle Vite terpecah via route-based code splitting (storefront vs admin terpisah). |
| **Concurrency & Integritas** | **NFR-CONC-01** | Mendukung minimal 100 permintaan bersamaan (concurrent requests) tanpa race condition pada pembuatan kode order (jaminan `UNIQUE` constraint + retry generator). |
| **Keamanan** | **NFR-SEC-01** | Memenuhi seluruh 20 Standar Keamanan pada `.agents/security.md`, termasuk anti-enumeration di Cek Pembelian, rate limiting granular, sanitasi input, proteksi CSRF/XSS/SQLi, dan enkripsi transport HTTPS. |
| **Reliabilitas & SLA** | **NFR-REL-01** | Target ketersediaan (*uptime*) 99.5% di produksi; seluruh operasi transaksi database bersifat atomik (`DB::transaction`). |
| **Kompatibilitas** | **NFR-COMP-01** | Mendukung penuh browser modern (Chrome, Edge, Safari, Firefox 2 versi terakhir) dengan tampilan responsif mobile-first (360px hingga 1920px+). |
| **Lokalisasi** | **NFR-LOC-01** | Bahasa antarmuka utama Bahasa Indonesia (`id-ID`), format mata uang Rupiah (`Rp 25.000`), dan zona waktu `Asia/Jakarta` (`UTC+7`). |

---

## 4. Batasan Teknis & Asumsi Sistem

1. **PostgreSQL sebagai Sumber Kebenaran Tunggal**: Seluruh data relasional (produk, varian, pesanan, laporan) disimpan di PostgreSQL 16+ dengan tipe data presisi (`BIGINT` untuk nominal Rupiah tanpa floating-point rounding error).
2. **Pemisahan Bundle Storefront & Admin**: Modul Dashboard Admin dimuat secara *lazy-loaded* di Vite agar pelanggan di perangkat mobile tidak mengunduh kode admin.
3. **Tanpa Gateway Pembayaran Otomatis pada v1.0**: Validasi pembayaran dilakukan secara manual oleh Admin berdasarkan bukti transfer / konfirmasi WhatsApp, namun skema tabel `orders` dirancang ekstensibel jika payment gateway ditambahkan di versi 2.0.
4. **Lingkungan Pengembangan Lokal**: Berjalan di Windows / Laragon (PHP 8.2+, Composer, Node.js 20+, PostgreSQL 16+).
