import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  X,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ApiResponse } from '@/types';
import { TrustAppLogo } from '@/features/storefront/StorefrontLayout';
import { useAdminAuth } from '@/store/useAdminAuth';

const SIDEBAR_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/pos', label: 'Kasir POS', icon: ShoppingCart, end: false },
  { to: '/admin/chat-wa', label: 'Chat WhatsApp', icon: MessageSquare, end: false },
  { to: '/admin/transaksi', label: 'Transaksi', icon: Receipt, end: false },
  { to: '/admin/produk', label: 'Produk & Varian', icon: Package, end: false },
  { to: '/admin/laporan', label: 'Laporan Penjualan', icon: BarChart3, end: false },
  { to: '/admin/pengaturan', label: 'Pengaturan & Pesan', icon: Settings, end: false },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const { admin, checked, checkSession, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: waUnread = 0 } = useQuery({
    queryKey: ['admin-whatsapp-unread-badge'],
    enabled: Boolean(admin),
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ total_unread: number }>>('/admin/whatsapp/chats');
      return res.data.data.total_unread ?? 0;
    },
    refetchInterval: 6000,
  });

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
    <div className="h-full flex flex-col justify-between p-5 bg-[#111111] text-white border-r border-white/10">
      <div className="space-y-7">
        <div className="flex items-center justify-between">
          <Link to="/admin" className="space-y-1">
            <TrustAppLogo />
            <p className="font-mono-num font-bold text-[10px] tracking-wider text-[#FFBB00] pl-10">
              ADMIN POS
            </p>
          </Link>
          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 text-white/60 hover:text-white"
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
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-[4px] text-sm transition ${
                    isActive
                      ? 'bg-[#FFBB00] text-[#111111] font-bold'
                      : 'text-white/70 font-medium hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="flex-1">{item.label}</span>
                {item.to === '/admin/chat-wa' && waUnread > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#22C55E] text-[#111111] text-[10px] font-bold">
                    {waUnread}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-white/10 space-y-3">
        <div>
          <p className="text-[13px] font-semibold text-white truncate">{admin.name}</p>
          <p className="text-xs text-white/55 truncate">{admin.email}</p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Link to="/" className="text-xs font-semibold text-[#FFBB00] hover:underline">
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
    <div className="min-h-dvh flex bg-[#F7F7F7] text-[#282828]">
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
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#111111] text-white flex items-center justify-between border-b border-white/10">
          <button
            type="button"
            aria-label="Buka menu admin"
            onClick={() => setSidebarOpen(true)}
            className="w-10 h-10 rounded-[4px] flex items-center justify-center hover:bg-white/10"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-base tracking-wide">TRUSTAPP POS</span>
          <span className="w-10" />
        </header>

        <main className="flex-1 p-5 sm:p-7 lg:p-8 max-w-[1320px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
