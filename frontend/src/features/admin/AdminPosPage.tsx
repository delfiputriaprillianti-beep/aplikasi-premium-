import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, Search, Trash2 } from 'lucide-react';
import { api, extractApiError } from '@/lib/api';
import { formatRupiah } from '@/lib/format';
import type { AdminOrder, AdminProduct, ApiResponse, PaymentMethod } from '@/types';

interface PosCartItem {
  variantId: number;
  productName: string;
  variantName: string;
  price: number;
  quantity: number;
}

export function AdminPosPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedCatId, setSelectedCatId] = useState<number | 'all'>('all');
  const [cart, setCart] = useState<PosCartItem[]>([]);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethodId, setPaymentMethodId] = useState<number | null>(null);
  const [initialStatus, setInitialStatus] = useState<'completed' | 'pending_payment'>('completed');
  const [adminNote, setAdminNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<AdminOrder | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['admin-products-pos'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<AdminProduct[]>>('/admin/products');
      return res.data.data;
    },
  });

  const { data: settingsData } = useQuery({
    queryKey: ['admin-settings-pos'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ payment_methods: PaymentMethod[] }>>('/admin/settings');
      const methods = res.data.data.payment_methods.filter((m) => m.is_active);
      if (methods[0] && !paymentMethodId) {
        setPaymentMethodId(methods[0].id);
      }
      return methods;
    },
  });

  const categories = useMemo(() => {
    const map = new Map<number, string>();
    products.forEach((p) => {
      if (p.category) map.set(p.category.id, p.category.name);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [products]);

  const flatVariants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => p.is_active && (selectedCatId === 'all' || p.category_id === selectedCatId))
      .flatMap((p) =>
        p.variants
          .filter((v) => v.is_active)
          .map((v) => ({
            productName: p.name,
            variantId: v.id,
            variantName: v.name,
            duration: v.duration_label,
            price: v.price,
            available: v.is_available,
          }))
      )
      .filter(
        (item) =>
          !q ||
          item.productName.toLowerCase().includes(q) ||
          item.variantName.toLowerCase().includes(q)
      );
  }, [products, search, selectedCatId]);

  const addToCart = (item: { variantId: number; productName: string; variantName: string; price: number }) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.variantId === item.variantId);
      if (existing) {
        return prev.map((c) =>
          c.variantId === item.variantId ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQty = (variantId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.variantId === variantId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const grandTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const submitPos = useMutation({
    mutationFn: async () => {
      if (cart.length === 0) throw new Error('Tambahkan minimal satu produk ke struk POS.');
      if (!email.trim() || !phone.trim()) throw new Error('Email aktif dan nomor HP pelanggan wajib diisi.');
      const pmId = paymentMethodId ?? settingsData?.[0]?.id;
      if (!pmId) throw new Error('Pilih metode pembayaran terlebih dahulu.');

      const res = await api.post<ApiResponse<AdminOrder>>('/admin/transactions', {
        customer_email: email.trim(),
        customer_phone: phone.trim(),
        payment_method_id: pmId,
        status: initialStatus,
        admin_note: adminNote.trim() || undefined,
        items: cart.map((c) => ({ product_variant_id: c.variantId, quantity: c.quantity })),
      });
      return res.data.data;
    },
    onSuccess: (order) => {
      setCreatedOrder(order);
      setCart([]);
      setEmail('');
      setPhone('');
      setAdminNote('');
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-transactions'] });
    },
    onError: (err) => {
      setErrorMsg(extractApiError(err, err instanceof Error ? err.message : 'Gagal menyimpan transaksi POS.'));
    },
  });

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#141917]">
          Kasir POS Manual
        </h1>
        <p className="text-[13px] text-[#4E5A54]">
          Catat transaksi langsung dari WhatsApp atau walk-in. Kode Order terbit otomatis dan dapat dilacak di Cek Pembelian.
        </p>
      </div>

      {createdOrder && (
        <div className="bg-[#111D18] text-white rounded-[14px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#86EFAC]">TRANSAKSI POS TERSIMPAN</p>
            <p className="font-mono-num font-bold text-xl text-[#5EEAD4]">
              {createdOrder.order_code} · {formatRupiah(createdOrder.grand_total)}
            </p>
            <p className="text-xs text-[#A7B5AE]">
              Terdaftar untuk {createdOrder.customer_email} ({createdOrder.customer_phone})
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyCode(createdOrder.order_code)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#0F766E] text-white text-xs font-semibold"
          >
            {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedCode ? 'Kode Disalin' : 'Salin Kode Order'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: POS Product / Variant Tiles */}
        <div className="xl:col-span-7 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6C7772] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk atau varian cepat (contoh: CapCut 1 Bulan)..."
              className="w-full h-11 pl-10 pr-4 rounded-[10px] bg-white border border-[#C6C3B8] text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCatId('all')}
              className={`px-3 py-2 rounded-[8px] text-xs font-semibold ${
                selectedCatId === 'all' ? 'bg-[#111D18] text-white' : 'bg-white border border-[#DFDDD4] text-[#4E5A54]'
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCatId(cat.id)}
                className={`px-3 py-2 rounded-[8px] text-xs font-semibold ${
                  selectedCatId === cat.id ? 'bg-[#111D18] text-white' : 'bg-white border border-[#DFDDD4] text-[#4E5A54]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-pulse">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-32 bg-white border border-[#DFDDD4] rounded-[12px]" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {flatVariants.map((item) => {
                const inCart = cart.find((c) => c.variantId === item.variantId);
                return (
                  <button
                    key={item.variantId}
                    type="button"
                    onClick={() => addToCart(item)}
                    className={`text-left p-4 rounded-[12px] flex flex-col justify-between gap-3 transition ${
                      inCart
                        ? 'bg-[#E6F4F1] border-2 border-[#0F766E]'
                        : 'bg-white border border-[#DFDDD4] hover:border-[#0F766E]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-[15px] text-[#141917]">{item.productName}</p>
                        <p className="text-[13px] text-[#4E5A54]">
                          {item.variantName} · {item.duration}
                        </p>
                      </div>
                      {inCart && (
                        <span className="px-2 py-0.5 rounded-[6px] bg-[#0F766E] text-white text-xs font-semibold">
                          x{inCart.quantity}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num font-bold text-base text-[#0F766E]">
                        {formatRupiah(item.price)}
                      </span>
                      <span className="text-xs font-semibold text-[#141917]">
                        {inCart ? '+ Tambah lagi' : '+ Tambah'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Sticky POS Receipt Panel */}
        <div className="xl:col-span-5 xl:sticky xl:top-6 bg-white border border-[#DFDDD4] rounded-[16px] overflow-hidden">
          <div className="bg-[#111111] text-white px-6 py-5 border-b-2 border-[#FFBB00] space-y-1">
            <p className="font-mono-num font-bold text-[11px] text-[#FFBB00]">STRUK KASIR POS</p>
            <h2 className="font-display font-bold text-xl">
              Transaksi Baru · {cart.reduce((s, i) => s + i.quantity, 0)} Item
            </h2>
          </div>

          <div className="p-6 space-y-5">
            {errorMsg && (
              <div role="alert" className="p-3 rounded-[10px] bg-[#FEE2E2] text-[#B91C1C] text-xs font-medium">
                {errorMsg}
              </div>
            )}

            {/* Cart Items */}
            <div className="space-y-2.5">
              {cart.length === 0 ? (
                <div className="p-4 rounded-[10px] bg-[#F6F5F1] text-center text-xs text-[#6C7772]">
                  Klik varian produk di sebelah kiri untuk menambahkan ke struk.
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.variantId}
                    className="bg-[#F6F5F1] rounded-[10px] p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-[#141917] truncate">{item.productName}</p>
                      <p className="text-xs text-[#4E5A54] truncate">
                        {item.variantName} · {formatRupiah(item.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(item.variantId, -1)}
                        className="w-7 h-7 rounded bg-white border border-[#DFDDD4] font-mono-num font-bold text-xs"
                      >
                        -
                      </button>
                      <span className="font-mono-num font-bold text-xs min-w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.variantId, 1)}
                        className="w-7 h-7 rounded bg-white border border-[#DFDDD4] font-mono-num font-bold text-xs text-[#0F766E]"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus ${item.productName}`}
                        onClick={() => updateQty(item.variantId, -item.quantity)}
                        className="p-1 text-[#B91C1C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label htmlFor="pos-email" className="block text-xs font-semibold text-[#141917]">
                  Email Aktif Pelanggan *
                </label>
                <input
                  id="pos-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pelanggan@gmail.com"
                  className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-[13px]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pos-phone" className="block text-xs font-semibold text-[#141917]">
                  Nomor HP / WhatsApp *
                </label>
                <input
                  id="pos-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="085711223344"
                  className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-[13px]"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#141917]">Metode Pembayaran</span>
                <div className="flex flex-wrap gap-2">
                  {(settingsData ?? []).map((pm) => {
                    const active = (paymentMethodId ?? settingsData?.[0]?.id) === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethodId(pm.id)}
                        className={`px-3 py-2 rounded-[8px] text-xs font-semibold ${
                          active
                            ? 'bg-[#E6F4F1] text-[#0F766E] border border-[#0F766E]'
                            : 'bg-white text-[#4E5A54] border border-[#DFDDD4]'
                        }`}
                      >
                        {pm.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#141917]">Status Awal Transaksi</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setInitialStatus('completed')}
                    className={`flex-1 py-2 px-3 rounded-[8px] text-xs font-semibold ${
                      initialStatus === 'completed'
                        ? 'bg-[#DCFCE7] text-[#15803D] border border-[#15803D]'
                        : 'bg-white text-[#4E5A54] border border-[#DFDDD4]'
                    }`}
                  >
                    Langsung Selesai
                  </button>
                  <button
                    type="button"
                    onClick={() => setInitialStatus('pending_payment')}
                    className={`flex-1 py-2 px-3 rounded-[8px] text-xs font-semibold ${
                      initialStatus === 'pending_payment'
                        ? 'bg-[#FEF3C7] text-[#B45309] border border-[#B45309]'
                        : 'bg-white text-[#4E5A54] border border-[#DFDDD4]'
                    }`}
                  >
                    Menunggu Bayar
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="pos-note" className="block text-xs font-semibold text-[#141917]">
                  Catatan Admin (Opsional)
                </label>
                <input
                  id="pos-note"
                  type="text"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Mis. Akun dikirim ke WA pelanggan"
                  className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-[13px]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#DFDDD4] flex items-center justify-between">
              <span className="text-sm font-bold text-[#4E5A54]">Total Bayar</span>
              <span className="font-mono-num font-bold text-2xl text-[#141917]">
                {formatRupiah(grandTotal)}
              </span>
            </div>

            <button
              type="button"
              disabled={submitPos.isPending || cart.length === 0}
              onClick={() => submitPos.mutate()}
              className="w-full py-3.5 px-4 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] disabled:opacity-50 text-sm font-bold transition"
            >
              {submitPos.isPending ? 'Menyimpan...' : 'Simpan Transaksi & Terbitkan Kode'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
