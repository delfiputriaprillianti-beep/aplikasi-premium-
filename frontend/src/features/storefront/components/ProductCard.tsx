import { Link } from 'react-router-dom';
import { formatRupiah } from '@/lib/format';
import type { PublicProduct } from '@/types';

interface ProductCardProps {
  product: PublicProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="bg-white border border-[#DFDDD4] rounded-[14px] p-5 flex flex-col justify-between gap-4 hover:border-[#0F766E] transition-colors">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div
            className="w-11 h-11 rounded-[10px] font-display font-bold text-base text-white flex items-center justify-center shrink-0"
            style={{ backgroundColor: product.brand_color || '#0F766E' }}
            aria-hidden="true"
          >
            {product.badge_code}
          </div>
          <span
            className={`px-2.5 py-1 rounded-[6px] text-xs font-semibold ${
              product.is_available
                ? 'bg-[#DCFCE7] text-[#15803D]'
                : 'bg-[#FEE2E2] text-[#B91C1C]'
            }`}
          >
            {product.is_available ? 'Tersedia' : 'Stok Habis'}
          </span>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-[#6C7772]">
            {product.category?.name ?? 'Aplikasi Premium'}
          </p>
          <h3 className="font-display font-bold text-xl text-[#141917] tracking-[-0.01em]">
            {product.name}
          </h3>
          <p className="text-[13px] leading-relaxed text-[#4E5A54] line-clamp-2">
            {product.short_description}
          </p>
        </div>
      </div>

      <div className="pt-3.5 border-t border-[#EDEBE4] flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] text-[#6C7772]">Mulai dari</p>
          <p className="font-mono-num font-bold text-[17px] text-[#0F766E]">
            {formatRupiah(product.starting_price)}
          </p>
        </div>

        <Link
          to={`/produk/${product.slug}`}
          className="px-3.5 py-2.5 rounded-[10px] bg-[#F6F5F1] border border-[#DFDDD4] text-[13px] font-semibold text-[#141917] hover:bg-[#0F766E] hover:text-white hover:border-[#0F766E] transition-colors"
        >
          Pilih Varian
        </Link>
      </div>
    </article>
  );
}
