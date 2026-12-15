# Product Requirements Document (PRD) — TrustApp

> **Versi Dokumen**: 1.0  
> **Tanggal**: 15 Desember 2026  
> **Nama Produk**: TrustApp (Website POS & Storefront Aplikasi Premium)  
> **Pendekatan Pembangunan**: Clean Slate (Decoupled Monorepo: Frontend Vite React + Backend Laravel API + PostgreSQL)

---

## 1. Visi & Value Proposition

**TrustApp** adalah platform Point of Sale (POS) dan storefront digital untuk penjualan lisensi/akun aplikasi premium (seperti CapCut Pro, Alight Motion Pro, Canva Pro, dan aplikasi digital sejenis).

### Value Proposition Utama
- **Checkout Tanpa Hambatan (Zero-Friction Guest Ordering)**: Pelanggan tidak perlu membuat akun atau login untuk memesan. Cukup pilih aplikasi & varian, masukkan **Email aktif** dan **Nomor HP/WhatsApp aktif**, lalu dapatkan **Kode Order** instan.
- **Alur Transaksi Hybrid (Web POS + WhatsApp)**: Setiap pesanan tercatat otomatis di database POS TrustApp lengkap dengan Kode Order, instruksi pembayaran (QRIS/Transfer), dan tombol redirect WhatsApp dengan format pesanan terisi otomatis.
- **Transparansi Tanpa Login (Cek Pembelian)**: Pelanggan dapat memantau progres pesanannya kapan saja melalui halaman **Cek Pembelian** hanya dengan memasukkan **Kode Order** dan **Email atau Nomor HP/WA**.
- **Operasional Terpusat dalam Dashboard Admin POS**: Admin/kasir memiliki dashboard terproteksi login untuk mengelola kategori, produk, varian, mencatat transaksi (baik dari web maupun input kasir manual/WA), memverifikasi pembayaran, dan memantau laporan penjualan.

---

## 2. Problem Statement & Target User Persona

### Problem Statement
1. **Friksi Login Mengurangi Konversi**: Pembeli produk digital nominal kecil–menengah sering membatalkan pembelian jika dipaksa registrasi dan verifikasi akun terlebih dahulu.
2. **Order WhatsApp Manual Rawan Hilang & Salah Rekap**: Pencatatan manual di chat WhatsApp menyulitkan pelacakan status pembayaran, riwayat pelanggan, dan perhitungan omzet harian/bulanan.
3. **Pelanggan Sering Bertanya Status Pesanan**: Tanpa halaman pelacakan berbasis kode order, admin dibanjiri pertanyaan berulang mengenai status pesanan.

### Target User Persona

| Persona | Karakteristik | Kebutuhan Utama |
| :--- | :--- | :--- |
| **Pelanggan (Guest Buyer)** | Pelajar, mahasiswa, kreator konten, pekerja kreatif (usia 16–35 tahun), dominan akses via mobile. | Melihat katalog & harga transparan, memesan cepat tanpa login, bayar via QRIS/Transfer/WA, dan mengecek status order via Kode Order. |
| **Admin / Kasir (Owner & Staff)** | Pemilik toko TrustApp atau operator kasir harian. | Login aman ke dashboard POS, tambah/ubah produk & varian, catat order manual maupun proses order web, verifikasi bayar, serta lihat & ekspor laporan penjualan. |

---

## 3. Arsitektur Dua Dashboard (Dual-Surface Experience)

TrustApp memisahkan pengalaman menjadi dua area fungsional yang tegas:

