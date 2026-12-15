# System Architecture & High-Level Design — TrustApp

> **Versi Dokumen**: 1.0  
> **Tanggal**: 15 Desember 2026  
> **Pola Arsitektur**: Decoupled Modular Monolith (React Vite SPA + Laravel 12 REST API + PostgreSQL)

---

## 1. Struktur Repositori (Clean Slate)

Karena proyek dibangun ulang dari nol secara terpisah antara Frontend Vite dan Backend Laravel, struktur direktori target dirancang sebagai monorepo bersih:

```text
proyek-aplikasi-premium/
├── .agents/                  # 12 dokumen perencanaan & governance proyek
├── agent.md                  # Panduan ringkas operasional AI & developer
├── backend/                  # Laravel 12 API-only Modular Monolith
│   ├── app/
│   │   ├── Actions/          # Single-responsibility business actions (CreateGuestOrder, CreatePosOrder, etc.)
│   │   ├── Enums/            # OrderStatus, OrderSource, AccountType, MessageStatus
│   │   ├── Http/
│   │   │   ├── Controllers/Api/V1/
│   │   │   │   ├── Public/   # HomeController, ProductController, OrderController, OrderTrackingController, ContactController
│   │   │   │   └── Admin/    # AuthController, DashboardController, CategoryController, ProductController, VariantController, TransactionController, ReportController, SettingController, ContactMessageController
│   │   │   ├── Middleware/   # SecurityHeaders, EnsureAdminRole, ForceJsonResponse
│   │   │   ├── Requests/     # FormRequest validasi ketat & sanitasi
│   │   │   └── Resources/    # API Resource transformer (whitelist field output)
│   │   ├── Models/           # Eloquent models
│   │   └── Services/         # OrderCodeGenerator, WhatsAppUrlBuilder, SalesReportService, PhoneNormalizer
│   ├── database/
│   │   ├── migrations/       # PostgreSQL migrations
│   │   └── seeders/          # AdminSeeder, DemoCatalogSeeder, StoreSettingSeeder
│   └── routes/
│       └── api.php           # Seluruh rute /api/v1/*
└── frontend/                 # React 19 + TypeScript + Vite + Tailwind CSS v4
    ├── src/
    │   ├── app/              # Router, QueryClientProvider, AuthProvider
    │   ├── features/
    │   │   ├── storefront/   # Beranda, Produk, Detail+OrderForm, OrderSuccess, CekPembelian, Kontak
    │   │   └── admin/        # Login, Dashboard, Categories, Products/Variants, Transactions/POS, Reports, Settings, Messages
    │   ├── components/       # Reusable UI primitives (layout, feedback, inputs)
    │   ├── lib/              # Axios client (withCredentials + CSRF), formatters (IDR, date, phone)
    │   └── types/            # TypeScript interfaces sinkron dengan Laravel API Resources
    └── vite.config.ts
```

---

## 2. Diagram Arsitektur & Alur Data

### 2.1 High-Level Architecture

```mermaid
flowchart LR
    subgraph Client["Browser (Mobile & Desktop)"]
        SF["Storefront Pelanggan\n(React Vite SPA — Tanpa Login)"]
        ADM["Dashboard Admin POS\n(React Vite SPA — Lazy Loaded)"]
    end

    subgraph API["Backend Laravel 12 REST API (/api/v1)"]
        MW["Middleware Pipeline\nCORS | Security Headers | Rate Limit | Sanctum Auth"]
        PUB["Public Controllers\nKatalog, Order Guest, Cek Pembelian, Kontak"]
        ADMC["Admin Controllers\nAuth, CRUD Produk, POS Transaksi, Laporan"]
        SVC["Domain Services & Actions\nOrderService, OrderCodeGenerator, WhatsAppBuilder, ReportService"]
    end

    subgraph Data["Data & External"]
        PG[("PostgreSQL 16+\nACID Transactions")]
        CACHE[("Cache / Throttle Store\nDB / Redis")]
        WA["WhatsApp Web / App\n(Redirect Format Pesanan)"]
    end

    SF -->|HTTPS JSON| MW
    ADM -->|HTTPS JSON + HttpOnly Cookie| MW
    MW --> PUB
    MW --> ADMC
    PUB --> SVC
    ADMC --> SVC
    SVC --> PG
    MW --> CACHE
    SF -.->|Redirect wa.me + teks otomatis| WA
```

### 2.2 Alur Data Kritis 1: Pemesanan Pelanggan (Hybrid POS + WA)

