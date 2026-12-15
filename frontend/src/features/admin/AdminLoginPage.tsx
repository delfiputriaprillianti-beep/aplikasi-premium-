import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-[#F6F5F1]">
      {/* Left Deep Forest Slate Brand Anchor */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#111D18] text-[#F6F5F1] p-14 flex-col justify-between">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-[10px] bg-[#0F766E] text-white font-display font-bold text-base flex items-center justify-center">
            TA
          </span>
          <span className="font-display font-bold text-2xl">TrustApp POS</span>
        </div>

        <div className="space-y-4 max-w-md">
          <p className="font-mono-num text-xs font-bold tracking-wider uppercase text-[#5EEAD4]">
            PANEL OPERASIONAL ADMIN
          </p>
          <h1 className="font-display font-bold text-4xl leading-tight tracking-[-0.02em] text-white">
            Kelola katalog aplikasi, catat transaksi POS, dan pantau omzet dalam satu layar.
          </h1>
          <p className="text-sm leading-relaxed text-[#A7B5AE]">
            Halaman ini terisolasi khusus untuk Admin TrustApp. Pelanggan memesan langsung di
            Storefront tanpa login.
          </p>
        </div>

        <p className="font-mono-num text-xs text-[#6E8278]">
          Autentikasi Sanctum Terproteksi · Rate Limit 5x/menit
        </p>
      </aside>

      {/* Right Login Card */}
      <main className="lg:col-span-7 flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-[440px] bg-white border border-[#DFDDD4] rounded-[16px] p-7 sm:p-9 space-y-6">
          <div className="space-y-1.5">
            <div className="flex lg:hidden items-center gap-2.5 pb-2">
              <span className="w-8 h-8 rounded-[8px] bg-[#0F766E] text-white font-display font-bold text-xs flex items-center justify-center">
                TA
              </span>
              <span className="font-display font-bold text-lg text-[#141917]">TrustApp POS</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-[26px] tracking-[-0.02em] text-[#141917]">
              Masuk Dashboard Admin
            </h2>
            <p className="text-sm text-[#4E5A54]">
              Gunakan kredensial admin terdaftar untuk membuka sistem POS.
            </p>
          </div>

          {errorMsg && (
            <div role="alert" className="p-3.5 rounded-[10px] bg-[#FEE2E2] text-[#B91C1C] text-[13px] font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-[13px] font-semibold text-[#141917]">
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@trustapp.id"
                className="w-full h-11 px-3.5 rounded-[10px] bg-white border border-[#C6C3B8] text-sm font-medium text-[#141917]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-[13px] font-semibold text-[#141917]">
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
                  className="w-full h-11 pl-3.5 pr-24 rounded-[10px] bg-white border border-[#C6C3B8] text-sm font-medium text-[#141917]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#0F766E] px-1.5 py-1"
                >
                  {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-5 rounded-[10px] bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 text-white text-sm font-semibold transition"
            >
              {loading ? 'Memverifikasi...' : 'Masuk ke Dashboard POS'}
            </button>
          </form>

          <div className="bg-[#F6F5F1] rounded-[8px] px-4 py-3 text-xs font-medium text-[#4E5A54] flex items-center justify-between gap-2">
            <span>Bukan admin?</span>
            <Link to="/produk" className="text-[#0F766E] font-semibold hover:underline">
              Kembali ke Storefront Pelanggan
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
