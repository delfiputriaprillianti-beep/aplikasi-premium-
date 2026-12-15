import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, X } from 'lucide-react';
import { api, extractApiError } from '@/lib/api';
import { formatRupiah, getAccountTypeLabel } from '@/lib/format';
import type { AdminProduct, AdminVariant, ApiResponse, Category } from '@/types';
import { ProductIcon } from '@/features/storefront/components/ProductIcon';

export function AdminCatalogPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'products' | 'categories'>('products');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modal states
  const [showCatModal, setShowCatModal] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const [showProdModal, setShowProdModal] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodCatId, setProdCatId] = useState<string>('');
  const [prodShort, setProdShort] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodCode, setProdCode] = useState('');
  const [prodColor, setProdColor] = useState('#0F766E');
  const [prodFeatured, setProdFeatured] = useState(true);

  const [variantProduct, setVariantProduct] = useState<AdminProduct | null>(null);
  const [varName, setVarName] = useState('');
  const [varDuration, setVarDuration] = useState('30 Hari');
  const [varType, setVarType] = useState<'private' | 'sharing' | 'invite' | 'voucher'>('private');
  const [varPrice, setVarPrice] = useState('25000');
  const [varCost, setVarCost] = useState('12000');

  const notify = (msg: string) => {
    setErrorMsg(null);
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3000);
  };

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Category[]>>('/admin/categories');
      return res.data.data;
    },
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<AdminProduct[]>>('/admin/products');
      return res.data.data;
    },
  });

  const refreshAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    void queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    void queryClient.invalidateQueries({ queryKey: ['public-products'] });
    void queryClient.invalidateQueries({ queryKey: ['public-home'] });
  };

  const createCategory = useMutation({
    mutationFn: async () => {
      await api.post('/admin/categories', { name: catName, description: catDesc || undefined });
    },
    onSuccess: () => {
      setShowCatModal(false);
      setCatName('');
      setCatDesc('');
      refreshAll();
      notify('Kategori baru berhasil ditambahkan.');
    },
    onError: (err) => setErrorMsg(extractApiError(err)),
  });

  const deleteCategory = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/categories/${id}`);
    },
    onSuccess: () => {
      refreshAll();
      notify('Kategori berhasil dihapus.');
    },
    onError: (err) => setErrorMsg(extractApiError(err)),
  });

  const createProduct = useMutation({
    mutationFn: async () => {
      await api.post('/admin/products', {
        category_id: Number(prodCatId || categories[0]?.id),
        name: prodName,
        short_description: prodShort,
        description: prodDesc || prodShort,
        badge_code: prodCode || undefined,
        brand_color: prodColor,
        is_featured: prodFeatured,
      });
    },
    onSuccess: () => {
      setShowProdModal(false);
      setProdName('');
      setProdShort('');
      setProdDesc('');
      setProdCode('');
      refreshAll();
      notify('Produk baru berhasil ditambahkan.');
    },
    onError: (err) => setErrorMsg(extractApiError(err)),
  });

  const deleteProduct = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/products/${id}`);
    },
    onSuccess: () => {
      refreshAll();
      notify('Produk berhasil dihapus.');
    },
    onError: (err) => setErrorMsg(extractApiError(err)),
  });

  const createVariant = useMutation({
    mutationFn: async () => {
      if (!variantProduct) return;
      await api.post(`/admin/products/${variantProduct.id}/variants`, {
        name: varName,
        duration_label: varDuration,
        account_type: varType,
        price: Number(varPrice),
        cost_price: Number(varCost || 0),
        is_available: true,
      });
    },
    onSuccess: () => {
      setVariantProduct(null);
      setVarName('');
      refreshAll();
      notify('Varian produk berhasil ditambahkan.');
    },
    onError: (err) => setErrorMsg(extractApiError(err)),
  });

  const toggleVariantStock = useMutation({
    mutationFn: async (variant: AdminVariant) => {
      await api.put(`/admin/variants/${variant.id}`, {
        is_available: !variant.is_available,
      });
    },
    onSuccess: () => {
      refreshAll();
      notify('Status ketersediaan varian diperbarui.');
    },
    onError: (err) => setErrorMsg(extractApiError(err)),
  });

  const deleteVariant = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/variants/${id}`);
    },
    onSuccess: () => {
      refreshAll();
      notify('Varian berhasil dihapus.');
    },
    onError: (err) => setErrorMsg(extractApiError(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.02em] text-[#141917]">
            Kelola Produk, Kategori & Varian
          </h1>
          <p className="text-[13px] text-[#4E5A54]">
            Atur katalog aplikasi premium, harga jual, harga modal, durasi paket, dan status ketersediaan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setShowCatModal(true)}
            className="px-4 py-2.5 rounded-[10px] bg-white border border-[#DFDDD4] hover:border-[#0F766E] text-[#141917] text-[13px] font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kategori</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!prodCatId && categories[0]) setProdCatId(String(categories[0].id));
              setShowProdModal(true);
            }}
            className="px-4 py-2.5 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] text-[13px] font-bold inline-flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div role="status" className="p-3.5 rounded-[10px] bg-[#DCFCE7] text-[#15803D] text-sm font-medium">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="p-3.5 rounded-[10px] bg-[#FEE2E2] text-[#B91C1C] text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 rounded-[10px] text-[13px] font-semibold ${
            activeTab === 'products'
              ? 'bg-[#111D18] text-white'
              : 'bg-white border border-[#DFDDD4] text-[#4E5A54]'
          }`}
        >
          Produk & Varian ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2.5 rounded-[10px] text-[13px] font-semibold ${
            activeTab === 'categories'
              ? 'bg-[#111D18] text-white'
              : 'bg-white border border-[#DFDDD4] text-[#4E5A54]'
          }`}
        >
          Kategori Produk ({categories.length})
        </button>
      </div>

      {activeTab === 'products' ? (
        isLoading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-white border border-[#DFDDD4] rounded-[14px]" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {products.map((product) => (
              <div key={product.id} className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <ProductIcon
                      name={product.name}
                      imageUrl={product.image_url}
                      badgeCode={product.badge_code}
                      brandColor={product.brand_color}
                      sizeClass="w-9 h-9"
                    />
                    <h2 className="font-display font-bold text-xl text-[#141917]">{product.name}</h2>
                    {product.category && (
                      <span className="px-2.5 py-1 rounded-[6px] bg-[#EDEBE4] text-[#4E5A54] text-xs font-semibold">
                        {product.category.name}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-[6px] bg-[#E6F4F1] text-[#0F766E] text-xs font-semibold">
                      {product.is_featured ? 'Unggulan · Aktif' : 'Aktif'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setVariantProduct(product)}
                      className="px-3 py-2 rounded-[8px] bg-[#F6F5F1] border border-[#DFDDD4] text-[#0F766E] text-xs font-semibold hover:border-[#0F766E]"
                    >
                      + Tambah Varian
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Hapus produk ${product.name}?`)) {
                          deleteProduct.mutate(product.id);
                        }
                      }}
                      className="p-2 rounded-[8px] border border-[#DFDDD4] text-[#B91C1C] hover:bg-[#FEE2E2]"
                      aria-label={`Hapus produk ${product.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[740px]">
                    <thead>
                      <tr className="bg-[#F6F5F1] text-[10px] font-bold uppercase text-[#6C7772]">
                        <th className="py-2 px-3 rounded-l-[8px]">Nama Varian</th>
                        <th className="py-2 px-3">Durasi & Tipe</th>
                        <th className="py-2 px-3 text-right">Harga Jual</th>
                        <th className="py-2 px-3 text-right">Harga Modal</th>
                        <th className="py-2 px-3 text-right">Margin</th>
                        <th className="py-2 px-3">Ketersediaan</th>
                        <th className="py-2 px-3 rounded-r-[8px]">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDEBE4] text-xs">
                      {product.variants.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-4 px-3 text-center text-[#6C7772]">
                            Belum ada varian. Klik &quot;+ Tambah Varian&quot; untuk menambahkan paket durasi.
                          </td>
                        </tr>
                      ) : (
                        product.variants.map((v) => (
                          <tr key={v.id}>
                            <td className="py-3 px-3 font-semibold text-[#141917]">{v.name}</td>
                            <td className="py-3 px-3 text-[#4E5A54]">
                              {v.duration_label} · {getAccountTypeLabel(v.account_type)}
                            </td>
                            <td className="py-3 px-3 text-right font-mono-num font-bold text-[#141917]">
                              {formatRupiah(v.price)}
                            </td>
                            <td className="py-3 px-3 text-right font-mono-num text-[#6C7772]">
                              {formatRupiah(v.cost_price)}
                            </td>
                            <td className="py-3 px-3 text-right font-mono-num font-bold text-[#15803D]">
                              +{formatRupiah(v.margin)}
                            </td>
                            <td className="py-3 px-3">
                              <button
                                type="button"
                                onClick={() => toggleVariantStock.mutate(v)}
                                className={`px-2.5 py-1 rounded-[6px] text-xs font-semibold ${
                                  v.is_available
                                    ? 'bg-[#DCFCE7] text-[#15803D]'
                                    : 'bg-[#FEE2E2] text-[#B91C1C]'
                                }`}
                              >
                                {v.is_available ? 'Tersedia' : 'Habis'}
                              </button>
                            </td>
                            <td className="py-3 px-3">
                              <button
                                type="button"
                                onClick={() => deleteVariant.mutate(v.id)}
                                className="font-semibold text-[#B91C1C] hover:underline"
                              >
                                Hapus
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[540px]">
            <thead>
              <tr className="bg-[#F6F5F1] text-[11px] font-bold uppercase text-[#6C7772]">
                <th className="py-2.5 px-3 rounded-l-[8px]">Nama Kategori</th>
                <th className="py-2.5 px-3">Slug</th>
                <th className="py-2.5 px-3">Deskripsi</th>
                <th className="py-2.5 px-3 text-right">Produk</th>
                <th className="py-2.5 px-3 rounded-r-[8px]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDEBE4] text-[13px]">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="py-3 px-3 font-bold text-[#141917]">{cat.name}</td>
                  <td className="py-3 px-3 font-mono-num text-xs text-[#6C7772]">{cat.slug}</td>
                  <td className="py-3 px-3 text-[#4E5A54]">{cat.description ?? '-'}</td>
                  <td className="py-3 px-3 text-right font-mono-num font-bold">{cat.products_count ?? 0}</td>
                  <td className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => deleteCategory.mutate(cat.id)}
                      className="text-xs font-semibold text-[#B91C1C] hover:underline"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Tambah Kategori */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DFDDD4] rounded-[16px] w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl">Tambah Kategori Baru</h2>
              <button type="button" onClick={() => setShowCatModal(false)} aria-label="Tutup modal">
                <X className="w-5 h-5 text-[#6C7772]" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Nama Kategori *</label>
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Contoh: AI & Kreatif"
                  className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Deskripsi</label>
                <input
                  type="text"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Keterangan singkat kategori"
                  className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm"
                />
              </div>
              <button
                type="button"
                disabled={createCategory.isPending || !catName.trim()}
                onClick={() => createCategory.mutate()}
                className="w-full py-3 rounded-[10px] bg-[#0F766E] text-white text-sm font-semibold disabled:opacity-50"
              >
                {createCategory.isPending ? 'Menyimpan...' : 'Simpan Kategori'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Tambah Produk */}
      {showProdModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DFDDD4] rounded-[16px] w-full max-w-lg p-6 space-y-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl">Tambah Produk Aplikasi</h2>
              <button type="button" onClick={() => setShowProdModal(false)} aria-label="Tutup modal">
                <X className="w-5 h-5 text-[#6C7772]" />
              </button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Nama Aplikasi *</label>
                  <input
                    type="text"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="Mis. YouTube Premium"
                    className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Kategori *</label>
                  <select
                    value={prodCatId}
                    onChange={(e) => setProdCatId(e.target.value)}
                    className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Ringkasan Singkat *</label>
                <input
                  type="text"
                  value={prodShort}
                  onChange={(e) => setProdShort(e.target.value)}
                  placeholder="Bebas iklan & YouTube Music via invite email."
                  className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Deskripsi Lengkap</label>
                <textarea
                  rows={3}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Jelaskan fitur utama dan ketentuan layanan..."
                  className="w-full p-3 rounded-[8px] border border-[#C6C3B8] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Kode Monogram (2 Huruf)</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={prodCode}
                    onChange={(e) => setProdCode(e.target.value.toUpperCase())}
                    placeholder="YT"
                    className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Warna Badge</label>
                  <input
                    type="color"
                    value={prodColor}
                    onChange={(e) => setProdColor(e.target.value)}
                    className="w-full h-10 p-1 rounded-[8px] border border-[#C6C3B8] bg-white"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={prodFeatured}
                  onChange={(e) => setProdFeatured(e.target.checked)}
                />
                <span>Tampilkan di Produk Unggulan Beranda</span>
              </label>
              <button
                type="button"
                disabled={createProduct.isPending || !prodName.trim() || !prodShort.trim()}
                onClick={() => createProduct.mutate()}
                className="w-full py-3 rounded-[10px] bg-[#0F766E] text-white text-sm font-semibold disabled:opacity-50"
              >
                {createProduct.isPending ? 'Menyimpan...' : 'Simpan Produk'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Tambah Varian */}
      {variantProduct && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DFDDD4] rounded-[16px] w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl">Tambah Varian · {variantProduct.name}</h2>
              <button type="button" onClick={() => setVariantProduct(null)} aria-label="Tutup modal">
                <X className="w-5 h-5 text-[#6C7772]" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Nama Varian *</label>
                <input
                  type="text"
                  value={varName}
                  onChange={(e) => setVarName(e.target.value)}
                  placeholder="Mis. 1 Bulan Private"
                  className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Durasi *</label>
                  <input
                    type="text"
                    value={varDuration}
                    onChange={(e) => setVarDuration(e.target.value)}
                    placeholder="30 Hari"
                    className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Tipe Akun *</label>
                  <select
                    value={varType}
                    onChange={(e) => setVarType(e.target.value as 'private' | 'sharing' | 'invite' | 'voucher')}
                    className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm bg-white"
                  >
                    <option value="private">Private</option>
                    <option value="sharing">Sharing</option>
                    <option value="invite">Invite Email</option>
                    <option value="voucher">Voucher</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Harga Jual (IDR) *</label>
                  <input
                    type="number"
                    min={0}
                    value={varPrice}
                    onChange={(e) => setVarPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Harga Modal (IDR)</label>
                  <input
                    type="number"
                    min={0}
                    value={varCost}
                    onChange={(e) => setVarCost(e.target.value)}
                    className="w-full h-10 px-3 rounded-[8px] border border-[#C6C3B8] text-sm font-mono-num"
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={createVariant.isPending || !varName.trim()}
                onClick={() => createVariant.mutate()}
                className="w-full py-3 rounded-[10px] bg-[#0F766E] text-white text-sm font-semibold disabled:opacity-50"
              >
                {createVariant.isPending ? 'Menyimpan...' : 'Simpan Varian'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