1. **Dashboard / Storefront Pelanggan (Publik — Tanpa Login)**
   - **Beranda (`/`)**: Ringkasan brand TrustApp, keunggulan layanan, kategori utama, daftar produk populer, panduan pemesanan 3 langkah, dan pintasan ke halaman Produk & Cek Pembelian.
   - **Produk (`/produk` & `/produk/:slug`)**: Katalog seluruh aplikasi premium dengan pencarian, filter kategori, pilihan varian (mis. 1 Bulan Sharing, 1 Bulan Private, 3 Bulan, 1 Tahun), transparansi harga & ketersediaan, serta panel/modal **Form Pemesanan Cepat** (Email aktif + Nomor HP/WA aktif + pilihan metode pembayaran).
   - **Konfirmasi & Kode Order (`/pesanan/:orderCode`)**: Muncul otomatis setelah klik Pesan. Menampilkan **Kode Order** (contoh: `TA-20261215-0042`), ringkasan pesanan, instruksi pembayaran (QRIS/Transfer Bank), tombol salin Kode Order, dan tombol **Konfirmasi via WhatsApp** (format pesan otomatis terisi).
   - **Cek Pembelian (`/cek-pembelian`)**: Halaman khusus pelacakan pesanan tanpa login. Pelanggan memasukkan **Kode Order** + **Email atau Nomor HP/WA** untuk melihat status pesanan (`Menunggu Pembayaran`, `Menunggu Verifikasi`, `Diproses`, `Selesai`, `Dibatalkan`), rincian item, waktu transaksi, dan catatan admin.
   - **Kontak (`/kontak`)**: Kanal resmi TrustApp (WhatsApp, Email, Jam Operasional), daftar FAQ singkat, dan formulir kirim pesan kontak yang masuk ke Dashboard Admin.

2. **Dashboard Admin / POS (Terproteksi — Wajib Login Admin)**
   - **Login Admin (`/admin/login`)**: Gerbang autentikasi khusus admin dengan proteksi rate-limiting dan tanpa registrasi publik.
   - **Ringkasan Dashboard (`/admin`)**: KPI omzet hari ini & bulan ini, total transaksi, jumlah order menunggu konfirmasi, grafik tren penjualan, dan aktivitas order terbaru.
   - **Kelola Kategori, Produk, & Varian (`/admin/kategori`, `/admin/produk`)**: CRUD penuh kategori aplikasi, produk (nama, slug, deskripsi, ikon/gambar, badge unggulan, status aktif), serta varian produk (nama varian, durasi, tipe private/sharing, harga jual, harga modal opsional, status stok/ketersediaan).
   - **Pencatatan Transaksi / POS (`/admin/transaksi` & `/admin/pos`)**:
     - Kelola seluruh pesanan yang masuk dari Storefront (filter status, pencarian kode order/email/no HP, verifikasi pembayaran, ubah status ke `Diproses`/`Selesai`/`Dibatalkan`, tambah catatan pengiriman).
     - Mode **Kasir POS Manual**: Admin dapat mencatat transaksi offline/langsung dari chat WhatsApp dengan memilih produk & varian, mengisi email & nomor HP pelanggan, serta metode bayar — otomatis menerbitkan Kode Order dan masuk ke laporan penjualan.
   - **Laporan Penjualan (`/admin/laporan`)**: Rekap penjualan berdasarkan rentang tanggal (harian, mingguan, bulanan, custom), total pendapatan, total transaksi sukses/batal, produk & varian terlaris, ringkasan per metode pembayaran, serta ekspor laporan ke CSV.
   - **Pengaturan Toko & Pesan Kontak (`/admin/pengaturan`, `/admin/pesan`)**: Kelola nomor WhatsApp tujuan order, template format pesan WA, metode pembayaran (QRIS/Transfer), serta daftar pesan dari halaman Kontak.

---

## 4. Core Features Breakdown per Milestone Rilis

### Phase 1 — Foundation & Core Backend (MVP Infrastructure)
- Setup monorepo clean slate: `backend/` (Laravel 12 API + PostgreSQL) dan `frontend/` (React 19 + TypeScript + Vite + Tailwind CSS v4).
- Skema database PostgreSQL, migrasi, seeder admin default, dan seeder contoh katalog (CapCut Pro, Alight Motion Pro, Canva Pro).
- Sistem autentikasi Admin yang aman (Laravel Sanctum / Cookie HTTPOnly SPA auth).

### Phase 2 — Storefront Pelanggan & Alur Pemesanan Hybrid
- Halaman **Beranda**, **Produk** (katalog, filter, detail, varian), dan **Kontak**.
- Form pemesanan tanpa login (validasi Email aktif & Nomor HP/WA aktif).
- Generasi **Kode Order** unik + halaman ringkasan pembayaran (QRIS/Transfer) + generator link redirect WhatsApp berformat otomatis.
- Halaman **Cek Pembelian** berbasis kombinasi `Kode Order` + (`Email` atau `Nomor HP`).

### Phase 3 — Dashboard Admin & Modul POS
- Dashboard ringkasan metrik harian/bulanan.
- CRUD Kategori Produk, Produk, dan Varian Produk.
- Modul **Pencatatan Transaksi** (kelola order web + form Kasir POS manual) & manajemen metode pembayaran.
- Modul **Laporan Penjualan** (filter tanggal, grafik tren, top produk, ekspor CSV) & inbox pesan Kontak.

