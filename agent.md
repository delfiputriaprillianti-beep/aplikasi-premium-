# AGENT.md — TrustApp (POS & Storefront Aplikasi Premium)

> Dokumen panduan cepat bagi AI Coding Agents & Developer untuk memahami konteks, arsitektur, aturan, dan sumber kebenaran proyek **TrustApp**.

---

## 1. Ringkasan Proyek

**TrustApp** adalah website Point of Sale (POS) dan storefront penjualan aplikasi premium (CapCut Pro, Alight Motion Pro, Canva Pro, dan sejenisnya) yang dibangun ulang secara **clean slate** dengan arsitektur decoupled:

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4 (`frontend/`)
- **Backend**: Laravel 12 REST API + Laravel Sanctum (`backend/`)
- **Database**: PostgreSQL 16+

### Dua Dashboard Utama
1. **Storefront Pelanggan (Publik — Tanpa Login)**:
   - **Beranda (`/`)**: Ringkasan layanan, kategori populer, produk unggulan, alur pemesanan.
   - **Produk (`/produk`, `/produk/:slug`)**: Katalog aplikasi premium, filter kategori, pencarian, pilihan varian (durasi & tipe akun), dan form pemesanan cepat (cukup **Email aktif** + **Nomor HP/WA aktif** + metode pembayaran).
   - **Konfirmasi Kode Order (`/pesanan/:orderCode`)**: Menampilkan **Kode Order** unik yang dihasilkan server, instruksi pembayaran (QRIS/Transfer), dan tombol redirect **WhatsApp** dengan format pesanan terisi otomatis.
   - **Cek Pembelian (`/cek-pembelian`)**: Pelanggan mengecek status pesanan tanpa login menggunakan kombinasi **Kode Order** + **Email atau Nomor HP/WA**.
   - **Kontak (`/kontak`)**: Info kontak resmi, FAQ, dan form kirim pesan ke Admin.
2. **Dashboard Admin POS (Terproteksi — Wajib Login Admin)**:
   - Autentikasi Admin terisolasi (`/admin/login`) via Laravel Sanctum SPA Cookie (`httpOnly`).
   - **Kelola Kategori Produk, Produk, & Varian Produk**.
   - **Pencatatan Transaksi & Kasir POS Manual** (kelola order web + input order manual/walk-in/WA yang juga menerbitkan Kode Order).
   - **Laporan Penjualan** (filter tanggal/status/sumber, omzet, estimasi profit, produk terlaris, ekspor CSV aman).
   - **Pengaturan Metode Pembayaran (QRIS/Transfer), Nomor WA Admin, & Inbox Pesan Kontak**.

---

## 2. Peta Dokumen Master (`.agents/`)

Selalu baca dokumen terkait di `.agents/` sebelum membuat perubahan:

| Dokumen | Fokus Utama |
| :--- | :--- |
| [prd.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/prd.md) | Visi produk, persona, fitur dua dashboard, dan user journey |
| [srs.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/srs.md) | Kebutuhan fungsional (FR) & non-fungsional (NFR) detail |
| [techstack.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/techstack.md) | Pilihan stack Vite React, Laravel 12, PostgreSQL, & tooling |
| [architecture.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/architecture.md) | Struktur monorepo clean-slate, data flow, & strategi cache |
| [erd.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/erd.md) | Skema tabel PostgreSQL, relasi, snapshot order, & indexing |
| [api.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/api.md) | Kontrak seluruh endpoint publik & admin `/api/v1/*` |
| [design.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/design.md) | IA, blueprint halaman, & design gate (Stitch MCP menyusul) |
| [security.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/security.md) | 20 Standar Keamanan Mutlak, `.env.example`, & threat model |
| [testing.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/testing.md) | Test matrix (PHPUnit, Vitest, Playwright) & simulasi keamanan |
| [documentation.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/documentation.md) | Panduan setup lokal Laragon + PostgreSQL & changelog |
| [tasks.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/tasks.md) | Checklist eksekusi bertahap Phase 1 s/d Phase 5 |
| [rules.md](file:///c:/laragon/proyek%20aplikasi%20premium/.agents/rules.md) | Konvensi koding, batasan arsitektur, & aturan non-negotiable |

---

## 3. Aturan Operasional Kritis untuk Agent

1. **Jangan Buat Login Pelanggan**: Pelanggan hanya memasukkan Email aktif & Nomor HP aktif saat memesan, lalu menggunakan **Kode Order + Email/No HP** di halaman **Cek Pembelian**.
2. **Desain Visual Menyusul (Pre-Coding Gate)**: Sebelum coding UI di Phase 3, wajib rancang visual via **Stitch MCP** dan tunggu persetujuan user.
3. **Integritas Harga & Transaksi POS**: Harga dan total order **wajib** dihitung di Backend dari tabel `product_variants` di PostgreSQL di dalam `DB::transaction()`. Nominal Rupiah disimpan sebagai `BIGINT`.
4. **Anti-Enumerasi Cek Pembelian**: Endpoint `POST /api/v1/public/orders/track` wajib mencocokkan `order_code` + (`email` ATAU `phone` ternormalisasi), dilindungi rate-limit, me-masking sebagian kontak, dan mengembalikan pesan error generik jika tidak cocok.
5. **Kepatuhan Keamanan**: Terapkan seluruh 20 poin di `.agents/security.md` (zero hardcoded secrets, FormRequest + Zod, Sanctum `httpOnly` cookie, CORS eksplisit, security headers, CSV formula escaping).
6. **Perbarui Progres**: Saat mengeksekusi tugas, perbarui checkbox pada `.agents/tasks.md` (`[ ]` -> `[-]` -> `[x]`) dan catat perubahan signifikan di `.agents/documentation.md`.

---

## 4. Perintah Cepat (Setelah Phase 1 Diinisialisasi)

- **Backend Dev**: `cd backend && php artisan serve --port=8000`
- **Backend Test & Lint**: `cd backend && php artisan test && ./vendor/bin/pint --test`
- **Frontend Dev**: `cd frontend && npm run dev`
- **Frontend Test & Build**: `cd frontend && npm run lint && npm run test && npm run build`
