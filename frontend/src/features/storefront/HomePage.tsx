import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { api } from '@/lib/api';
import type { ApiResponse, Category, PaymentMethod, PublicProduct, StoreInfo } from '@/types';
import { ProductCard } from './components/ProductCard';

interface HomePayload {
  store: StoreInfo;
  categories: Category[];
  featured_products: PublicProduct[];
  payment_methods: PaymentMethod[];
}

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Pilih Aplikasi & Varian',
    desc: 'Tentukan aplikasi seperti CapCut Pro dan pilih durasi atau tipe akun yang dibutuhkan.',
  },
  {
    num: '02',
    title: 'Isi Email & No HP Aktif',
    desc: 'Tanpa login. Masukkan email aktif dan nomor WhatsApp aktif Anda langsung di formulir.',
  },
  {
    num: '03',
    title: 'Dapat Kode & Konfirmasi',
    desc: 'Sistem menerbitkan Kode Order, instruksi QRIS atau transfer, serta format pesan WhatsApp.',
  },
  {
    num: '04',
    title: 'Pantau di Cek Pembelian',
    desc: 'Masukkan Kode Order dan email atau nomor HP Anda untuk memantau status hingga selesai.',
  },
];

export function HomePage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['public-home'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<HomePayload>>('/public/home');
      return res.data.data;
    },
    staleTime: 60_000,
  });

  return (
    <div>
      {/* Asymmetric Split Hero */}
      <section className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 space-y-5"
          >
            <p className="font-mono-num text-xs font-bold tracking-wider uppercase text-[#0F766E]">
              TRUSTAPP · KATALOG APLIKASI PREMIUM
            </p>
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[54px] leading-[1.1] tracking-[-0.025em] text-[#141917]">
              Aplikasi premium resmi, pesan langsung tanpa login.
            </h1>
            <p className="text-base leading-relaxed text-[#4E5A54] max-w-[580px]">
              Pilih CapCut Pro, Alight Motion Pro, Canva Pro, hingga Spotify Premium. Cukup masukkan
              email dan nomor HP aktif untuk mendapatkan kode order dan konfirmasi cepat via WhatsApp.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/produk"
                className="px-6 py-3.5 rounded-[10px] bg-[#0F766E] text-white text-[15px] font-semibold hover:bg-[#115E59] active:translate-y-px transition"
              >
                Lihat Katalog Produk
              </Link>
              <Link
                to="/cek-pembelian"
                className="px-6 py-3.5 rounded-[10px] bg-white border border-[#C6C3B8] text-[#141917] text-[15px] font-semibold hover:border-[#0F766E] hover:text-[#0F766E] transition"
              >
                Cek Pembelian
              </Link>
            </div>
          </motion.div>

          {/* Authentic Live Order Receipt Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <div className="bg-[#111D18] text-[#F6F5F1] rounded-[18px] p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-num text-[11px] font-medium tracking-wide text-[#86EFAC]">
                  CONTOH STRUK ORDER INSTAN
                </span>
                <span className="px-2.5 py-1 rounded-[6px] bg-[#1E332B] text-[#D1FAE5] text-xs font-semibold">
                  Tanpa Login
                </span>
              </div>

              <div className="bg-[#1A2B24] border border-[#2B4439] rounded-[12px] p-4 space-y-1">
                <p className="text-[11px] font-medium text-[#9BA7A1]">KODE ORDER ANDA</p>
                <p className="font-mono-num font-bold text-2xl text-white tracking-tight">
                  TA-20261215-7K9M
                </p>
              </div>

              <dl className="space-y-3 text-[13px]">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#9BA7A1]">Produk</dt>
                  <dd className="font-semibold text-right">CapCut Pro · 1 Bulan Private</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#9BA7A1]">Kontak Terdaftar</dt>
                  <dd className="font-semibold text-right">budi@gmail.com · 0812-3456-7890</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#9BA7A1]">Metode Bayar</dt>
                  <dd className="font-semibold text-right">QRIS TrustApp</dd>
                </div>
                <div className="pt-2 border-t border-[#24382F] flex items-center justify-between gap-4">
                  <dt className="text-[#9BA7A1]">Total Pembayaran</dt>
                  <dd className="font-mono-num font-bold text-base text-[#5EEAD4]">Rp 28.000</dd>
                </div>
              </dl>

              <Link
                to="/produk/capcut-pro"
                className="block w-full text-center py-3 px-4 rounded-[10px] bg-[#15803D] hover:bg-[#166534] text-white text-[13px] font-semibold transition"
              >
                Coba Pesan CapCut Pro Sekarang
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Asymmetric 2-Column Editorial Value Section */}
      <section className="max-w-[1240px] mx-auto px-5 sm:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#DFDDD4] rounded-[16px] p-7 flex flex-col justify-between gap-4">
            <span className="self-start px-2.5 py-1 rounded-[6px] bg-[#E6F4F1] text-[#0F766E] text-xs font-semibold">
              TANPA REGISTRASI
            </span>
            <div className="space-y-2.5">
              <h2 className="font-display font-semibold text-2xl leading-snug text-[#141917]">
                Pesan cepat tanpa bikin akun, status tetap bisa dipantau kapan saja.
              </h2>
              <p className="text-sm leading-relaxed text-[#4E5A54]">
                Setiap klik pesan langsung menghasilkan kode unik yang terikat ke email dan nomor HP
                aktif Anda. Buka halaman Cek Pembelian untuk melihat progres pembayaran dan aktivasi
                secara transparan.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-6 space-y-1.5">
              <h3 className="font-semibold text-base text-[#141917]">
                Format Pesanan WhatsApp Otomatis
              </h3>
              <p className="text-[13px] leading-relaxed text-[#4E5A54]">
                Rincian produk, varian durasi, total Rupiah, email, dan nomor WA langsung tersusun
                rapi menuju admin tanpa perlu mengetik ulang.
              </p>
            </div>
            <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-6 space-y-1.5">
              <h3 className="font-semibold text-base text-[#141917]">
                Pilihan Varian Private & Sharing Jelas
              </h3>
              <p className="text-[13px] leading-relaxed text-[#4E5A54]">
                Setiap aplikasi menampilkan durasi paket (1 bulan, 3 bulan, 1 tahun) beserta status
                ketersediaan stok terbaru secara langsung.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-[1240px] mx-auto px-5 sm:px-8 pb-16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-3xl tracking-[-0.02em] text-[#141917]">
              Produk Unggulan
            </h2>
            <p className="text-sm text-[#4E5A54]">
              Aplikasi kreatif dan hiburan paling sering dipesan di TrustApp.
            </p>
          </div>
          <Link
            to="/produk"
            className="self-start sm:self-auto px-4 py-2.5 rounded-[10px] bg-white border border-[#DFDDD4] text-[13px] font-semibold text-[#141917] hover:border-[#0F766E] hover:text-[#0F766E] transition"
          >
            Lihat Semua Produk
          </Link>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-[248px] rounded-[14px] bg-white border border-[#DFDDD4] p-5 animate-pulse space-y-4">
                <div className="w-11 h-11 rounded-[10px] bg-[#EDEBE4]" />
                <div className="h-4 w-2/3 bg-[#EDEBE4] rounded" />
                <div className="h-3 w-full bg-[#EDEBE4] rounded" />
                <div className="h-9 w-full bg-[#EDEBE4] rounded mt-6" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-sm text-[#B91C1C]">Gagal memuat katalog produk unggulan.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-4 py-2 rounded-[10px] bg-[#0F766E] text-white text-xs font-semibold"
            >
              Muat Ulang
            </button>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(data?.featured_products ?? []).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4-Step Actual Workflow */}
      <section className="bg-[#EDEBE4] border-t border-[#DFDDD4]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-14 space-y-7">
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#141917]">
            Alur Pemesanan di TrustApp
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="bg-white border border-[#DFDDD4] rounded-[12px] p-5 space-y-2"
              >
                <span className="font-mono-num font-bold text-sm text-[#0F766E]">{step.num}</span>
                <h3 className="font-bold text-[15px] text-[#141917]">{step.title}</h3>
                <p className="text-[13px] leading-relaxed text-[#4E5A54]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
