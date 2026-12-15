import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/produk', label: 'Produk', end: false },
  { to: '/cek-pembelian', label: 'Cek Pembelian', end: false },
  { to: '/kontak', label: 'Kontak', end: false },
];

export function TrustAppLogo({ darkText = false }: { darkText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <img
        src="/logo-trustapp.png"
        alt="Logo TrustApp"
        width={38}
        height={38}
        className="w-9 h-9 object-contain shrink-0"
      />
      <span
        className={`font-display font-bold text-xl tracking-[0.04em] uppercase ${
          darkText ? 'text-[#282828]' : 'text-white'
        }`}
      >
        TRUSTAPP
      </span>
    </span>
  );
}

export function StorefrontLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh flex flex-col bg-white text-[#282828]">
      {/* Dark Charcoal Header matching XTRA aesthetic */}
      <header className="sticky top-0 z-40 bg-[#282828]/95 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-[78px] flex items-center justify-between gap-4">
          <Link to="/" aria-label="Beranda TrustApp">
            <TrustAppLogo />
          </Link>

          <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-[4px] text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#FFBB00] text-[#111111] font-semibold'
                      : 'text-white/85 hover:text-[#FFBB00]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/produk"
              className="px-5 py-2.5 rounded-[5px] bg-[#FFBB00] hover:bg-white text-[#111111] text-[14px] font-semibold transition-colors inline-flex items-center gap-2"
            >
              <span>Pesan Sekarang</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-11 h-11 rounded-[5px] border border-white/15 bg-[#353535] flex items-center justify-center text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#222222] px-5 py-4 space-y-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-[5px] text-sm font-semibold ${
                    isActive ? 'bg-[#FFBB00] text-[#111111]' : 'text-white/85 hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Dark Charcoal Footer with subtle white/11 vertical dividers */}
      <footer className="bg-[#282828] text-white border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10 gap-8 md:gap-0">
            <div className="md:pr-8 space-y-3">
              <TrustAppLogo />
              <p className="text-[13px] leading-relaxed text-white/60">
                Platform katalog dan POS aplikasi premium tanpa login. Cukup isi email dan nomor HP
                aktif, dapatkan Kode Order instan, lalu pantau di Cek Pembelian.
              </p>
            </div>

            <div className="pt-6 md:pt-0 md:px-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FFBB00]">
                Menu Storefront
              </p>
              <div className="grid grid-cols-2 gap-2.5 text-sm text-white/70">
                <Link to="/" className="hover:text-[#FFBB00] transition">Beranda</Link>
                <Link to="/produk" className="hover:text-[#FFBB00] transition">Produk</Link>
                <Link to="/cek-pembelian" className="hover:text-[#FFBB00] transition">Cek Pembelian</Link>
                <Link to="/kontak" className="hover:text-[#FFBB00] transition">Kontak</Link>
              </div>
            </div>

            <div className="pt-6 md:pt-0 md:pl-8 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FFBB00]">
                Jam Layanan Resmi
              </p>
              <p className="text-sm font-medium text-white">Setiap Hari · 08.00 - 22.00 WIB</p>
              <p className="text-xs text-white/55">
                Konfirmasi pembayaran langsung terhubung ke WhatsApp admin resmi TrustApp.
              </p>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/50">
            <span>© 2026 TrustApp Digital POS. Seluruh hak cipta dilindungi.</span>
            <span>Pesan aplikasi premium tanpa registrasi akun.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
