import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight } from 'lucide-react';
import { api, extractApiError } from '@/lib/api';
import { formatRupiah, getAccountTypeLabel } from '@/lib/format';
import type { ApiResponse, GuestOrderConfirmation, PublicProduct } from '@/types';
import { ProductIcon } from './components/ProductIcon';

const orderSchema = z.object({
  customer_email: z.string().trim().email('Masukkan format email aktif yang valid.'),
  customer_phone: z
    .string()
    .trim()
    .min(9, 'Nomor HP/WhatsApp minimal 9 digit.')
    .max(20, 'Nomor HP/WhatsApp terlalu panjang.')
    .regex(/^(08|628|\+628)[0-9\-\s]{7,16}$/, 'Gunakan nomor HP Indonesia yang valid (contoh: 081234567890).'),
  customer_note: z.string().max(300, 'Catatan maksimal 300 karakter.').optional(),
});

type OrderFormValues = z.infer<typeof orderSchema>;

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [selectedPaymentId, setSelectedPaymentId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [serverError, setServerError] = useState<string | null>(null);

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['public-product', slug],
    queryFn: async () => {
      const res = await api.get<ApiResponse<PublicProduct>>(`/public/products/${slug}`);
      return res.data.data;
    },
    enabled: Boolean(slug),
  });

  useEffect(() => {
    if (!product) return;
    const firstAvailable = product.variants?.find((v) => v.is_available) ?? product.variants?.[0];
    if (firstAvailable && !selectedVariantId) {
      setSelectedVariantId(firstAvailable.id);
    }
    if (product.payment_methods?.[0] && !selectedPaymentId) {
      setSelectedPaymentId(product.payment_methods[0].id);
    }
  }, [product, selectedVariantId, selectedPaymentId]);

  const selectedVariant = useMemo(
    () => product?.variants?.find((v) => v.id === selectedVariantId) ?? null,
    [product, selectedVariantId]
  );

  const totalAmount = (selectedVariant?.price ?? 0) * quantity;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
  });

  const createOrder = useMutation({
    mutationFn: async (values: OrderFormValues) => {
      if (!selectedVariant || !selectedPaymentId) {
        throw new Error('Pilih varian produk dan metode pembayaran terlebih dahulu.');
      }
      const res = await api.post<ApiResponse<GuestOrderConfirmation>>('/public/orders', {
        customer_email: values.customer_email,
        customer_phone: values.customer_phone,
        payment_method_id: selectedPaymentId,
        customer_note: values.customer_note || undefined,
        items: [{ product_variant_id: selectedVariant.id, quantity }],
      });
      return res.data.data;
    },
    onSuccess: (confirmation) => {
      sessionStorage.setItem(`trustapp_order_${confirmation.order_code}`, JSON.stringify(confirmation));
      navigate(`/pesanan/${confirmation.order_code}`, { state: { confirmation } });
    },
    onError: (err) => {
      setServerError(extractApiError(err, 'Gagal membuat pesanan. Periksa kembali data Anda.'));
    },
  });

  if (isLoading) {
    return (
      <div className="bg-[#F7F7F7] min-h-[75dvh]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-10 w-1/2 bg-[#E5E5E5] rounded" />
            <div className="h-24 w-full bg-[#E5E5E5] rounded" />
            <div className="h-20 w-full bg-[#E5E5E5] rounded" />
          </div>
          <div className="lg:col-span-5 h-[480px] bg-white rounded-[5px]" />
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl">Produk tidak ditemukan</h1>
        <Link
          to="/produk"
          className="inline-block px-5 py-3 rounded-[4px] bg-[#FFBB00] text-[#111111] text-sm font-bold"
        >
          Kembali ke Katalog Produk
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F7F7] min-h-[80dvh]">
      {/* Dark Charcoal Product Header */}
      <section className="xtra-hero-bg text-white py-10 border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-white/60 flex items-center gap-2">
            <Link to="/" className="hover:text-[#FFBB00]">Beranda</Link>
            <span>/</span>
            <Link to="/produk" className="hover:text-[#FFBB00]">Produk</Link>
            <span>/</span>
            <span className="text-[#FFBB00]">{product.name}</span>
          </nav>

          <div className="flex items-center gap-4">
            <ProductIcon
              name={product.name}
              imageUrl={product.image_url}
              badgeCode={product.badge_code}
              brandColor={product.brand_color}
              sizeClass="w-14 h-14"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FFBB00]">
                {product.category?.name} · {product.is_available ? 'Tersedia' : 'Stok Habis'}
              </p>
              <h1 className="font-display font-semibold text-3xl sm:text-4xl text-white">
                {product.name}
              </h1>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Description & Variant Selection */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-[#282828]/10 rounded-[5px] p-6 shadow-[0_5px_20px_rgba(40,40,40,0.04)]">
              <h2 className="font-display font-semibold text-lg text-[#282828] mb-2">
                Deskripsi Layanan
              </h2>
              <p className="text-sm leading-[1.75] text-[#555555]">{product.description}</p>
            </div>

            <div className="space-y-3">
              <h2 className="font-display font-semibold text-xl text-[#282828]">
                1. Pilih Paket & Varian Durasi
              </h2>
              <div className="space-y-3" role="radiogroup" aria-label="Pilihan varian produk">
                {(product.variants ?? []).map((variant) => {
                  const isSelected = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={!variant.is_available}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`w-full text-left px-5 py-4 rounded-[5px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition ${
                        !variant.is_available
                          ? 'bg-[#EEEEEE] border border-[#282828]/10 opacity-60'
                          : isSelected
                            ? 'bg-[#282828] text-white border-2 border-[#FFBB00] shadow-[0_10px_25px_rgba(0,0,0,0.16)]'
                            : 'bg-white text-[#282828] border border-[#282828]/10 hover:border-[#FFBB00]'
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-[15px]">{variant.name}</p>
                        <p className={`text-xs mt-0.5 ${isSelected ? 'text-white/70' : 'text-[#666666]'}`}>
                          {variant.duration_label} · Tipe {getAccountTypeLabel(variant.account_type)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {!variant.is_available ? (
                          <span className="px-2.5 py-0.5 rounded-[3px] bg-[#DC2626] text-white text-xs font-bold">
                            Habis
                          </span>
                        ) : isSelected ? (
                          <span className="px-2.5 py-0.5 rounded-[3px] bg-[#FFBB00] text-[#111111] text-xs font-bold">
                            Dipilih
                          </span>
                        ) : null}
                        <span
                          className={`font-mono-num font-bold text-lg ${
                            isSelected ? 'text-[#FFBB00]' : 'text-[#111111]'
                          }`}
                        >
                          {formatRupiah(variant.price)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#282828] text-white rounded-[5px] p-5 space-y-2 border-l-4 border-[#FFBB00]">
              <h3 className="font-semibold text-sm text-[#FFBB00]">Catatan Layanan</h3>
              <ul className="text-[13px] leading-relaxed text-white/80 space-y-1 list-disc pl-4">
                <li>Tidak perlu login atau registrasi akun di TrustApp. Pastikan email dan nomor HP/WA Anda aktif.</li>
                <li>Setelah klik pesan, Anda langsung memperoleh Kode Order untuk dipantau di halaman Cek Pembelian.</li>
              </ul>
            </div>
          </div>

          {/* Right: Sticky Guest Order Form */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <form
              onSubmit={handleSubmit((vals) => {
                setServerError(null);
                createOrder.mutate(vals);
              })}
              className="bg-white border border-[#282828]/10 rounded-[5px] overflow-hidden shadow-[0_12px_32px_rgba(40,40,40,0.08)]"
              noValidate
            >
              <div className="bg-[#282828] text-white px-6 py-4 flex items-center justify-between gap-2 border-b-2 border-[#FFBB00]">
                <h2 className="font-display font-semibold text-lg">2. Data Pemesan</h2>
                <span className="px-2.5 py-0.5 rounded-[3px] bg-[#FFBB00] text-[#111111] text-[11px] font-bold uppercase">
                  Tanpa Login
                </span>
              </div>

              <div className="p-6 space-y-5">
                {selectedVariant && (
                  <div className="bg-[#F7F7F7] border border-[#282828]/10 rounded-[4px] px-4 py-3 flex items-center justify-between gap-3">
                    <span className="text-[13px] font-semibold text-[#282828]">
                      {product.name} · {selectedVariant.name}
                    </span>
                    <span className="font-mono-num font-bold text-sm text-[#111111] shrink-0">
                      {formatRupiah(selectedVariant.price)}
                    </span>
                  </div>
                )}

                {serverError && (
                  <div role="alert" className="p-3.5 rounded-[4px] bg-[#FEE2E2] text-[#B91C1C] text-[13px] font-medium">
                    {serverError}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="order-email" className="block text-[13px] font-semibold text-[#282828]">
                    Email Aktif *
                  </label>
                  <input
                    id="order-email"
                    type="email"
                    autoComplete="email"
                    placeholder="contoh: budi.santoso@gmail.com"
                    {...register('customer_email')}
                    className="w-full h-11 px-3.5 rounded-[4px] bg-[#F7F7F7] border border-[#282828]/15 text-sm text-[#282828]"
                  />
                  {errors.customer_email ? (
                    <p className="text-xs font-medium text-[#B91C1C]">{errors.customer_email.message}</p>
                  ) : (
                    <p className="text-xs text-[#777777]">Untuk pengiriman info aktivasi & Cek Pembelian.</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="order-phone" className="block text-[13px] font-semibold text-[#282828]">
                    Nomor HP / WhatsApp Aktif *
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="081234567890"
                    {...register('customer_phone')}
                    className="w-full h-11 px-3.5 rounded-[4px] bg-[#F7F7F7] border border-[#282828]/15 text-sm text-[#282828]"
                  />
                  {errors.customer_phone ? (
                    <p className="text-xs font-medium text-[#B91C1C]">{errors.customer_phone.message}</p>
                  ) : (
                    <p className="text-xs text-[#777777]">Otomatis masuk ke format pesan WhatsApp.</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-[13px] font-semibold text-[#282828]">Jumlah Pesanan</span>
                  <div className="inline-flex items-center gap-3 px-2 py-1 rounded-[4px] bg-[#F7F7F7] border border-[#282828]/15">
                    <button
                      type="button"
                      aria-label="Kurangi jumlah"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-8 h-8 rounded-[3px] hover:bg-white font-mono-num font-bold text-[#282828]"
                    >
                      -
                    </button>
                    <span className="font-mono-num font-bold text-sm min-w-5 text-center">{quantity}</span>
                    <button
                      type="button"
                      aria-label="Tambah jumlah"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      className="w-8 h-8 rounded-[3px] hover:bg-[#FFBB00] font-mono-num font-bold text-[#111111]"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-[13px] font-semibold text-[#282828]">Metode Pembayaran</span>
                  <div className="flex flex-wrap gap-2">
                    {(product.payment_methods ?? []).map((pm) => {
                      const active = pm.id === selectedPaymentId;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setSelectedPaymentId(pm.id)}
                          className={`px-3.5 py-2.5 rounded-[4px] text-[13px] font-semibold transition ${
                            active
                              ? 'bg-[#FFBB00] text-[#111111]'
                              : 'bg-[#F7F7F7] text-[#444444] border border-[#282828]/10 hover:border-[#282828]'
                          }`}
                        >
                          {pm.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="order-note" className="block text-[13px] font-semibold text-[#282828]">
                    Catatan Tambahan (Opsional)
                  </label>
                  <input
                    id="order-note"
                    type="text"
                    placeholder="Mis. Tolong kirim secepatnya"
                    {...register('customer_note')}
                    className="w-full h-11 px-3.5 rounded-[4px] bg-[#F7F7F7] border border-[#282828]/15 text-sm text-[#282828]"
                  />
                </div>

                <div className="pt-4 border-t border-[#282828]/10 flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-[#666666]">Total Pembayaran</span>
                  <span className="font-mono-num font-bold text-2xl text-[#111111]">
                    {formatRupiah(totalAmount)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={createOrder.isPending || !selectedVariant?.is_available}
                  className="group w-full py-2.5 pl-5 pr-2.5 rounded-[4px] bg-[#FFBB00] hover:bg-[#E5A800] disabled:opacity-50 text-[#111111] text-[15px] font-bold flex items-center justify-between transition"
                >
                  <span>{createOrder.isPending ? 'Memproses Pesanan...' : 'Buat Pesanan & Dapatkan Kode'}</span>
                  <span className="w-9 h-9 rounded-[3px] bg-[#282828] text-[#FFBB00] flex items-center justify-center">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
