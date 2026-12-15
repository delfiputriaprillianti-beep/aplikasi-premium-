# UI/UX Guidelines & Blueprint — TrustApp

> **Versi Dokumen**: 1.0  
> **Tanggal**: 15 Desember 2026  
> **Status Desain Visual**: **Selesai Dirancang di Figma** ([Buka File Figma TrustApp](https://www.figma.com/design/6BeUlsnptSH5KQttV6NhR9)) · Referensi sistem desain lengkap tersimpan di `DESIGN.md`.

---

## 1. Catatan Penting Alur Desain (Pre-Coding Gate)

Sebelum penulisan kode antarmuka (`frontend/`) dimulai:
1. Sesi perancangan visual **WAJIB** dilakukan terlebih dahulu menggunakan **Stitch MCP** (mengacu pada standar rekayasa UI anti AI-slop).
2. Mockup/hasil desain dari Stitch akan ditampilkan kepada user untuk konfirmasi palet warna, tipografi, dan komposisi final sebelum diimplementasikan ke React + Tailwind CSS v4.
3. Dokumen ini menetapkan **Information Architecture (IA)**, **struktur wireframe fungsional**, **standar aksesibilitas**, dan **guardrails anti-slop** agar seluruh halaman selaras dengan PRD & SRS.

---

## 2. Information Architecture (IA) & Navigasi

### 2.1 Storefront Pelanggan (Publik — Tanpa Login)
Navigasi utama (Top Navbar — bersih, maks 4 menu + 1 CTA):
1. **Beranda (`/`)**
2. **Produk (`/produk`)**
3. **Cek Pembelian (`/cek-pembelian`)**
4. **Kontak (`/kontak`)**
*(Tidak ada tombol Login/Daftar Pelanggan di navbar storefront agar antarmuka tetap fokus dan bebas friksi. Akses Admin berada di rute terpisah `/admin/login`.)*

### 2.2 Dashboard Admin POS (Terproteksi Login)
Navigasi Sidebar Admin:
1. **Dashboard (`/admin`)** — Ringkasan KPI & grafik penjualan
2. **Kasir POS (`/admin/pos`)** — Input transaksi manual cepat
3. **Transaksi (`/admin/transaksi`)** — Daftar order masuk & verifikasi status
4. **Produk & Varian (`/admin/produk`)** — Kelola aplikasi premium & paket durasi
5. **Kategori (`/admin/kategori`)** — Kelola kategori produk
6. **Laporan Penjualan (`/admin/laporan`)** — Rekap omzet, produk terlaris, ekspor CSV
7. **Metode Bayar & Pengaturan (`/admin/pengaturan`)** — QRIS/Transfer & No WhatsApp Admin
8. **Pesan Kontak (`/admin/pesan`)** — Inbox pesan dari halaman Kontak

---

## 3. Blueprint Struktur Halaman Utama

### 3.1 Beranda (`/`)
- **Hero Section**: Judul singkat jelas tentang aplikasi premium terpercaya tanpa ribet login, CTA utama *"Lihat Produk"* dan CTA sekunder *"Cek Pembelian"*.
- **Highlight Keunggulan**: 3–4 poin konkret (Tanpa Login, Kode Order Instan, Proses Cepat via WA, Harga Transparan).
- **Kategori Populer**: Filter cepat menuju halaman Produk.
- **Produk Unggulan**: Grid katalog aplikasi premium populer (CapCut Pro, Alight Motion Pro, Canva Pro, dll.) menampilkan harga mulai dari & tombol pilih varian.
- **Cara Pesan (3 Langkah)**: (1) Pilih Aplikasi & Varian -> (2) Isi Email & No HP Aktif -> (3) Dapat Kode Order & Konfirmasi Pembayaran.

### 3.2 Produk (`/produk`) & Detail Pemesanan (`/produk/:slug`)
- **Katalog**: Bilah pencarian, filter kategori (chips/tabs), opsi urutan, dan kartu produk bersih dengan indikator status tersedia/habis.
- **Halaman Detail & Form Order**:
  - Sisi kiri/atas: Info aplikasi, deskripsi layanan, daftar pilihan varian (durasi + tipe Private/Sharing + harga).
  - Sisi kanan/sticky card: **Form Pesan Cepat Tanpa Login**:
    - Input **Email Aktif** (helper text: *"Untuk pengiriman detail/aktivasi aplikasi"*)
    - Input **Nomor HP / WhatsApp Aktif** (helper text: *"Untuk konfirmasi pesanan & Cek Pembelian"*)
    - Pilih **Jumlah (Qty)** & **Metode Pembayaran** (QRIS / Transfer)
    - Ringkasan total otomatis + Tombol **Buat Pesanan**

### 3.3 Konfirmasi Kode Order (`/pesanan/:orderCode`)
- **Banner Kode Order Menonjol**: Menampilkan Kode Order besar (`TA-20261215-XXXX`) dengan tombol **Salin Kode** satu klik dan info: *"Simpan kode ini untuk mengecek status pembelian Anda."*
- **Instruksi Pembayaran**: Tampilan QRIS (dengan tombol unduh gambar QR) atau Nomor Rekening (dengan tombol salin nomor).
- **CTA Utama**: Tombol **Konfirmasi via WhatsApp** (langsung membuka WhatsApp dengan format pesanan terisi otomatis) + tautan ke halaman **Cek Pembelian**.

### 3.4 Cek Pembelian (`/cek-pembelian`)
- **Form Pencarian Sederhana (2 Input)**:
  - Input 1: **Kode Order** (mis. `TA-20261215-7K9M`)
  - Input 2: **Email atau Nomor HP/WhatsApp** yang digunakan saat memesan
  - Tombol **Cek Status Pembelian**
- **Kartu Hasil Pelacakan**:
  - Badge status yang jelas & timeline langkah (`Menunggu Pembayaran` -> `Diproses` -> `Selesai`).
  - Rincian item, total bayar, catatan admin, dan tombol **Hubungi Admin via WhatsApp** (sudah membawa Kode Order).
  - Error state ramah & generik jika tidak ditemukan (tanpa bocoran data).

### 3.5 Kontak (`/kontak`)
- Kartu informasi kanal resmi (WhatsApp Admin, Email, Jam Operasional) + FAQ ringkas (accordion).
- Form kirim pesan kontak dengan validasi instan dan notifikasi konfirmasi.

### 3.6 Dashboard Admin POS (`/admin/*`)
- Layout sidebar + topbar ringkas dengan kontras tinggi untuk keterbacaan tabel angka Rupiah (`tabular-nums`).
- **Kasir POS (`/admin/pos`)**: Split layout — kiri pemilih produk & varian (dengan pencarian cepat), kanan ringkasan struk POS (input email, no HP, metode bayar, status langsung `Selesai` atau `Pending`, tombol Simpan Transaksi).
- **Tabel Transaksi & Laporan**: Filter bar rapi, badge status semantik, modal detail transaksi + update status cepat, dan grafik tren penjualan.

---

## 4. Standar Anti AI-Slop & UX Keamanan

1. **Anti-Slop Visual Guardrails** (akan ditegakkan saat sesi desain Stitch):
   - Dilarang memakai gradient ungu-biru generik, glow neon berlebihan, atau kartu bertumpuk (card-inside-card).
   - Wajib gunakan `font-variant-numeric: tabular-nums` pada seluruh nominal harga Rupiah, kode order, dan tabel laporan.
   - Mobile-first tap targets minimum `44x44px`, tanpa horizontal overflow pada viewport 360px.
   - Animasi mikro menggunakan **Motion** hanya pada properti GPU (`transform`, `opacity`) dengan dukungan `prefers-reduced-motion`.
2. **UX Keamanan**:
   - Halaman Login Admin menampilkan pesan error generik (*"Email atau kata sandi salah"*) tanpa membedakan apakah email terdaftar atau tidak.
   - Tampilkan toggle show/hide password yang aksesibel dan peringatan ketika sesi admin mendekati habis / kedaluwarsa (`401` auto-redirect ke `/admin/login` dengan toast jelas).
   - Form order & cek pembelian menyediakan feedback validasi real-time yang ramah tanpa membocorkan informasi sensitif server.
