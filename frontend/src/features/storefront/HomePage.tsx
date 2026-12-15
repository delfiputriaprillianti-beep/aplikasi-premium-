import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  MessageSquareText,
  ReceiptText,
  SearchCheck,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { api } from '@/lib/api';
import { formatRupiah } from '@/lib/format';
import type { ApiResponse, Category, PaymentMethod, PublicProduct, StoreInfo } from '@/types';
import { ProductCard } from './components/ProductCard';
import { ProductIcon } from './components/ProductIcon';

interface HomePayload {
  store: StoreInfo;
  categories: Category[];
  featured_products: PublicProduct[];
  payment_methods: PaymentMethod[];
}

const VALUE_HIGHLIGHTS = [
  {
    icon: Zap,
    title: 'Tanpa Login & Daftar',
    desc: 'Langsung pilih aplikasi premium favorit Anda tanpa repot membuat akun atau mengingat kata sandi.',
  },
  {
    icon: ReceiptText,
    title: 'Kode Order Instan',
    desc: 'Setiap pesanan langsung dicatat ke POS TrustApp dan menerbitkan Kode Order unik otomatis.',
  },
  {
    icon: MessageSquareText,
    title: 'Format WhatsApp Rapi',
    desc: 'Rincian produk, varian durasi, email aktif, dan nomor HP otomatis tersusun siap kirim ke admin.',
  },
  {
    icon: SearchCheck,
    title: 'Cek Pembelian Kapan Saja',
    desc: 'Pantau status verifikasi pembayaran hingga pesanan selesai cukup pakai Kode Order & email atau HP.',
  },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Pilih Aplikasi & Varian',
    desc: 'Tentukan aplikasi seperti CapCut Pro, Canva Pro, atau Alight Motion Pro beserta paket durasinya.',
  },
  {
    num: '02',
    title: 'Isi Email & No HP Aktif',
    desc: 'Tidak perlu login. Masukkan email aktif dan nomor WhatsApp aktif Anda langsung di formulir pesan.',
  },
  {
    num: '03',
    title: 'Dapat Kode & Konfirmasi',
    desc: 'Setelah klik pesan, muncul Kode Order, QRIS atau transfer bank, serta tombol WhatsApp otomatis.',
  },
  {
    num: '04',
    title: 'Pantau di Cek Pembelian',
    desc: 'Gunakan Kode Order bersama email atau nomor HP di halaman Cek Pembelian hingga akun aktif.',
  },
];

const HOME_FAQS = [
  {
    q: 'Kenapa di TrustApp tidak perlu login untuk memesan?',
    a: 'Agar proses pemesanan lebih ringkas. Cukup masukkan email aktif dan nomor HP/WhatsApp aktif saat memilih varian, lalu pesanan langsung tercatat dengan Kode Order unik.',
  },
  {
    q: 'Bagaimana cara mengecek status pembelian saya setelah memesan?',
    a: 'Buka menu Cek Pembelian, lalu masukkan Kode Order yang muncul setelah Anda memesan beserta email atau nomor HP yang sama.',
  },
  {
    q: 'Apa perbedaan varian Private, Sharing, dan Invite Email?',
    a: 'Private memberikan akun khusus pribadi, Sharing lebih ekonomis dengan batas perangkat tertentu, dan Invite Email mengaktifkan fitur Pro langsung ke email Anda (seperti Canva Pro).',
  },
  {
    q: 'Metode pembayaran apa saja yang didukung?',
    a: 'Anda dapat membayar menggunakan QRIS TrustApp atau Transfer Bank, lalu mengirim konfirmasi cepat lewat tombol WhatsApp dengan format otomatis.',
  },
];