### Phase 4 — Security Hardening, QA & Visual Polish
- Audit keamanan sesuai 20-Point Security Standard (validasi ketat, sanitasi, rate limiting order & cek pembelian, CORS, CSP, security headers).
- Eksplorasi & finalisasi desain visual UI/UX (menunggu sesi desain tersendiri via Stitch MCP sesuai preferensi user).
- Pengujian otomatis Backend (PHPUnit) & Frontend (Vitest / Playwright) untuk seluruh alur kritis.

---

## 5. User Journey & Alur Interaksi Utama

### Journey A: Pemesanan oleh Pelanggan (Tanpa Login)
1. Pelanggan membuka **Beranda** atau langsung ke halaman **Produk**.
2. Pelanggan memilih aplikasi (mis. **CapCut Pro**) dan memilih varian (mis. **1 Bulan Private — Rp 25.000**).
3. Pelanggan mengklik tombol **Pesan Sekarang**, lalu mengisi:
   - **Email Aktif** (contoh: `budi@gmail.com`)
   - **Nomor HP / WhatsApp Aktif** (contoh: `081234567890`)
   - **Jumlah (Qty)** & **Metode Pembayaran** (QRIS / Transfer Bank)
4. Pelanggan mengklik **Buat Pesanan**.
5. Backend memvalidasi data, menghitung total dari harga database (anti manipulasi harga client), menyimpan transaksi ke PostgreSQL dengan status `pending_payment`, dan mengembalikan **Kode Order** unik (mis. `TA-20261215-7K9M`).
6. Sistem menampilkan halaman konfirmasi berisi:
   - **Kode Order** (dengan tombol Salin + peringatan simpan kode untuk Cek Pembelian)
   - Instruksi pembayaran (QRIS/Nomor Rekening)
   - Tombol **Lanjut Konfirmasi ke WhatsApp** yang otomatis membuka `https://wa.me/<nomor_admin>?text=...` berisi format pesanan lengkap (Kode Order, Produk, Varian, Qty, Total, Email, No HP).

### Journey B: Cek Pembelian oleh Pelanggan (Tanpa Login)
1. Pelanggan membuka halaman **Cek Pembelian**.
2. Pelanggan memasukkan **Kode Order** dan **Email atau Nomor HP** yang digunakan saat memesan.
3. Sistem memverifikasi kecocokan pasangan `order_code` + (`customer_email` ATAU `customer_phone`) dengan proteksi rate-limit dan masking data sensitif parsial.
4. Sistem menampilkan status terbaru pesanan (timeline progres), detail produk/varian, total bayar, catatan dari admin, dan tombol bantuan WhatsApp.

### Journey C: Operasional Admin POS
1. Admin login melalui `/admin/login`.
2. Admin memantau pesanan baru masuk pada menu **Pencatatan Transaksi**.
3. Setelah pembayaran diterima via QRIS/Transfer/WA, Admin memverifikasi transaksi dan mengubah status menjadi `processing` lalu `completed` (serta dapat menambahkan catatan transaksi).
4. Jika ada pembeli langsung lewat WA tanpa lewat web, Admin membuka **Kasir POS Manual**, memilih produk/varian, memasukkan email & nomor HP pelanggan, dan menyimpan transaksi — Kode Order tetap diterbitkan agar pelanggan bisa mengeceknya di halaman Cek Pembelian.
5. Di akhir hari/bulan, Admin membuka **Laporan Penjualan** untuk meninjau omzet, produk terlaris, dan mengunduh rekap CSV.

---

## 6. Kriteria Keberhasilan (Success Metrics)
- Waktu penyelesaian alur pesan pelanggan (dari pilih produk hingga mendapat Kode Order & tombol WA) ≤ **45 detik**.
- 100% pesanan yang diklik pelanggan tercatat konsisten di PostgreSQL sebelum redirect ke WhatsApp.
- Halaman **Cek Pembelian** dapat menampilkan status akurat dalam `< 200ms` respon API tanpa membocorkan data pesanan milik pelanggan lain.
- Admin dapat mencatat transaksi POS dan menghasilkan laporan penjualan akurat berdasarkan rentang tanggal tanpa rekonsiliasi manual di spreadsheet.
