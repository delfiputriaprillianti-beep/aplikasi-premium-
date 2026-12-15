# QA, Test Strategy & Verification Matrix — TrustApp

> **Versi Dokumen**: 1.0  
> **Tanggal**: 15 Desember 2026  
> **Stack Pengujian**: PHPUnit 11 (Backend Laravel + PostgreSQL Test DB) | Vitest + React Testing Library (Frontend) | Playwright (E2E)

---

## 1. Piramida & Strategi Pengujian

1. **Backend Unit & Feature Tests (PHPUnit 11)**:
   - Menjalankan migrasi bersih pada database test PostgreSQL (`trustapp_pos_test`) menggunakan `RefreshDatabase`.
   - Menguji seluruh Actions/Services (`OrderCodeGenerator`, `PhoneNormalizer`, `WhatsAppUrlBuilder`, `SalesReportService`) dan seluruh endpoint `/api/v1/*`.
2. **Frontend Unit & Component Tests (Vitest + RTL)**:
   - Menguji validasi skema Zod (email, normalisasi nomor HP Indonesia, kode order), kalkulasi keranjang Kasir POS, interaksi form order guest, dan rendering status timeline Cek Pembelian.
3. **End-to-End Integration Tests (Playwright)**:
   - Menjalankan alur nyata dari browser ke API Laravel + PostgreSQL secara utuh.

---

## 2. Skenario Alur Kritis (Test Cases Matrix)

| ID | Modul | Tipe Kasus | Skenario Pengujian | Ekspektasi Hasil |
| :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Storefront Order | Happy Path | Pelanggan memilih CapCut Pro (1 Bulan Private, qty 1), isi email & No HP `081234567890`, pilih QRIS, klik Pesan. | Status `201`, data tersimpan di PostgreSQL (`customer_phone = 6281234567890`), `order_code` unik dikembalikan, `whatsapp_url` valid memuat rincian pesanan. |
| **TC-02** | Storefront Order | Boundary / Tamper | Payload dikirim dengan field tambahan `unit_price: 1` atau `grand_total: 0`. | Server mengabaikan harga client; total tetap dihitung dari `product_variants.price` di database. |
| **TC-03** | Storefront Order | Error Failure | Pelanggan memesan varian dengan `is_available = false` atau `is_active = false`. | Status `422 Unprocessable Entity`, pesanan tidak dibuat. |
| **TC-04** | Cek Pembelian | Happy Path (Email) | Pelanggan memasukkan `order_code` valid + `email` yang sesuai (case-insensitive). | Status `200`, menampilkan status, timeline, item, dan email/no HP ter-masking. |
| **TC-05** | Cek Pembelian | Happy Path (No HP) | Pelanggan memasukkan `order_code` valid + No HP format `0812...` (meski DB simpan `62812...`). | Normalizer menyamakan format -> Status `200`, data pembelian tampil. |
| **TC-06** | Cek Pembelian | Error / Anti-Enum | Pelanggan memasukkan `order_code` valid tapi email/no HP milik orang lain. | Status `404` dengan pesan generik sama persis seperti jika `order_code` tidak ada. |
| **TC-07** | Admin Auth | Security Guard | Akses `GET /api/v1/admin/transactions` tanpa login. | Status `401 Unauthorized`. |
| **TC-08** | Admin CRUD | Happy Path | Admin membuat Kategori -> Produk -> Varian (dengan `cost_price`), lalu cek API publik `/api/v1/public/products/{slug}`. | Produk & varian muncul di API publik, namun `cost_price` **tidak muncul** di payload publik. |
| **TC-09** | Admin POS Manual | Happy Path | Admin membuat transaksi multi-item di Kasir POS dengan status langsung `completed`. | Status `201`, `source = 'pos_manual'`, `order_code` terbit, `completed_at` terisi, dan langsung terhitung di Laporan Penjualan. |
| **TC-10** | Admin Status Flow | State Machine | Admin mengubah status order `pending_payment` -> `processing` -> `completed`. | Setiap transisi tercatat di `order_status_logs` dan langsung tercermin di halaman Cek Pembelian pelanggan. |
| **TC-11** | Laporan Penjualan | Accuracy | Terdapat 2 order `completed` (total Rp 75.000) dan 1 order `cancelled` (Rp 50.000). | Laporan omzet menampilkan Rp 75.000 (tidak menghitung order batal), ekspor CSV valid & rapi. |
| **TC-12** | Halaman Kontak | Happy Path | Pengunjung mengirim pesan via form Kontak. | Status `201`, tersimpan di `contact_messages` dengan status `unread` dan muncul di Inbox Admin. |

---

## 3. Security Exploit Simulation Matrix

| Vektor Serangan | Skenario Uji | Kriteria Lulus |
| :--- | :--- | :--- |
| **SQL Injection** | Kirim `' OR 1=1 --` pada parameter `search` katalog, `order_code` Cek Pembelian, dan login Admin. | Tidak ada error SQL, tidak ada bypass data, query tereksekusi aman via parameterized binding. |
| **XSS (Stored & Reflected)** | Kirim `<script>alert(1)</script>` pada `customer_note` order atau `message` halaman Kontak, lalu render di Dashboard Admin. | Tag berbahaya disanitasi/di-escape sehingga tampil sebagai teks biasa tanpa eksekusi script. |
| **IDOR / Order Enumeration** | Coba 20 kali kombinasi `order_code` acak di `/api/v1/public/orders/track`. | Diblokir dengan `429 Too Many Requests` setelah melewati batas 15 req/5 menit. |
| **Brute Force Login Admin** | Kirim 6 percobaan password salah berturut-turut ke `/api/v1/admin/auth/login`. | Percobaan ke-6 diblokir `429 Too Many Requests`; respons 1–5 tidak membocorkan apakah email terdaftar. |
| **File Upload Abuse** | Unggah file `.php` yang diubah ekstensinya menjadi `.png` pada endpoint upload gambar Produk/QRIS. | Ditolak `422` oleh validasi MIME/magic bytes. |
| **CSV Formula Injection** | Simpan transaksi dengan `customer_note = "=CMD|' /C calc'!A0"` lalu ekspor laporan CSV. | Sel di file CSV ter-escape menjadi `'=CMD|...` sehingga tidak dieksekusi Excel/Sheets. |
| **CORS Misconfiguration** | Kirim request dengan `Origin: https://evil.example` dan `credentials: include`. | Header `Access-Control-Allow-Origin` tidak dikembalikan untuk origin asing. |

---

## 4. Mocking External Services

- **WhatsApp Redirect (`wa.me`)**: Tidak memanggil API eksternal berbayar pada v1.0; cukup menguji fungsi `WhatsAppUrlBuilder` untuk memastikan URL encoding, nomor tujuan dari `store_settings`, dan format template pesan terisi akurat.
- **Storage Upload (Gambar Produk & QRIS)**: Gunakan `Storage::fake('public')` pada PHPUnit agar pengujian upload tidak mengotori filesystem lokal.
- **Waktu & Tanggal Laporan**: Gunakan `Carbon::setTestNow()` saat menguji filter laporan harian/bulanan agar hasil deterministik.
