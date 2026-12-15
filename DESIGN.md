# DESIGN.md — TrustApp Design System

> **Mode Antislop**: `DURING (session override)`  
> **Design Read**: Trust-first digital commerce storefront (Persuade mode) + high-clarity POS Admin dashboard (Operate mode) for Indonesian creators, students, and daily digital buyers, with a calm, tactile editorial-fintech language.  
> **Figma File**: https://www.figma.com/design/6BeUlsnptSH5KQttV6NhR9

---

## 1. Visual Theme & Atmosphere

TrustApp avoids the generic dark-purple neon aesthetic common in digital shops. Instead, it uses a grounded **Editorial Fintech** atmosphere: warm alabaster paper surfaces (`#F6F5F1`), crisp chalk cards (`#FFFFFF`), hairline stone borders (`#DFDDD4`), and a singular **Trust Emerald** (`#0F766E`) accent paired with **Deep Forest Slate** (`#111D18`) for high-contrast structural anchors (POS receipt panels, Order Code cards, and the Admin POS sidebar).

### Calibrated Dials
- **Storefront Pelanggan (Persuade)**: `DESIGN_VARIANCE: 7` · `MOTION_INTENSITY: 5` · `VISUAL_DENSITY: 4`
- **Dashboard Admin POS (Operate)**: `DESIGN_VARIANCE: 3` · `MOTION_INTENSITY: 3` · `VISUAL_DENSITY: 7`

---

## 2. Color Palette & Roles (WCAG AA+ Verified)

- **Warm Alabaster** (`#F6F5F1`) — Primary page canvas for both Storefront and Admin workspace
- **Pure Chalk** (`#FFFFFF`) — Elevated cards, forms, catalog items, and data tables
- **Stone Tint** (`#EDEBE4`) — Secondary surface, input backgrounds, table header fills, inactive chips
- **Deep Forest Slate** (`#111D18`) — Admin sidebar, Order Code confirmation header, dark editorial contrast panels (never pure `#000000`)
- **Charcoal Ink** (`#141917`) — Primary headings and body text (16.5:1 on Alabaster)
- **Muted Sage** (`#4E5A54`) — Secondary copy, subtitles, descriptions (6.3:1 on Alabaster)
- **Slate Mist** (`#6C7772`) — Captions, timestamps, helper text (4.55:1 on White)
- **Warm Hairline** (`#DFDDD4`) — 1px structural borders and dividers
- **Trust Emerald** (`#0F766E`) — Primary accent (CTAs, active navigation, selected variant ring, focus rings; 5.4:1 with white text)
- **Deep Emerald** (`#115E59`) — Primary button hover/pressed state
- **Mint Wash** (`#E6F4F1`) — Soft accent tint for selected variant cards and active tabs
- **Semantic Success** (`#15803D` / `#DCFCE7`) — Status Selesai, Tersedia, WhatsApp confirmation action
- **Semantic Warning** (`#B45309` / `#FEF3C7`) — Status Menunggu Pembayaran, Diproses
- **Semantic Danger** (`#B91C1C` / `#FEE2E2`) — Status Dibatalkan, Habis, form validation errors

---

## 3. Typography Rules

- **Display (Storefront Headlines)**: `Bricolage Grotesque` (`Bold`, `SemiBold`, tight tracking `-2%`) — Editorial warmth and instant brand character without AI-default genericness.
- **UI & Body (Storefront + Admin)**: `Plus Jakarta Sans` (`Regular`, `Medium`, `SemiBold`, `Bold`) — High legibility for Bahasa Indonesia copy, buttons, forms, and dense POS tables.
- **Monospace (Prices, Order Codes, POS Totals)**: `JetBrains Mono` (`Medium`, `SemiBold`, `Bold`, `tabular-nums`) — Ensures Rupiah prices (`Rp 28.000`), Order Codes (`TA-20261215-7K9M`), and financial reports align vertically with zero visual jitter.
- **Banned**: `Inter`, generic system serif fonts, decorative uppercase monospace headers.

---

## 4. Component Stylings

- **Buttons**: Crisp `10px` radius, flat matte surface (no neon outer glow). Primary fill `#0F766E` with white text; Secondary outline `1px solid #DFDDD4` on `#FFFFFF`; WhatsApp CTA `#15803D`. Tactile `-1px` active feedback. Minimum `44px` tap target height.
- **Cards**: `14px` radius, `1px solid #DFDDD4` hairline border, subtle tinted whisper elevation only on sticky checkout/order summary cards. No nested card-inside-card stacks.
- **Inputs**: Visible label above input, `44px` height, `10px` radius, `#FFFFFF` surface with `1px solid #C6C3B8` border, `#0F766E` 2px focus ring, inline error message below.
- **Status Badges**: Subtle semantic background (`#DCFCE7`, `#FEF3C7`, `#FEE2E2`, `#EDEBE4`) with high-contrast text, `6px` radius (not generic glowing pills).
- **POS Tables & Receipts**: Crisp horizontal hairline rows (`#DFDDD4`), right-aligned `JetBrains Mono` currency columns, clear status indicator badges.

---

## 5. Layout Principles

- **Storefront (1440px desktop, max-width 1240px container)**: Asymmetric split hero (left narrative + CTA, right live Order Code & quick-order preview), varied section rhythm (never 3 equal feature cards), sticky order summary on product detail.
- **Admin POS (1440px desktop)**: Fixed `256px` Deep Forest Slate sidebar + fluid Alabaster workspace with crisp 24px grid gaps. Dedicated 2-column split on Kasir POS (left catalog tiles, right sticky POS receipt).
- **Mobile Collapse (< 768px)**: Strict single-column collapse, zero horizontal overflow, 44px minimum interactive touch targets.

---

## 6. Anti-Patterns Strictly Enforced

- No em dashes (`—`) in any UI copy (use commas, colons, periods, or middots `·`).
- No purple-blue gradients, radial glowing orbs, or glassmorphism stacked across surfaces.
- No fake statistics (`10K+ users`, `99.9% uptime`) or fabricated testimonials with fictional avatars.
- No login/register links on the Storefront navbar (customers never log in; navigation strictly: **Beranda**, **Produk**, **Cek Pembelian**, **Kontak**).
- No dead buttons or links; every CTA connects to a real screen in the flow.
