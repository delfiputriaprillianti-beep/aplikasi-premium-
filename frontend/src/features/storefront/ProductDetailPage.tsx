import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api, extractApiError } from '@/lib/api';
import { formatRupiah, getAccountTypeLabel } from '@/lib/format';
import type { ApiResponse, GuestOrderConfirmation, PublicProduct } from '@/types';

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
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-10 w-1/2 bg-[#EDEBE4] rounded" />
            <div className="h-24 w-full bg-[#EDEBE4] rounded-[12px]" />
            <div className="h-20 w-full bg-[#EDEBE4] rounded-[12px]" />
          </div>
          <div className="lg:col-span-5 h-[480px] bg-white border border-[#DFDDD4] rounded-[16px]" />
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl">Produk tidak ditemukan</h1>
        <p className="text-sm text-[#4E5A54]">Aplikasi yang Anda cari mungkin sudah tidak aktif.</p>
        <Link
          to="/produk"
          className="inline-block px-5 py-3 rounded-[10px] bg-[#0F766E] text-white text-sm font-semibold"
        >
          Kembali ke Katalog Produk
        </Link>
      </div>
    );
  }

  return (
    <section className="max-w-[1240px] mx-auto px-5 sm:px-8 py-9 space-y-6">
      <nav aria-label="Breadcrumb" className="text-[13px] font-medium text-[#6C7772] flex items-center gap-2">
        <Link to="/" className="hover:text-[#0F766E]">Beranda</Link>
        <span>/</span>
        <Link to="/produk" className="hover:text-[#0F766E]">Produk</Link>
        <span>/</span>
        <span className="text-[#141917]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Product Info & Variant Selection */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-[10px] font-display font-bold text-lg text-white flex items-center justify-center shrink-0"
              style={{ backgroundColor: product.brand_color || '#0F766E' }}
              aria-hidden="true"
            >
              {product.badge_code}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#0F766E]">
                {product.category?.name} · {product.is_available ? 'Tersedia' : 'Stok Habis'}
              </p>
              <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-[#141917]">
                {product.name}
              </h1>
            </div>
          </div>

          <p className="text-[15px] leading-relaxed text-[#4E5A54]">{product.description}</p>

          <div className="space-y-3">
            <h2 className="font-display font-semibold text-xl text-[#141917]">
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
                    className={`w-full text-left px-5 py-4 rounded-[12px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition ${
                      !variant.is_available
                        ? 'bg-[#F6F5F1] border border-[#DFDDD4] opacity-60'
                        : isSelected
                          ? 'bg-[#E6F4F1] border-2 border-[#0F766E]'
                          : 'bg-white border border-[#DFDDD4] hover:border-[#0F766E]'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-[15px] text-[#141917]">{variant.name}</p>
                      <p className="text-[13px] text-[#4E5A54]">
                        {variant.duration_label} · Tipe {getAccountTypeLabel(variant.account_type)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {!variant.is_available ? (
                        <span className="px-2.5 py-1 rounded-[6px] bg-[#FEE2E2] text-[#B91C1C] text-xs font-semibold">
                          Habis
                        </span>
                      ) : isSelected ? (
                        <span className="px-2.5 py-1 rounded-[6px] bg-[#0F766E] text-white text-xs font-semibold">
                          Dipilih
                        </span>
                      ) : null}
                      <span
                        className={`font-mono-num font-bold text-[17px] ${
                          isSelected ? 'text-[#0F766E]' : 'text-[#141917]'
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

          <div className="bg-[#EDEBE4] rounded-[12px] p-5 space-y-2">
            <h3 className="font-bold text-sm text-[#141917]">Catatan Layanan</h3>
            <ul className="text-[13px] leading-relaxed text-[#4E5A54] space-y-1 list-disc pl-4">
              <li>Tidak perlu membuat akun di TrustApp. Pastikan email dan nomor HP/WhatsApp yang diisi aktif.</li>
              <li>Setelah klik Buat Pesanan, Anda langsung menerima Kode Order unik untuk melacak status di halaman Cek Pembelian.</li>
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
            className="bg-white border border-[#DFDDD4] rounded-[16px] p-6 sm:p-7 space-y-5"
            noValidate
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-xl text-[#141917]">2. Data Pemesan</h2>
              <span className="px-2.5 py-1 rounded-[6px] bg-[#E6F4F1] text-[#0F766E] text-xs font-semibold">
                Tanpa Login
              </span>
            </div>

            {selectedVariant && (
              <div className="bg-[#F6F5F1] rounded-[10px] px-3.5 py-3 flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[#141917]">
                  {product.name} · {selectedVariant.name}
                </span>
                <span className="font-mono-num font-bold text-sm text-[#0F766E] shrink-0">
                  {formatRupiah(selectedVariant.price)}
                </span>
              </div>
            )}

            {serverError && (
              <div role="alert" className="p-3.5 rounded-[10px] bg-[#FEE2E2] text-[#B91C1C] text-[13px] font-medium">
                {serverError}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="order-email" className="block text-[13px] font-semibold text-[#141917]">
                Email Aktif *
              </label>
              <input
                id="order-email"
                type="email"
                autoComplete="email"
                placeholder="contoh: budi.santoso@gmail.com"
                {...register('customer_email')}
                className="w-full h-11 px-3.5 rounded-[10px] bg-white border border-[#C6C3B8] text-sm text-[#141917]"
              />
              {errors.customer_email ? (
                <p className="text-xs font-medium text-[#B91C1C]">{errors.customer_email.message}</p>
              ) : (
                <p className="text-xs text-[#6C7772]">Untuk pengiriman info aktivasi & Cek Pembelian.</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="order-phone" className="block text-[13px] font-semibold text-[#141917]">
                Nomor HP / WhatsApp Aktif *
              </label>
              <input
                id="order-phone"
                type="tel"
                autoComplete="tel"
                placeholder="081234567890"
                {...register('customer_phone')}
                className="w-full h-11 px-3.5 rounded-[10px] bg-white border border-[#C6C3B8] text-sm text-[#141917]"
              />
              {errors.customer_phone ? (
                <p className="text-xs font-medium text-[#B91C1C]">{errors.customer_phone.message}</p>
              ) : (
                <p className="text-xs text-[#6C7772]">Otomatis masuk ke format pesan WhatsApp.</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[13px] font-semibold text-[#141917]">Jumlah Pesanan</span>
              <div className="inline-flex items-center gap-3 px-2 py-1 rounded-[8px] bg-[#F6F5F1] border border-[#DFDDD4]">
                <button
                  type="button"
                  aria-label="Kurangi jumlah"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-[6px] hover:bg-white font-mono-num font-bold text-[#4E5A54]"
                >
                  -
                </button>
                <span className="font-mono-num font-bold text-sm min-w-5 text-center">{quantity}</span>
                <button
                  type="button"
                  aria-label="Tambah jumlah"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="w-8 h-8 rounded-[6px] hover:bg-white font-mono-num font-bold text-[#0F766E]"
                >
                  +
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-[13px] font-semibold text-[#141917]">Metode Pembayaran</span>
              <div className="flex flex-wrap gap-2">
                {(product.payment_methods ?? []).map((pm) => {
                  const active = pm.id === selectedPaymentId;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setSelectedPaymentId(pm.id)}
                      className={`px-3.5 py-2.5 rounded-[10px] text-[13px] font-semibold transition ${
                        active
                          ? 'bg-[#E6F4F1] text-[#0F766E] border border-[#0F766E]'
                          : 'bg-white text-[#4E5A54] border border-[#DFDDD4] hover:border-[#0F766E]'
                      }`}
                    >
                      {pm.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="order-note" className="block text-[13px] font-semibold text-[#141917]">
                Catatan Tambahan (Opsional)
              </label>
              <input
                id="order-note"
                type="text"
                placeholder="Mis. Tolong kirim secepatnya"
                {...register('customer_note')}
                className="w-full h-11 px-3.5 rounded-[10px] bg-white border border-[#C6C3B8] text-sm text-[#141917]"
              />
            </div>

            <div className="pt-4 border-t border-[#DFDDD4] flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-[#4E5A54]">Total Pembayaran</span>
              <span className="font-mono-num font-bold text-2xl text-[#141917]">
                {formatRupiah(totalAmount)}
              </span>
            </div>

            <button
              type="submit"
              disabled={createOrder.isPending || !selectedVariant?.is_available}
              className="w-full py-3.5 px-5 rounded-[10px] bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 text-white text-[15px] font-semibold active:translate-y-px transition"
            >
              {createOrder.isPending ? 'Memproses Pesanan...' : 'Buat Pesanan & Dapatkan Kode'}
            </button>

            <p className="text-xs text-[#6C7772] leading-relaxed">
              Setelah klik, Anda langsung menerima Kode Order & tombol konfirmasi WhatsApp.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
