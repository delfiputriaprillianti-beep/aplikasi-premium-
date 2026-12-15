import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  X,
} from 'lucide-react';
import { useAdminAuth } from '@/store/useAdminAuth';

const SIDEBAR_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/pos', label: 'Kasir POS', icon: ShoppingCart, end: false },
  { to: '/admin/transaksi', label: 'Transaksi', icon: Receipt, end: false },
  { to: '/admin/produk', label: 'Produk & Varian', icon: Package, end: false },
  { to: '/admin/laporan', label: 'Laporan Penjualan', icon: BarChart3, end: false },
  { to: '/admin/pengaturan', label: 'Pengaturan & Pesan', icon: Settings, end: false },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const { admin, checked, checkSession, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!checked) {
      void checkSession();
    }
  }, [checked, checkSession]);

  if (!checked) {
    return (
      <div className="min-h-dvh bg-[#F6F5F1] flex items-center justify-center">
        <div className="bg-white border border-[#DFDDD4] rounded-[14px] px-6 py-4 text-sm font-medium text-[#4E5A54]">
          Memverifikasi sesi admin...
        </div>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-5 bg-[#111D18] text-[#F6F5F1]">
      <div className="space-y-7">
        <div className="flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[8px] bg-[#0F766E] text-white font-display font-bold text-xs flex items-center justify-center">
              TA
            </span>
            <div>
              <p className="font-display font-bold text-lg leading-none">TrustApp</p>
              <p className="font-mono-num font-bold text-[10px] tracking-wider text-[#5EEAD4] mt-1">
                ADMIN POS
              </p>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 text-[#A7B5AE] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Navigasi Admin POS" className="space-y-1.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-[8px] text-sm transition ${
                    isActive
                      ? 'bg-[#0F766E] text-white font-bold'
                      : 'text-[#A7B5AE] font-medium hover:bg-[#1A2B24] hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-[#24382F] space-y-3">
        <div>
          <p className="text-[13px] font-semibold text-[#F6F5F1] truncate">{admin.name}</p>
          <p className="text-xs text-[#8B9C94] truncate">{admin.email}</p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Link to="/" className="text-xs font-medium text-[#5EEAD4] hover:underline">
            Lihat Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FCA5A5] hover:text-white"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh flex bg-[#F6F5F1] text-[#141917]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-dvh">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-[260px] max-w-[82vw] h-full">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Tutup latar sidebar"
            className="flex-1 bg-black/45"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#111D18] text-white flex items-center justify-between">
          <button
            type="button"
            aria-label="Buka menu admin"
            onClick={() => setSidebarOpen(true)}
            className="w-10 h-10 rounded-[8px] flex items-center justify-center hover:bg-[#1A2B24]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-base">TrustApp POS</span>
          <span className="w-10" />
        </header>

        <main className="flex-1 p-5 sm:p-7 lg:p-8 max-w-[1320px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