```mermaid
sequenceDiagram
    actor User as Pelanggan (Tanpa Login)
    participant FE as Frontend Vite (React)
    participant API as Laravel API (/api/v1/orders)
    participant DB as PostgreSQL

    User->>FE: Pilih Produk + Varian, isi Email & No HP, klik Pesan
    FE->>FE: Validasi Zod (Email, No HP, Qty)
    FE->>API: POST /api/v1/orders {variant_id, qty, email, phone, payment_method_id}
    API->>API: Rate Limit Check (5 req/10 min) + FormRequest Sanitasi + Normalisasi No HP
    API->>DB: BEGIN TRANSACTION
    API->>DB: Query ProductVariant aktif & harga asli dari DB
    API->>API: Hitung subtotal & grand_total (server-side) + Generate Kode Order unik
    API->>DB: INSERT orders & order_items + status_logs
    API->>DB: COMMIT
    API->>API: Bangun WhatsApp Redirect URL dengan template pesanan
    API-->>FE: 201 Created {order_code, summary, payment_instructions, whatsapp_url}
    FE-->>User: Tampilkan Kode Order, QRIS/Transfer, & Tombol Konfirmasi WhatsApp
```

### 2.3 Alur Data Kritis 2: Cek Pembelian (Tanpa Login)

```mermaid
sequenceDiagram
    actor User as Pelanggan
    participant FE as Halaman Cek Pembelian
    participant API as Laravel API (/api/v1/orders/track)
    participant DB as PostgreSQL

    User->>FE: Masukkan Kode Order + (Email atau No HP)
    FE->>API: POST /api/v1/orders/track {order_code, contact}
    API->>API: Rate Limit Check (15 req/5 min per IP) + Normalisasi contact
    API->>DB: SELECT order WHERE order_code = ? AND (LOWER(email) = ? OR phone = ?)
    alt Cocok
        DB-->>API: Order + Items + PaymentMethod + StatusLogs
        API-->>FE: 200 OK (Data ter-masking aman, tanpa data sensitif internal)
        FE-->>User: Tampilkan Status, Timeline & Detail Pembelian
    else Tidak Cocok
        API-->>FE: 404 Not Found {message: "Pesanan tidak ditemukan atau kontak tidak cocok."}
        FE-->>User: Tampilkan pesan error generik
    end
```

---

## 3. Desain Modul Internal Backend

1. **Controllers (Thin)**: Hanya menerima FormRequest tervalidasi, memanggil Action/Service, dan mengembalikan API Resource. Tidak ada query kompleks atau kalkulasi harga di controller.
2. **Actions / Services (Domain Logic)**:
   - `CreateGuestOrderAction`: Validasi ketersediaan varian, kunci/verifikasi metode bayar, hitung harga server-side, generate `order_code`, simpan transaksi atomik, kembalikan payload + `whatsapp_url`.
   - `CreateManualPosOrderAction`: Pencatatan transaksi dari kasir admin (multi-item), mendukung status langsung `completed` atau `pending_payment`.
   - `UpdateOrderStatusAction`: Enforces transisi status yang sah (*state machine*), mencatat riwayat ke `order_status_logs`, dan memperbarui timestamp pembayaran/penyelesaian.
   - `TrackOrderService`: Pencocokan aman `order_code` + `email/phone` dengan *constant-pattern generic error* agar mencegah enumerasi kode order.
   - `SalesReportService`: Query agregasi PostgreSQL optimal (omzet, profit, AOV, tren harian, produk terlaris, ekspor CSV aman).
3. **API Resources (Strict Output Filtering)**: Semua respons JSON difilter eksplisit via `JsonResource` agar field internal (`password`, `cost_price` pada endpoint publik, `remember_token`, dsb.) tidak pernah bocor.

---

## 4. Strategi Caching & Optimasi

- **Katalog Publik (`GET /api/v1/products`, `GET /api/v1/categories`, `GET /api/v1/home`)**:
  - Di-cache di sisi server (TTL 5 menit) dengan cache invalidation otomatis setiap kali Admin mengubah Kategori, Produk, Varian, atau Pengaturan Toko.
  - Di sisi frontend dikelola TanStack Query (`staleTime: 60_000`).
- **Endpoint Transaksi & Cek Pembelian**: **Tidak pernah di-cache** (`Cache-Control: no-store`) agar status pesanan selalu real-time dan data pelanggan tidak tersimpan di proxy/browser cache.
- **Code Splitting Frontend**:
  - Bundle Storefront (`/`, `/produk`, `/cek-pembelian`, `/kontak`) terpisah dari bundle Admin (`/admin/*`) menggunakan `React.lazy` + `Suspense`.
