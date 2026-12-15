# Security Architecture & 20-Point Security Standard — TrustApp

> **Versi Dokumen**: 1.0  
> **Tanggal**: 15 Desember 2026  
> **Cakupan**: Backend Laravel 12 API, Frontend React 19 Vite SPA, PostgreSQL 16+

---

## 1. Implementasi Wajib 20 Standar Keamanan Mutlak

| # | Standar Keamanan | Implementasi Spesifik pada TrustApp |
| :-: | :--- | :--- |
| **1** | **Hide API Keys** | Seluruh kredensial DB PostgreSQL, `APP_KEY`, Redis password, dan secret lainnya WAJIB disimpan di file `.env` server. Dilarang keras melakukan hardcode secret di kode PHP maupun TypeScript/Vite. |
| **2** | **Environment Variables Mapping** | Sediakan `backend/.env.example` dan `frontend/.env.example` yang terdokumentasi lengkap. Hanya variabel non-sensitif (mis. `VITE_API_BASE_URL`, `VITE_APP_NAME`) yang boleh diawali prefix `VITE_` di frontend. |
| **3** | **Check Keys in Git** | Verifikasi `.gitignore` di root, `backend/`, dan `frontend/` meng-cover `.env`, `.env.*` (kecuali `.env.example`), `*.pem`, `*.key`, `*.p12`, dan file backup database (`*.sql`, `*.dump`). |
| **4** | **Protect Admin Routes** | Backend: seluruh rute `/api/v1/admin/*` (kecuali login) wajib menggunakan middleware `auth:sanctum` dan `EnsureAdminActive`. Frontend: rute `/admin/*` diproteksi `AdminRouteGuard` yang memverifikasi sesi via `/api/v1/admin/auth/me` (tidak mengandalkan flag `localStorage` semata). |
| **5** | **Robust Auth** | Autentikasi Admin menggunakan Laravel Sanctum SPA Cookie Authentication + password hashing **Argon2id** atau **Bcrypt (cost >= 12)**. Regenerasi session ID wajib saat login (`$request->session()->regenerate()`) untuk mencegah session fixation. |
| **6** | **Check User Perms (RBAC/IDOR)** | Di sisi Admin: terapkan role check (`super_admin`, `admin`, `cashier`) melalui Laravel Policies. Di sisi Publik (Cek Pembelian): cegah IDOR/enumerasi dengan mewajibkan kecocokan **dua faktor** (`order_code` + `customer_email` atau `customer_phone`), gunakan kode order acak kriptografis (bukan auto-increment ID), dan masking sebagian email/no HP pada respons. |
| **7** | **Sanitize Inputs** | Frontend: validasi ketat **Zod** (email, nomor HP Indonesia, panjang karakter). Backend: seluruh endpoint menggunakan Laravel `FormRequest` dengan sanitasi teks (`strip_tags`, `trim`, pembatasan max length, normalisasi nomor HP E.164). Kalkulasi harga order 100% dilakukan di backend dari PostgreSQL (tolak harga dari client). |
| **8** | **Protect Against XSS** | Terapkan header `Content-Security-Policy` (CSP) ketat, `X-XSS-Protection: 0` (modern CSP-first) / escaping bawaan JSX React, larangan `dangerouslySetInnerHTML` tanpa sanitasi **DOMPurify**, dan encoding URL ketat (`encodeURIComponent`) saat membangun tautan redirect WhatsApp. |
| **9** | **SQL Injection Protection** | 100% akses PostgreSQL melalui Eloquent ORM & Query Builder berparameter (*prepared statements*). Dilarang menyisipkan input user langsung ke `DB::raw()` atau `whereRaw()` tanpa parameter binding. |
| **10** | **Check DB Rules & RLS** | Gunakan user PostgreSQL aplikasi dengan prinsip *least privilege* (hanya `SELECT, INSERT, UPDATE, DELETE` pada skema aplikasi, tanpa `SUPERUSER`). Wajibkan koneksi SSL (`DB_SSLMODE=require`) di staging/production dan evaluasi Row Level Security (RLS) bila multi-tenant ditambahkan. |
| **11** | **Granular Rate Limiting** | Konfigurasi `RateLimiter` Laravel secara granular per IP/akun: **Admin Login** (`5 req / 1 min`), **Buat Pesanan Publik** (`5 req / 10 min`), **Cek Pembelian** (`15 req / 5 min`), **Form Kontak** (`5 req / 10 min`), **API Publik Umum** (`60 req / 1 min`), dan **API AI/Webhook** (jika ditambahkan: `10 req / 5 min`). |
| **12** | **Set Spend Cap** | Aktifkan batas kuota & budget alert pada layanan cloud hosting, managed PostgreSQL, object storage, dan email/WA provider (bila dipakai di masa depan) guna mencegah lonjakan tagihan akibat abuse/DDoS. |
| **13** | **Secure File Uploads** | Untuk upload gambar Produk & QRIS oleh Admin: validasi MIME type & magic bytes (hanya `image/png`, `image/jpeg`, `image/webp`), ukuran maksimal **2MB–5MB**, nama file diganti **UUID acak**, disimpan di storage terpisah tanpa hak eksekusi script (`public` disk dengan sanitasi ketat atau private bucket + signed URL). |
| **14** | **CSRF Protection** | Aktifkan Laravel Sanctum CSRF protection (`X-XSRF-TOKEN` dari cookie `XSRF-TOKEN`) untuk seluruh permintaan state-changing (`POST`, `PUT`, `PATCH`, `DELETE`) pada SPA Admin dengan cookie `SameSite=Lax` (atau `Strict` bila satu domain). |
| **15** | **Check CORS Settings** | Konfigurasi `backend/config/cors.php` secara eksplisit: `allowed_origins` HANYA memuat origin frontend resmi dari `.env` (`FRONTEND_URL`), `supports_credentials => true`, dan dilarang keras memakai wildcard `*` bersama credentials. |
| **16** | **Enable HTTPS** | Di production wajib aktifkan SSL/TLS (HTTPS redirect permanen 301), `APP_URL=https://...`, `URL::forceScheme('https')`, serta header `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`. |
| **17** | **Security Headers** | Pasang global middleware `SecurityHeaders` pada Laravel & reverse proxy (Nginx/Cloudflare): `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Strict-Transport-Security`, dan `Content-Security-Policy`. |
| **18** | **Secure Cookies** | Konfigurasi `config/session.php`: `http_only => true`, `secure => env('SESSION_SECURE_COOKIE', true)` di production, `same_site => 'lax'` (atau `'strict'`), `encrypt => true`. |
| **19** | **Disable Debug Mode** | Di production wajib `APP_DEBUG=false` dan `APP_ENV=production`. Global exception handler API mengembalikan pesan generik terstruktur tanpa stack trace, query PostgreSQL, atau variabel environment. |
| **20** | **Production Hardening** | Sediakan endpoint `/api/v1/health`, hapus header `X-Powered-By` (PHP `expose_php = Off` & Nginx `server_tokens off`), jalankan container/service sebagai non-root user, audit dependensi berkala (`composer audit` & `npm audit`), serta sanitasi formula CSV (`=`, `+`, `-`, `@`) pada fitur ekspor laporan penjualan. |

