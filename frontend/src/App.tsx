import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StorefrontLayout } from '@/features/storefront/StorefrontLayout';
import { HomePage } from '@/features/storefront/HomePage';
import { ProductsPage } from '@/features/storefront/ProductsPage';
import { ProductDetailPage } from '@/features/storefront/ProductDetailPage';
import { OrderConfirmationPage } from '@/features/storefront/OrderConfirmationPage';
import { OrderTrackingPage } from '@/features/storefront/OrderTrackingPage';
import { ContactPage } from '@/features/storefront/ContactPage';

// Lazy-loaded Admin POS bundle (isolated from public storefront chunk)
const AdminLoginPage = lazy(() =>
  import('@/features/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminLayout = lazy(() =>
  import('@/features/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboardPage = lazy(() =>
  import('@/features/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminPosPage = lazy(() =>
  import('@/features/admin/AdminPosPage').then((m) => ({ default: m.AdminPosPage }))
);
const AdminTransactionsPage = lazy(() =>
  import('@/features/admin/AdminTransactionsPage').then((m) => ({ default: m.AdminTransactionsPage }))
);
const AdminCatalogPage = lazy(() =>
  import('@/features/admin/AdminCatalogPage').then((m) => ({ default: m.AdminCatalogPage }))
);
const AdminReportsPage = lazy(() =>
  import('@/features/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('@/features/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminWhatsappInboxPage = lazy(() =>
  import('@/features/admin/AdminWhatsappInboxPage').then((m) => ({ default: m.AdminWhatsappInboxPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AdminFallback() {
  return (
    <div className="min-h-dvh bg-[#F6F5F1] flex items-center justify-center text-sm font-medium text-[#4E5A54]">
      Memuat Dashboard Admin POS...
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Storefront (No Customer Login) */}
          <Route element={<StorefrontLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/produk" element={<ProductsPage />} />
            <Route path="/produk/:slug" element={<ProductDetailPage />} />
            <Route path="/pesanan/:orderCode" element={<OrderConfirmationPage />} />
            <Route path="/cek-pembelian" element={<OrderTrackingPage />} />
            <Route path="/kontak" element={<ContactPage />} />
          </Route>

          {/* Admin Login Gate (Isolated) */}
          <Route
            path="/admin/login"
            element={
              <Suspense fallback={<AdminFallback />}>
                <AdminLoginPage />
              </Suspense>
            }
          />

          {/* Protected Admin POS Dashboard */}
          <Route
            path="/admin"
            element={
              <Suspense fallback={<AdminFallback />}>
                <AdminLayout />
              </Suspense>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="pos" element={<AdminPosPage />} />
            <Route path="chat-wa" element={<AdminWhatsappInboxPage />} />
            <Route path="transaksi" element={<AdminTransactionsPage />} />
            <Route path="produk" element={<AdminCatalogPage />} />
            <Route path="laporan" element={<AdminReportsPage />} />
            <Route path="pengaturan" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