export function HomePage() {
  const [openFaq, setOpenFaq] = useState<number>(0);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['public-home'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<HomePayload>>('/public/home');
      return res.data.data;
    },
    staleTime: 60_000,
  });

  const featured = data?.featured_products ?? [];

  return (
    <div className="overflow-x-clip">
      {/* 1. XTRA-INSPIRED CHARCOAL HERO WITH LAYERED SHOWCASE & WHITE DIAGONAL WAVE */}
      <section className="relative xtra-hero-bg text-white pt-14 pb-36 lg:pt-20 lg:pb-44 overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-xl sm:text-2xl font-normal text-white/90">
                Pesan makin cepat & transparan
              </p>

              <h1 className="font-display font-medium text-4xl sm:text-5xl lg:text-[52px] leading-[1.18] tracking-tight text-white">
                Aplikasi premium resmi, transaksi aman &{' '}
                <span className="text-[#FFBB00] font-semibold">bergaransi penuh!</span>
              </h1>

              <p className="text-[15px] leading-relaxed text-white/75 max-w-lg">
                Tersedia CapCut Pro, Alight Motion Pro, Canva Pro, Spotify Premium, dan lainnya.
                Cukup masukkan email aktif & nomor HP aktif saat klik pesan.
              </p>

              {/* XTRA Split-Icon CTA + Circular Action */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/produk"
                  className="group inline-flex items-center bg-[#FFBB00] hover:bg-[#E5A800] text-[#111111] rounded-[4px] pl-6 pr-2 py-2 font-semibold text-[15px] shadow-[0_12px_28px_rgba(0,0,0,0.3)] transition"
                >
                  <span className="pr-5">Lihat Katalog Aplikasi</span>
                  <span className="w-10 h-10 rounded-[3px] bg-[#282828] group-hover:bg-[#111111] text-[#FFBB00] flex items-center justify-center transition">
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </span>
                </Link>

                <Link
                  to="/cek-pembelian"
                  className="inline-flex items-center gap-3 text-sm font-medium text-white/90 hover:text-[#FFBB00] transition"
                >
                  <span className="w-11 h-11 rounded-full bg-[#FFBB00] text-[#111111] flex items-center justify-center shrink-0">
                    <SearchCheck className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="text-left leading-snug">
                    Sudah memesan?
                    <br />
                    <strong className="text-white">Buka Cek Pembelian</strong>
                  </span>
                </Link>
              </div>
            </motion.div>

            {/* Right Column: XTRA-style Layered Overlapping Product Showcase Collage (NO Fake Order Code!) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              <div className="grid grid-cols-2 gap-4 sm:gap-5 relative">
                {(featured.length > 0 ? featured.slice(0, 4) : []).map((item, idx) => (
                  <Link
                    key={item.id}
                    to={`/produk/${item.slug}`}
                    className={`group rounded-[5px] p-5 transition-all duration-300 hover:-translate-y-2 shadow-[0_18px_40px_rgba(0,0,0,0.42)] ${
                      idx === 0
                        ? 'bg-white text-[#282828] lg:translate-y-2'
                        : idx === 1
                          ? 'bg-[#1A1A1A] text-white border border-white/15 lg:-translate-y-3'
                          : idx === 2
                            ? 'bg-[#222222] text-white border border-white/15 lg:translate-y-4'
                            : 'bg-[#FFBB00] text-[#111111] lg:-translate-y-1'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <ProductIcon
                        name={item.name}
                        imageUrl={item.image_url}
                        badgeCode={item.badge_code}
                        brandColor={idx === 3 ? '#111111' : item.brand_color}
                        sizeClass="w-10 h-10"
                      />
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-[3px] ${
                          idx === 3
                            ? 'bg-[#111111] text-[#FFBB00]'
                            : idx === 0
                              ? 'bg-[#FFBB00] text-[#111111]'
                              : 'bg-white/10 text-[#FFBB00]'
                        }`}
                      >
                        {item.variants_count} Paket
                      </span>
                    </div>
                    <p className="font-semibold text-base leading-snug">{item.name}</p>
                    <p
                      className={`text-xs mt-1 ${
                        idx === 3
                          ? 'text-[#111111]/75'
                          : idx === 0
                            ? 'text-[#666666]'
                            : 'text-white/60'
                      }`}
                    >
                      {item.category?.name}
                    </p>
                    <div className="mt-4 pt-3 border-t border-current/10 flex items-center justify-between">
                      <span
                        className={`font-mono-num font-bold text-sm ${
                          idx === 3
                            ? 'text-[#111111]'
                            : idx === 0
                              ? 'text-[#111111]'
                              : 'text-[#FFBB00]'
                        }`}
                      >
                        {formatRupiah(item.starting_price)}
                      </span>
                      <ArrowRight className="w-4 h-4 opacity-75 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Signature XTRA Diagonal White Wave Cutout */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none leading-none">
          <svg
            viewBox="0 0 1440 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-[90px] sm:h-[130px] lg:h-[155px]"
            preserveAspectRatio="none"
          >
            <path
              d="M0 160L0 115C160 45 270 30 490 65C780 112 1080 128 1440 20L1440 160H0Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* 2. LIGHT 4-COLUMN VALUE STRIP (XTRA WHITE SECTION) */}
      <section className="bg-white pt-6 pb-20">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#282828]/10 pb-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-[#FFBB00]">
                Kenapa Memilih TrustApp
              </p>
              <h2 className="font-display font-semibold text-3xl sm:text-4xl tracking-[-0.02em] text-[#282828] mt-1">
                Katalog Aplikasi Premium Siap Pakai.
              </h2>
            </div>
            <p className="text-sm text-[#666666] max-w-md leading-relaxed">
              Dirancang untuk pembeli yang ingin serba cepat tanpa hambatan login, dengan pencatatan
              POS rapi dan status pembelian transparan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {VALUE_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-3.5">
                  <div className="w-14 h-14 rounded-[5px] bg-[#FFF7DB] text-[#D99B00] flex items-center justify-center">
                    <Icon className="w-7 h-7" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <h3 className="font-display font-semibold text-lg tracking-[-0.02em] text-[#282828]">
                    {item.title}
                  </h3>
                  <p className="text-[13px] leading-[1.7] text-[#777777]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. DARK CHARCOAL SHOWCASE BAND (#282828) - PRODUK UNGGULAN */}
      <section className="bg-[#282828] text-white pt-20 pb-32 relative">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-display font-medium text-3xl sm:text-[42px] leading-tight text-white">
              Aplikasi Premium{' '}
              <span className="text-[#FFBB00] font-semibold">Pilihan Terpopuler</span>
            </h2>
            <p className="text-sm sm:text-[15px] text-white/70 leading-relaxed">
              Pilih aplikasi favorit Anda, tentukan durasi 1 bulan hingga 1 tahun, dan langsung
              buat pesanan hanya dengan email & nomor HP aktif.
            </p>
          </div>

          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-[250px] rounded-[5px] bg-[#1D1D1D] border border-white/10 animate-pulse" />
              ))}
            </div>
          )}

          {isError && (
            <div className="bg-[#1D1D1D] border border-white/10 rounded-[5px] p-6 text-center space-y-3">
              <p className="text-sm text-[#FCA5A5]">Gagal memuat katalog produk unggulan.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="px-4 py-2 rounded-[4px] bg-[#FFBB00] text-[#111111] text-xs font-bold"
              >
                Muat Ulang
              </button>
            </div>
          )}

          {!isLoading && !isError && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} variant="dark" />
              ))}
            </div>
          )}

          {/* Centered XTRA Split-Icon CTA */}
          <div className="flex justify-center pt-4">
            <Link
              to="/produk"
              className="group inline-flex items-center bg-[#FFBB00] hover:bg-white text-[#111111] rounded-[4px] pl-7 pr-2.5 py-2.5 font-semibold text-base transition"
            >
              <span className="pr-6">Lihat Semua Katalog Produk</span>
              <span className="w-10 h-10 rounded-[3px] bg-[#282828] group-hover:bg-[#111111] text-[#FFBB00] flex items-center justify-center transition">
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. DEEP OBSIDIAN CAPABILITIES BAND (#111111) + OVERLAPPING GOLDEN BANNER */}
      <section className="bg-[#111111] text-white pb-20 pt-4 relative">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          {/* Overlapping Amber Gold Banner (-mt-20) */}
          <div className="-mt-20 mb-16 rounded-[5px] bg-[#FFBB00] text-[#111111] p-7 sm:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.4)] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider bg-[#111111] text-[#FFBB00] px-3 py-1 rounded-[3px]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Tanpa Login · Tetap Terlacak</span>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl leading-snug">
                Sudah punya Kode Order? Pantau progres pembelian Anda sekarang.
              </h2>
              <p className="text-sm text-[#111111]/80">
                Masukkan Kode Order bersama email atau nomor HP aktif di halaman Cek Pembelian.
              </p>
            </div>
            <Link
              to="/cek-pembelian"
              className="shrink-0 px-6 py-3.5 rounded-[4px] bg-[#111111] hover:bg-[#282828] text-[#FFBB00] font-semibold text-sm inline-flex items-center gap-2.5 transition"
            >
              <span>Buka Cek Pembelian</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* 4-Step Real Flow with XTRA #FFBB00 Pill Dividers */}
          <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
            <h2 className="font-display font-medium text-3xl sm:text-4xl text-white">
              Alur Pemesanan <span className="text-[#FFBB00] font-semibold">4 Langkah</span>
            </h2>
            <p className="text-sm text-white/60">
              Cepat, tercatat otomatis di sistem POS, dan langsung siap dikonfirmasi ke WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {WORKFLOW_STEPS.map((step) => (
              <div key={step.num} className="text-center flex flex-col items-center space-y-3.5">
                <span className="font-mono-num font-bold text-3xl text-[#FFBB00]">{step.num}</span>
                <span className="w-10 h-1 rounded-full bg-[#FFBB00]" aria-hidden="true" />
                <h3 className="font-display font-semibold text-lg text-white">{step.title}</h3>
                <p className="text-[13px] leading-relaxed text-white/65">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. LIGHT ASYMMETRIC FAQ SECTION (XTRA 30/70 SPLIT + YELLOW ACTIVE ACCORDION) */}
      <section className="bg-white py-20">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-4">
              <h2 className="font-display font-medium text-3xl sm:text-[40px] leading-[1.15] text-[#282828]">
                <span className="text-[#FFBB00] font-semibold">P</span>ertanyaan{' '}
                <span className="text-[#FFBB00] font-semibold">U</span>mum
              </h2>
              <p className="text-base text-[#555555] leading-relaxed">
                Jawaban singkat seputar pemesanan tanpa login, kode order, dan pilihan paket di TrustApp.
              </p>
              <Link
                to="/kontak"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#282828] border-b-2 border-[#FFBB00] pb-1 hover:text-[#D99B00] transition"
              >
                <span>Masih ada pertanyaan? Hubungi Kami</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-8 space-y-2.5">
              {HOME_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-[5px] border border-[#282828]/10 shadow-[0_5px_20px_rgba(40,40,40,0.05)] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className={`w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors ${
                        isOpen
                          ? 'bg-[#FFBB00] text-[#111111] font-semibold'
                          : 'bg-white text-[#282828] font-medium hover:bg-[#FFBB00]/25'
                      }`}
                    >
                      <span className="text-[15px] sm:text-base">{item.q}</span>
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="bg-white px-5 py-4 text-sm leading-relaxed text-[#555555] border-t border-[#282828]/10">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
