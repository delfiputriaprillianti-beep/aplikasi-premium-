import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { api } from '@/lib/api';
import type { ApiResponse, Category, PublicProduct } from '@/types';
import { ProductCard } from './components/ProductCard';

export function ProductsPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sort, setSort] = useState('popular');

  const { data: categories = [] } = useQuery({
    queryKey: ['public-categories'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Category[]>>('/public/categories');
      return res.data.data;
    },
    staleTime: 60_000,
  });

  const { data: products = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['public-products', selectedCategory, search, sort],
    queryFn: async () => {
      const res = await api.get<ApiResponse<PublicProduct[]>>('/public/products', {
        params: {
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          search: search.trim() || undefined,
          sort,
        },
      });
      return res.data.data;
    },
  });

  return (
    <div className="bg-[#F7F7F7] min-h-[75dvh]">
      {/* Dark Charcoal Page Header */}
      <section className="xtra-hero-bg text-white py-12 border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-2">
          <p className="font-mono-num text-xs font-bold uppercase tracking-wider text-[#FFBB00]">
            KATALOG TRUSTAPP
          </p>
          <h1 className="font-display font-semibold text-3xl sm:text-4xl tracking-tight">
            Semua Aplikasi <span className="text-[#FFBB00]">Premium</span>
          </h1>
          <p className="text-sm sm:text-[15px] text-white/75 max-w-2xl">
            Pilih aplikasi yang Anda butuhkan. Semua harga dan varian durasi tampil transparan
            sebelum pesan tanpa login.
          </p>
        </div>
      </section>

      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 space-y-8">
        {/* Filter & Search Toolbar */}
        <div className="bg-white border border-[#282828]/10 rounded-[5px] p-4 shadow-[0_5px_20px_rgba(40,40,40,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              Cari aplikasi premium
            </label>
            <input
              id="catalog-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari aplikasi (mis. CapCut Pro, Canva, Alight Motion)..."
              className="w-full h-11 pl-10 pr-4 rounded-[4px] bg-[#F7F7F7] border border-[#282828]/15 text-sm text-[#282828] placeholder:text-[#777777]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-2 rounded-[4px] text-[13px] font-semibold transition ${
                selectedCategory === 'all'
                  ? 'bg-[#FFBB00] text-[#111111]'
                  : 'bg-[#F7F7F7] text-[#444444] hover:bg-[#282828] hover:text-white'
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3.5 py-2 rounded-[4px] text-[13px] font-semibold transition ${
                  selectedCategory === cat.slug
                    ? 'bg-[#FFBB00] text-[#111111]'
                    : 'bg-[#F7F7F7] text-[#444444] hover:bg-[#282828] hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}

            <label htmlFor="catalog-sort" className="sr-only">
              Urutkan katalog
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-[38px] px-3 rounded-[4px] bg-[#282828] text-white text-[13px] font-medium"
            >
              <option value="popular">Urutkan: Terpopuler</option>
              <option value="price_asc">Harga Termurah</option>
              <option value="price_desc">Harga Termahal</option>
              <option value="latest">Terbaru</option>
            </select>
          </div>
        </div>

        {/* Product Grid States */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-[250px] rounded-[5px] bg-white border border-[#282828]/10 animate-pulse" />
            ))}
          </div>
        )}

        {isError && (
          <div className="bg-white border border-[#282828]/10 rounded-[5px] p-8 text-center space-y-3">
            <p className="text-sm font-medium text-[#B91C1C]">Gagal memuat daftar produk dari server.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-4 py-2.5 rounded-[4px] bg-[#FFBB00] text-[#111111] text-sm font-bold"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {!isLoading && !isError && products.length === 0 && (
          <div className="bg-white border border-[#282828]/10 rounded-[5px] p-10 text-center space-y-2">
            <h2 className="font-display font-bold text-xl text-[#282828]">Produk tidak ditemukan</h2>
            <p className="text-sm text-[#666666]">Coba ubah kata kunci pencarian atau pilih kategori lain.</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
              }}
              className="mt-2 px-4 py-2.5 rounded-[4px] bg-[#FFBB00] text-[#111111] text-sm font-bold"
            >
              Reset Filter
            </button>
          </div>
        )}

        {!isLoading && !isError && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} variant="light" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