---

## 2. Pemetaan Environment Variables (`.env.example` Contract)

### 2.1 Backend (`backend/.env.example` — Server Secrets Only)
```env
APP_NAME=TrustApp
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000
APP_TIMEZONE=Asia/Jakarta
APP_LOCALE=id

FRONTEND_URL=http://localhost:5173
SANCTUM_STATEFUL_DOMAINS=localhost:5173,127.0.0.1:5173

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=trustapp_pos
DB_USERNAME=trustapp_user
DB_PASSWORD=
DB_SSLMODE=prefer

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_ENCRYPT=true
SESSION_HTTP_ONLY=true
SESSION_SECURE_COOKIE=false
SESSION_SAME_SITE=lax

CACHE_STORE=database
QUEUE_CONNECTION=database
BCRYPT_ROUNDS=12
```

### 2.2 Frontend (`frontend/.env.example` — Public Non-Secret Config Only)
```env
VITE_APP_NAME=TrustApp
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_SANCTUM_BASE_URL=http://localhost:8000
```
> **Peringatan**: Jangan pernah menaruh password DB, token admin, atau kunci privat di `frontend/.env` karena seluruh variabel `VITE_*` akan tertanam di bundle JavaScript publik.

---

## 3. Threat Model Khusus TrustApp (Guest-First POS)

| Risiko Spesifik | Mitigasi Teknis |
| :--- | :--- |
| **Spam Pembuatan Order Palsu (Tanpa Login)** | Rate limiting ketat (`5 req/10 min/IP`), validasi ketat format email & nomor HP, honeypot field tak terlihat di form frontend, dan opsi CAPTCHA/Turnstile di production jika trafik spam meningkat. |
| **Brute-Force / Enumerasi Kode Order di Cek Pembelian** | Kode order memakai segmen acak alfanumerik kriptografis (bukan nomor urut 1, 2, 3), wajib cocokkan dengan Email atau No HP, rate limit `15 req/5 min/IP`, respons error 404 seragam, dan masking parsial kontak pada respons. |
| **Manipulasi Harga dari Sisi Client** | Request order hanya mengirim `product_variant_id` dan `quantity`; harga diambil dan dikalkulasi ulang di server dari tabel `product_variants`. |
| **CSV Formula Injection pada Ekspor Laporan** | Setiap sel teks (`customer_note`, `admin_note`, `customer_name`) yang diawali `=`, `+`, `-`, `@`, `\t`, atau `\r` otomatis di-prefix tanda petik tunggal `'` sebelum ditulis ke file CSV. |
