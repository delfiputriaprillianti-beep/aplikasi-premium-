# Documentation, Local Setup & Changelog — TrustApp

> **Versi Dokumen**: 1.0  
> **Tanggal**: 15 Desember 2026  
> **Repositori**: `c:\laragon\proyek aplikasi premium`

---

## 1. Gambaran Struktur Proyek (Clean-Slate Target)

Setelah eksekusi dimulai, proyek akan diorganisasi sebagai monorepo decoupled:
- `backend/` — Laravel 12 REST API + PostgreSQL migrations, seeders, actions, services, dan PHPUnit tests.
- `frontend/` — React 19 + TypeScript + Vite + Tailwind CSS v4 SPA (Storefront Pelanggan tanpa login + Dashboard Admin POS terproteksi).
- `.agents/` — 12 dokumen master perencanaan & standar rekayasa proyek.
- `agent.md` — Ringkasan operasional proyek di root untuk referensi cepat developer & AI agent.

*(Catatan transisi clean slate: sebelum men-scaffold `backend/` dan `frontend/` baru, kode Laravel Blade lama di root akan diarsipkan atau dibersihkan sesuai persetujuan user di tahap eksekusi Phase 1.)*

---

## 2. Panduan Setup Lokal (Windows / Laragon + PostgreSQL)

### Prasyarat
- PHP `>= 8.2` (ekstensi `pdo_pgsql` dan `pgsql` aktif di `php.ini`)
- Composer `>= 2.7`
- Node.js `>= 20 LTS` & npm `>= 10`
- PostgreSQL `>= 16` aktif di port `5432`

### Langkah 1: Siapkan Database PostgreSQL
Buat database lokal (mis. melalui pgAdmin atau `psql`):
```sql
CREATE DATABASE trustapp_pos;
CREATE DATABASE trustapp_pos_test;
```

### Langkah 2: Setup Backend (Laravel 12 API)
```powershell
cd backend
composer install
Copy-Item .env.example .env
php artisan key:generate
# Sesuaikan DB_CONNECTION=pgsql, DB_DATABASE=trustapp_pos, DB_USERNAME, DB_PASSWORD di .env
php artisan migrate --seed
php artisan storage:link
php artisan serve --port=8000
```

### Langkah 3: Setup Frontend (React 19 + Vite)
Buka terminal terpisah:
```powershell
cd frontend
npm install
Copy-Item .env.example .env
# Pastikan VITE_API_BASE_URL=http://localhost:8000/api/v1
npm run dev
```

### Akses Aplikasi Lokal
- **Storefront Pelanggan (Tanpa Login)**: `http://localhost:5173/`
  - Beranda: `/`
  - Produk: `/produk`
  - Cek Pembelian: `/cek-pembelian`
  - Kontak: `/kontak`
- **Dashboard Admin POS (Login Admin)**: `http://localhost:5173/admin/login`
- **API Healthcheck**: `http://localhost:8000/api/v1/health`

---

## 3. Perintah Verifikasi & Pengujian

### Backend
```powershell
cd backend
php artisan test
./vendor/bin/pint --test
composer audit
```

### Frontend
```powershell
cd frontend
npm run lint
npm run build
npm run test
npm audit
```

---

## 4. Changelog

### `[1.0.0] - 2026-12-15` — Full Implementation & Live Verification Complete
- Membuat desain lengkap 3 halaman / 13 board di Figma (`https://www.figma.com/design/6BeUlsnptSH5KQttV6NhR9`) beserta `DESIGN.md`.
- Mengimplementasikan backend `backend/` (Laravel 12 API + Sanctum, migrasi PostgreSQL-compatible, seeder 6 produk & 17 varian, rate limiting granular, security headers, ekspor CSV aman) — lulus PHPUnit (`6 passed, 52 assertions`).
- Mengimplementasikan frontend `frontend/` (React 19 + TypeScript + Vite + Tailwind CSS v4) untuk 6 halaman Storefront Pelanggan tanpa login dan 6+ modul Dashboard Admin POS terproteksi login (lazy-loaded).
- Memverifikasi seluruh alur end-to-end di browser live (desktop & mobile 390px) dengan nol console error.

### `[0.1.0] - 2026-12-15` — Initial Planning Complete
- Menyelesaikan sesi wawancara kebutuhan (`/plan` & `/grill-me`) untuk TrustApp POS & Storefront Aplikasi Premium.
- Menetapkan arsitektur clean-slate decoupled: Frontend React 19 + TypeScript + Vite + Tailwind CSS v4, Backend Laravel 12 REST API, Database PostgreSQL 16+.
- Menetapkan arsitektur dua dashboard: Storefront Pelanggan tanpa login (Beranda, Produk, Order Hybrid + Kode Order + Redirect WA, Cek Pembelian via Kode Order + Email/No HP, Kontak) dan Dashboard Admin POS terproteksi login (Kelola Kategori/Produk/Varian, Pencatatan Transaksi/POS Manual, Laporan Penjualan).
- Membuat seluruh 12 dokumen master di `.agents/` dan `agent.md` di root workspace.
