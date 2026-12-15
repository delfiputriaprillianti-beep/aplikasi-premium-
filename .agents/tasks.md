# Task Breakdown & Checklist — TrustApp

> **Status Legend**: `[ ]` Pending | `[-]` In Progress | `[x]` Done

---

## Phase 1: Clean-Slate Setup & Fondasi Infrastruktur
- [x] Pengarsipan kode Laravel Blade lama ke `_legacy_blade_backup/` untuk struktur clean-slate `backend/` & `frontend/`.
- [x] Inisialisasi `backend/` (Laravel 12.77 API + Laravel Sanctum 4.5) dengan `.env.example` siap PostgreSQL 16+ dan `.env` lokal siap pakai.
- [x] Inisialisasi `frontend/` (React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router + TanStack Query + Zustand + React Hook Form + Zod + Lucide + Motion + Recharts).
- [x] Seluruh migrasi PostgreSQL-compatible (`admins`, `categories`, `products`, `product_variants`, `payment_methods`, `orders`, `order_items`, `order_status_logs`, `contact_messages`, `store_settings`) beserta seluruh indeks performa.
- [x] Seeder awal lengkap (`DatabaseSeeder`: Admin default, 5 kategori, 6 produk aplikasi premium + 17 varian, 3 metode pembayaran, pengaturan toko, dan data transaksi sampel).

## Phase 2: Backend Core API, Auth Admin & Domain POS
- [x] Autentikasi Admin Sanctum (`/api/v1/admin/auth/login`, `/me`, `/logout`) + middleware `EnsureAdminActive` & `SecurityHeaders` + `/api/v1/health`.
- [x] Domain Services: `PhoneNormalizer`, `OrderCodeGenerator`, `WhatsAppUrlBuilder`, `ContactMasker`, dan `CsvSanitizer`.
- [x] Public Storefront API (`/api/v1/public/home`, `/categories`, `/products`, `/products/{slug}`, `/payment-methods`, `/orders`, `/orders/track`, `/contact`).
- [x] Admin POS API (Dashboard KPI, CRUD Kategori, CRUD Produk & Varian, Pencatatan Transaksi & Kasir POS Manual, Laporan Penjualan + Ekspor CSV aman, Pengaturan & Inbox Kontak).

## Phase 3: Desain Visual (Figma) & Frontend Storefront Pelanggan
- [x] Perancangan visual lengkap 13 board di Figma (`01 Design System`, `02 Storefront 6 halaman`, `03 Admin POS 6 halaman`) + `DESIGN.md`.
- [x] Core frontend infrastructure: Axios client, TypeScript API types, formatter IDR/tanggal, layout Storefront (`Beranda`, `Produk`, `Cek Pembelian`, `Kontak` tanpa login pelanggan).
- [x] Halaman **Beranda (`/`)**, **Produk (`/produk`)**, **Detail & Form Pesan Cepat (`/produk/:slug`)**, **Konfirmasi Kode Order (`/pesanan/:orderCode`)**, **Cek Pembelian (`/cek-pembelian`)**, dan **Kontak (`/kontak`)**.

## Phase 4: Frontend Dashboard Admin POS (Terproteksi Login)
- [x] Halaman **Login Admin (`/admin/login`)** & `AdminLayout` dengan verifikasi sesi `/api/v1/admin/auth/me` dan lazy-loaded chunk terpisah.
- [x] **Dashboard Ringkasan (`/admin`)**, **Kasir POS Manual (`/admin/pos`)**, **Pencatatan Transaksi (`/admin/transaksi`)**, **Kelola Produk, Kategori & Varian (`/admin/produk`)**, **Laporan Penjualan + Ekspor CSV (`/admin/laporan`)**, serta **Pengaturan & Pesan Kontak (`/admin/pengaturan`)**.

## Phase 5: Security Hardening, Testing & Live Verification
- [x] Penerapan 20 Standar Keamanan (rate limiter granular, CORS eksplisit, security headers, sanitasi input & HTML, anti-tamper harga server-side, anti-enumerasi Cek Pembelian, CSV formula escaping).
- [x] Backend PHPUnit Feature Tests (`6 passed, 52 assertions`).
- [x] Frontend TypeScript check & Vite production build (`tsc -b && vite build` lulus tanpa error).
- [x] Verifikasi live end-to-end di browser (desktop & mobile 390px, nol console error, order guest -> Cek Pembelian -> Admin POS terverifikasi).
