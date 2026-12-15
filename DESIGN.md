# DESIGN.md — TrustApp Design System (v2 · Charcoal & Amber Gold)

> **Referensi Visual**: Diadaptasi dari reverse-engineering `https://xtratheme.com/landing/`  
> **Mode Antislop**: `DURING (session override)`

## 1. Visual Theme & Atmosphere
Kontras tinggi dan tegas: memadukan ritme 3-level gelap (**Hero Slate Charcoal `#303030`**, **Primary Charcoal `#282828`**, **Deep Obsidian `#111111`**) dengan pita konten bersih (**Pure White `#FFFFFF`** & **Soft Gray `#F7F7F7`**) serta satu aksen utama berenergi tinggi: **Amber Gold (`#FFBB00`)**.

## 2. Color Palette & Roles
- **Amber Gold (`#FFBB00`)** — Tombol CTA utama, kata kunci headline, garis pemisah pill, ikon fitur, badge aktif, dan tab aktif (selalu berpasangan dengan teks `#111111` atau `#282828`, kontras AAA 11.4:1).
- **Charcoal (`#282828`)** — Navbar, blok katalog produk gelap, kartu fitur gelap, dan footer.
- **Deep Obsidian (`#111111`)** — Sidebar Admin POS, pita alur pemesanan/kapabilitas, dan kotak ikon pada tombol split-icon CTA.
- **Pure White (`#FFFFFF`)** — Pita fitur ringan, FAQ accordion, form pemesanan, dan kartu data POS.
- **Soft Canvas (`#F7F7F7`)** — Latar halaman sekunder (Katalog, Cek Pembelian, Kontak, Workspace Admin POS).
- **Body Charcoal (`#333333`) & Muted Gray (`#666666`)** — Teks isi dan deskripsi sekunder (WCAG AA+).

## 3. Typography
- **Primary & Display**: `Poppins` (`400`, `500`, `600`, `700`) — Headline tegas (`48px–54px`, highlight kuning pada kata kunci), navigasi rapi, dan keterbacaan UI modern.
- **Monospace**: `JetBrains Mono` (`500`, `700`, `tabular-nums`) — Nominal Rupiah, Kode Order (`TA-...`), dan angka laporan POS.

## 4. Signature Components & Layout Motifs
- **Split-Icon CTA Button**: Badan tombol `#FFBB00` dengan teks `#111111` (`rounded-[4px]`) dipadukan kotak ikon gelap `#282828` dengan ikon `#FFBB00` di sisi kanan/kiri.
- **Diagonal White Wave Cutout**: Transisi SVG gelombang diagonal putih memisahkan Hero gelap dengan pita keunggulan terang.
- **Dark Showcase Grid**: Kartu katalog produk pada pita `#282828` dengan efek hover lift (`-translate-y-2`), badge sudut kuning `#FFBB00`, dan border halus `rgba(255,255,255,0.12)`.
- **Overlapping Gold Banner**: Pita CTA `#FFBB00` overlap (`-mt-14`) yang menghubungkan katalog gelap dengan seksi alur 4 langkah `#111111`.
- **Interactive FAQ Accordion**: Kartu putih bersudut `5px` dengan shadow halus yang berubah warna latar menjadi `#FFBB00` saat aktif/hover.
