import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TrustAppLogo } from '@/features/storefront/StorefrontLayout';
import { extractApiError } from '@/lib/api';
import { useAdminAuth } from '@/store/useAdminAuth';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { login, loading } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim() || !password) {
      setErrorMsg('Email admin dan kata sandi wajib diisi.');
      return;
    }
    try {
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Email atau kata sandi salah.'));
    }
  };

  return (
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-[#F7F7F7]">
      {/* Left Charcoal Brand Anchor */}
      <aside className="hidden lg:flex lg:col-span-5 xtra-hero-bg text-white p-14 flex-col justify-between border-r border-white/10">
        <TrustAppLogo />

        <div className="space-y-4 max-w-md">
          <p className="font-mono-num text-xs font-bold tracking-wider uppercase text-[#FFBB00]">
            PANEL OPERASIONAL ADMIN POS
          </p>
          <h1 className="font-display font-semibold text-4xl leading-tight tracking-tight text-white">
            Kelola katalog aplikasi, catat transaksi POS, dan pantau{' '}
            <span className="text-[#FFBB00]">omzet</span> dalam satu layar.
          </h1>
          <p className="text-sm leading-relaxed text-white/70">
            Halaman ini terisolasi khusus untuk Admin TrustApp. Pelanggan memesan langsung di
            Storefront tanpa login.
          </p>
        </div>

        <p className="font-mono-num text-xs text-white/45">
          Autentikasi Sanctum Terproteksi · Rate Limit 5x/menit
        </p>
      </aside>

      {/* Right Login Card */}
      <main className="lg:col-span-7 flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-[440px] bg-white border border-[#282828]/10 border-t-4 border-t-[#FFBB00] rounded-[5px] p-7 sm:p-9 space-y-6 shadow-[0_12px_36px_rgba(40,40,40,0.08)]">
          <div className="space-y-1.5">
            <div className="flex lg:hidden pb-2">
              <TrustAppLogo darkText />
            </div>
            <h2 className="font-display font-semibold text-2xl sm:text-[26px] tracking-tight text-[#282828]">
              Masuk Dashboard Admin
            </h2>
            <p className="text-sm text-[#666666]">
              Gunakan kredensial admin terdaftar untuk membuka sistem POS.
            </p>
          </div>

          {errorMsg && (
            <div role="alert" className="p-3.5 rounded-[4px] bg-[#FEE2E2] text-[#B91C1C] text-[13px] font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-[13px] font-semibold text-[#282828]">
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@trustapp.id"
                className="w-full h-11 px-3.5 rounded-[4px] bg-[#F7F7F7] border border-[#282828]/15 text-sm font-medium text-[#282828]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-[13px] font-semibold text-[#282828]">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi admin"
                  className="w-full h-11 pl-3.5 pr-24 rounded-[4px] bg-[#F7F7F7] border border-[#282828]/15 text-sm font-medium text-[#282828]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#282828] hover:text-[#D99B00] px-1.5 py-1"
                >
                  {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-5 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] disabled:opacity-60 text-sm font-bold transition"
            >
              {loading ? 'Memverifikasi...' : 'Masuk ke Dashboard POS'}
            </button>
          </form>

          <div className="bg-[#F7F7F7] rounded-[4px] px-4 py-3 text-xs font-medium text-[#555555] flex items-center justify-between gap-2">
            <span>Bukan admin?</span>
            <Link to="/produk" className="text-[#282828] font-bold border-b border-[#FFBB00] hover:text-[#D99B00]">
              Kembali ke Storefront
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
