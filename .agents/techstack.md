# Technology Stack & Tooling — TrustApp

> **Versi Dokumen**: 1.0  
> **Tanggal**: 15 Desember 2026  
> **Arsitektur**: Clean-Slate Decoupled Monorepo (`backend/` Laravel 12 API + `frontend/` React 19 Vite SPA)

---

## 1. Ringkasan Stack Utama

| Lapisan | Teknologi | Versi Target | Alasan Pemilihan |
| :--- | :--- | :--- | :--- |
| **Frontend Build Tool** | **Vite** | `^6.x` / `^7.x` | HMR instan, code-splitting optimal untuk memisahkan chunk Storefront & Dashboard Admin. |
| **Frontend Framework** | **React + TypeScript** | React `^19.0`, TS `^5.7` | Type safety penuh untuk kontrak API POS, ekosistem UI & animasi modern sangat matang. |
| **Routing (Frontend)** | **React Router** | `^7.x` | Mendukung route guard admin, nested layouts (StorefrontLayout vs AdminLayout), dan lazy routes. |
| **Server State & Fetching** | **TanStack Query (React Query)** | `^5.x` | Caching katalog produk, invalidasi otomatis setelah CRUD admin, manajemen loading/error yang bersih. |
| **Client State** | **Zustand** | `^5.x` | Ringan untuk state keranjang POS kasir, filter sementara, dan auth session state di memori. |
| **Form & Validasi Client** | **React Hook Form + Zod** | RHF `^7.x`, Zod `^3.x` | Validasi ketat Email & Nomor HP sebelum submit, skema konsisten dengan FormRequest backend. |
| **Styling** | **Tailwind CSS** | `^4.x` (`@tailwindcss/vite`) | Utility-first dengan CSS variables design tokens yang mudah diadaptasi setelah tahap desain visual. |
| **Icons & Motion** | **Lucide React + Motion** | `lucide-react`, `motion` | Ikon tajam konsisten dan transisi UI halus (hardware-accelerated) untuk interaksi modern anti-slop. |
| **Charting (Laporan)** | **Recharts** | `^2.x` | Grafik tren penjualan & breakdown produk terlaris yang responsif dan mudah dikustomisasi. |
| **Backend Framework** | **Laravel (PHP)** | Laravel `^12.0`, PHP `^8.2` | REST API matang, Eloquent ORM anti-SQLi, FormRequest validation, Sanctum auth, dan testing built-in. |
| **API Auth** | **Laravel Sanctum** | `^4.x` | Autentikasi SPA Cookie (`httpOnly` + CSRF) paling aman untuk React SPA + Laravel API. |
| **Database** | **PostgreSQL** | `^16.0` | ACID strict untuk transaksi POS, dukungan indeks B-Tree/GIN, `CITEXT`/case-insensitive search, dan agregasi laporan cepat. |
| **Caching & Rate Limit** | **Database / Redis** | PostgreSQL cache (dev) / Redis 7 (prod) | Menyimpan throttle limiter (order, cek pembelian, login admin) dan cache katalog publik. |

---

## 2. Tooling Kualitas Kode & Pengujian

| Area | Tool | Fungsi |
| :--- | :--- | :--- |
| **Frontend Linting & Format** | ESLint 9 + TypeScript ESLint + Prettier | Menjaga standar kode TypeScript/React & mencegah unused imports. |
| **Backend Linting & Format** | Laravel Pint | Standar PSR-12 / Laravel preset untuk kode PHP yang konsisten. |
| **Static Analysis (PHP)** | Larastan (PHPStan) *(opsional direkomendasikan)* | Deteksi bug tipe data & relasi Eloquent lebih dini. |
| **Frontend Unit/Component Test** | Vitest + React Testing Library | Pengujian form order, validasi nomor HP/email, kalkulasi POS, dan halaman Cek Pembelian. |
| **Backend Feature/Unit Test** | PHPUnit 11 (bawaan Laravel 12) | Pengujian API kontrak, transaksi DB, isolasi auth admin, rate limiter, dan laporan penjualan. |
| **E2E Testing** | Playwright | Simulasi alur lengkap: buka katalog -> order tanpa login -> dapat kode order -> cek pembelian -> login admin -> verifikasi & laporan. |

---

## 3. Integrasi Desain UI (Tahap Berikutnya)

Sesuai kesepakatan perencanaan:
- Perancangan visual detail **ditunda terlebih dahulu** hingga fase planning disetujui.
- Sebelum implementasi komponen UI dimulai, desain antarmuka akan disusun menggunakan **Stitch MCP** (sesuai aturan standar rekayasa UI anti-slop) dan diadaptasi ke **Tailwind CSS v4 + React + Motion**.

---

## 4. Prasyarat Lingkungan Lokal (Windows / Laragon)

- **PHP**: `>= 8.2` dengan ekstensi aktif: `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `fileinfo`, `bcmath`, `ctype`, `tokenizer`.
- **Composer**: `>= 2.7`
- **Node.js**: `>= 20 LTS` & `npm >= 10`
- **PostgreSQL**: `>= 16` (berjalan di port default `5432`, database lokal mis. `trustapp_pos`).
- **Git**: `>= 2.40`
