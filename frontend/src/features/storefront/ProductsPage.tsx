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
    <section className="max-w-[1240px] mx-auto px-5 sm:px-8 py-12 space-y-7">
      <div className="space-y-2">
        <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-[#141917]">
          Katalog Aplikasi Premium
        </h1>
        <p className="text-[15px] text-[#4E5A54]">
          Pilih aplikasi yang Anda butuhkan. Semua harga dan varian durasi tampil transparan sebelum pesan.
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[#6C7772] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
            className="w-full h-11 pl-10 pr-4 rounded-[10px] bg-white border border-[#C6C3B8] text-sm text-[#141917] placeholder:text-[#6C7772]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2.5 rounded-[10px] text-[13px] font-semibold transition ${
              selectedCategory === 'all'
                ? 'bg-[#111D18] text-white'
                : 'bg-white border border-[#DFDDD4] text-[#4E5A54] hover:border-[#0F766E]'
            }`}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3.5 py-2.5 rounded-[10px] text-[13px] font-semibold transition ${
                selectedCategory === cat.slug
                  ? 'bg-[#111D18] text-white'
                  : 'bg-white border border-[#DFDDD4] text-[#4E5A54] hover:border-[#0F766E]'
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
            className="h-[42px] px-3.5 rounded-[10px] bg-white border border-[#DFDDD4] text-[13px] font-semibold text-[#141917]"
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
            <div key={n} className="h-[248px] rounded-[14px] bg-white border border-[#DFDDD4] p-5 animate-pulse space-y-4">
              <div className="w-11 h-11 rounded-[10px] bg-[#EDEBE4]" />
              <div className="h-5 w-1/2 bg-[#EDEBE4] rounded" />
              <div className="h-3 w-full bg-[#EDEBE4] rounded" />
            </div>
          ))}
        </div>
      )}

      {isError && (
        <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-8 text-center space-y-3">
          <p className="text-sm font-medium text-[#B91C1C]">
            Gagal memuat daftar produk dari server.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2.5 rounded-[10px] bg-[#0F766E] text-white text-sm font-semibold"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {!isLoading && !isError && products.length === 0 && (
        <div className="bg-white border border-[#DFDDD4] rounded-[14px] p-10 text-center space-y-2">
          <h2 className="font-display font-bold text-xl text-[#141917]">
            Produk tidak ditemukan
          </h2>
          <p className="text-sm text-[#4E5A54]">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('all');
            }}
            className="mt-2 px-4 py-2.5 rounded-[10px] bg-[#F6F5F1] border border-[#DFDDD4] text-sm font-semibold text-[#141917]"
          >
            Reset Filter
          </button>
        </div>
      )}

      {!isLoading && !isError && products.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
