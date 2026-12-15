import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/produk', label: 'Produk', end: false },
  { to: '/cek-pembelian', label: 'Cek Pembelian', end: false },
  { to: '/kontak', label: 'Kontak', end: false },
];

export function StorefrontLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F5F1] text-[#141917]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DFDDD4]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-[8px] bg-[#0F766E] text-white font-display font-bold text-sm flex items-center justify-center">
              TA
            </span>
            <span className="font-display font-bold text-xl tracking-[-0.02em] text-[#141917]">
              TrustApp
            </span>
          </Link>

          <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-1 text-sm transition-colors ${
                    isActive
                      ? 'font-bold text-[#0F766E]'
                      : 'font-medium text-[#4E5A54] hover:text-[#141917]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-5 h-0.5 rounded-full bg-[#0F766E]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/cek-pembelian"
              className="px-4 py-2.5 rounded-[10px] bg-[#111D18] text-white text-[13px] font-semibold hover:bg-[#1b2e26] active:translate-y-px transition"
            >
              Cek Status Order
            </Link>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-11 h-11 rounded-[10px] border border-[#DFDDD4] bg-white flex items-center justify-center text-[#141917]"
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#DFDDD4] bg-white px-5 py-4 space-y-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-3 rounded-[10px] text-sm font-semibold ${
                    isActive ? 'bg-[#E6F4F1] text-[#0F766E]' : 'text-[#4E5A54] hover:bg-[#F6F5F1]'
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

      <footer className="bg-[#111D18] text-[#F6F5F1] border-t border-[#24382F]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-md">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-[6px] bg-[#0F766E] text-white font-display font-bold text-xs flex items-center justify-center">
                TA
              </span>
              <span className="font-display font-bold text-lg">TrustApp</span>
            </div>
            <p className="text-[13px] leading-relaxed text-[#9BA7A1]">
              Katalog aplikasi premium tanpa login. Simpan kode order Anda untuk cek pembelian kapan saja.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[13px] font-medium text-[#D2D9D5]">
            <Link to="/" className="hover:text-white transition">Beranda</Link>
            <Link to="/produk" className="hover:text-white transition">Produk</Link>
            <Link to="/cek-pembelian" className="hover:text-white transition">Cek Pembelian</Link>
            <Link to="/kontak" className="hover:text-white transition">Kontak</Link>
            <span className="text-[#8B9C94]">Jam Layanan: 08.00 - 22.00 WIB</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
