# Project Rules & Coding Conventions — TrustApp

> **Versi Dokumen**: 1.0  
> **Tanggal**: 15 Desember 2026  
> **Berlaku Untuk**: Seluruh Kontributor & AI Coding Agents (Frontend, Backend, QA)

---

## 1. Aturan Arsitektur & Batasan Tegas

1. **Decoupled Clean Slate**: Jangan mencampur Blade views untuk fitur baru. Seluruh antarmuka berada di `frontend/` (React 19 + Vite) dan berkomunikasi eksklusif dengan `backend/` (Laravel 12 REST API) melalui `/api/v1/*`.
2. **Pemisahan Dua Dashboard**:
   - **Storefront Pelanggan**: Dilarang menambahkan login/register pelanggan. Seluruh alur belanja hingga **Cek Pembelian** harus berjalan tanpa autentikasi akun pelanggan.
   - **Dashboard Admin POS**: Wajib dilindungi autentikasi Admin (`auth:sanctum` + `EnsureAdminActive`). Tidak boleh ada endpoint publik untuk registrasi admin.
3. **Server as Single Source of Truth**:
   - Seluruh perhitungan harga (`unit_price`, `subtotal`, `grand_total`) dan pembuatan `order_code` wajib dilakukan di Backend menggunakan data dari PostgreSQL.
   - Frontend dilarang mengirim nilai harga/total sebagai dasar penyimpanan database.
4. **Design Gate Sebelum Coding UI**:
   - Dilarang mengimplementasikan layout/halaman UI final sebelum melalui sesi perancangan visual via **Stitch MCP** dan mendapat konfirmasi user.

---

## 2. Konvensi Koding Backend (Laravel 12 / PHP 8.2+)

- **Style**: Ikuti standar PSR-12 & Laravel Pint (`declare(strict_types=1);` di setiap file PHP baru).
- **Thin Controllers, Fat Actions/Services**:
  - Controller hanya menerima `FormRequest`, memanggil Action/Service, dan mengembalikan `JsonResource` via helper respons standar.
  - Dilarang menulis query mentah atau logika transaksi multi-tabel langsung di dalam Controller.
- **Database & Naming**:
  - Nama tabel `snake_case` plural (`product_variants`, `order_items`), kolom `snake_case`, foreign key `<singular_table>_id`.
  - Seluruh nilai moneter Rupiah wajib bertipe `BIGINT` (integer penuh, tidak pernah `FLOAT`/`DOUBLE`).
  - Seluruh operasi pembuatan transaksi (`orders` + `order_items` + `order_status_logs`) wajib dibungkus `DB::transaction()`.
- **Output Whitelisting**:
  - Wajib gunakan Eloquent API Resource (`JsonResource`). Dilarang mengembalikan model mentah (`return $product;`) agar kolom internal seperti `cost_price` atau `password` tidak pernah bocor.

---

## 3. Konvensi Koding Frontend (React 19 + TypeScript + Vite)

- **Strict TypeScript**: `strict: true` wajib aktif di `tsconfig.json`. Dilarang menggunakan tipe `any` (gunakan `unknown` + type narrowing jika perlu).
- **Path Alias**: Gunakan alias `@/` menuju `frontend/src/` (contoh: `@/features/storefront/...`, `@/components/...`, `@/lib/api`).
- **Naming Convention**:
  - Komponen React & Halaman: `PascalCase.tsx` (mis. `OrderTrackingPage.tsx`, `ProductCard.tsx`).
  - Hooks: `useCamelCase.ts` (mis. `useProducts.ts`, `useAdminAuth.ts`).
  - Utilities & Services: `camelCase.ts` (mis. `formatCurrency.ts`, `orderApi.ts`).
- **Data Fetching & Validasi**:
  - Semua panggilan API melalui instance Axios terpusat di `@/lib/api.ts` (dengan `withCredentials: true` dan interceptor `401`).
  - Semua form (Order Guest, Cek Pembelian, Kontak, Login Admin, CRUD Admin, Kasir POS) wajib divalidasi dengan **React Hook Form + Zod**.
- **Performa & Aksesibilitas**:
  - Modul Admin wajib *lazy-loaded* terpisah dari chunk Storefront.
  - Seluruh angka harga dan tabel POS wajib menggunakan `tabular-nums`.

---

## 4. Aturan Keamanan Non-Negotiable

1. **Dilarang Bypass 20-Point Security Standard** (`.agents/security.md`).
2. **Dilarang Commit Secret**: Tidak pernah commit `.env`, password DB, atau key apa pun ke Git.
3. **Dilarang Melemahkan Validasi Cek Pembelian**: Endpoint `/api/v1/public/orders/track` wajib selalu memeriksa kombinasi `order_code` + (`customer_email` ATAU `customer_phone`), menggunakan rate limiting, dan mengembalikan pesan error generik.
4. **Wajib Sanitasi Ekspor CSV**: Semua nilai teks pada laporan CSV harus aman dari CSV Formula Injection.
5. **Wajib Tes Sebelum Selesai**: Setiap fitur baru wajib memiliki pengujian otomatis (minimal PHPUnit Feature Test untuk endpoint baru dan verifikasi `npm run build` bebas error di frontend).
