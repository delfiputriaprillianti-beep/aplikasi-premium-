import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatRupiah } from '@/lib/format';
import type { PublicProduct } from '@/types';
import { ProductIcon } from './ProductIcon';

interface ProductCardProps {
  product: PublicProduct;
  variant?: 'dark' | 'light';
}

export function ProductCard({ product, variant = 'light' }: ProductCardProps) {
  const isDark = variant === 'dark';

  return (
    <article
      className={`group relative rounded-[5px] p-6 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-2 ${
        isDark
          ? 'bg-[#1D1D1D] border border-white/10 hover:border-[#FFBB00] text-white shadow-[0_14px_30px_rgba(0,0,0,0.35)]'
          : 'bg-white border border-[#282828]/10 hover:border-[#FFBB00] text-[#282828] shadow-[0_6px_24px_rgba(40,40,40,0.06)]'
      }`}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <ProductIcon
            name={product.name}
            imageUrl={product.image_url}
            badgeCode={product.badge_code}
            brandColor={product.brand_color}
            sizeClass="w-12 h-12"
          />
          <span
            className={`px-2.5 py-0.5 rounded-[3px] text-[11px] font-bold uppercase tracking-wide ${
              product.is_available
                ? 'bg-[#FFBB00] text-[#111111]'
                : 'bg-[#DC2626] text-white'
            }`}
          >
            {product.is_available ? 'Tersedia' : 'Habis'}
          </span>
        </div>

        <div className="space-y-1">
          <p className={`text-xs font-medium ${isDark ? 'text-white/55' : 'text-[#777777]'}`}>
            {product.category?.name ?? 'Aplikasi Premium'}
          </p>
          <h3 className={`font-display font-semibold text-lg tracking-tight leading-snug ${isDark ? 'text-white' : 'text-[#282828]'}`}>
            {product.name}
          </h3>
        </div>

        <p className={`text-[13px] leading-[1.7] line-clamp-2 ${isDark ? 'text-white/70' : 'text-[#666666]'}`}>
          {product.short_description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          <span
            className={`px-2 py-0.5 rounded-[3px] text-[11px] font-medium ${
              isDark ? 'bg-white/10 text-white/80' : 'bg-[#F3F3F3] text-[#444444]'
            }`}
          >
            {product.variants_count} Varian Paket
          </span>
          {product.account_types.slice(0, 2).map((t) => (
            <span
              key={t}
              className={`px-2 py-0.5 rounded-[3px] text-[11px] font-medium capitalize ${
                isDark ? 'bg-white/10 text-white/80' : 'bg-[#F3F3F3] text-[#444444]'
              }`}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div
        className={`pt-4 border-t flex items-center justify-between gap-3 ${
          isDark ? 'border-white/10' : 'border-[#282828]/10'
        }`}
      >
        <div>
          <p className={`text-[11px] ${isDark ? 'text-white/50' : 'text-[#777777]'}`}>Mulai dari</p>
          <p className={`font-mono-num font-bold text-lg ${isDark ? 'text-[#FFBB00]' : 'text-[#111111]'}`}>
            {formatRupiah(product.starting_price)}
          </p>
        </div>

        <Link
          to={`/produk/${product.slug}`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#FFBB00] hover:bg-[#111111] text-[#111111] hover:text-[#FFBB00] text-xs font-bold uppercase tracking-wide transition-colors"
        >
          <span>Pilih Paket</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
