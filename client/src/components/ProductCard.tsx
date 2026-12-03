import { useState } from 'react';
import { ArrowUpRight, MapPin, PackageCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import {
  formatKes,
  formatListingAge,
  getCategoryBadgeClass,
  getCategoryFallbackImage,
  getInitials,
  getProductImage,
} from '../utils/produce';

/** Displays a produce listing with stock indicator, farmer attribution, and direct detail link. */
export default function ProductCard({ product }: { product: Product }) {
  const [imgSrc, setImgSrc] = useState(() => getProductImage(product));
  const detailPath = `/products/${product.id}`;
  const availableQty = Number(product.quantity);
  const isLowStock = Number.isFinite(availableQty) && availableQty > 0 && availableQty <= 20;
  const isOutOfStock = !Number.isFinite(availableQty) || availableQty <= 0;
  const farmerName = product.farmer?.name || 'Verified local farmer';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#e4ebe1] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8d8c2] hover:shadow-[0_18px_40px_-15px_rgba(23,63,43,0.16)]">
      <Link
        to={detailPath}
        className="relative block h-52 overflow-hidden bg-[#edf2ea]"
        aria-label={`View ${product.name}`}
      >
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          onError={() => {
            const fallback = getCategoryFallbackImage(product.category);
            if (imgSrc !== fallback) setImgSrc(fallback);
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102619]/45 via-transparent to-[#102619]/15" />

        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-forest shadow-sm backdrop-blur-sm">
            <Sparkles className="h-3 w-3 text-leaf" />
            {formatListingAge(product.createdAt)}
          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-sm ${
              isOutOfStock
                ? 'bg-stone-900/85 text-white'
                : isLowStock
                  ? 'bg-amber-100/95 text-amber-900'
                  : 'bg-[#173f2b]/85 text-white'
            }`}
          >
            <PackageCheck className="h-3 w-3" />
            {isOutOfStock
              ? 'Out of stock'
              : `${availableQty.toLocaleString('en-KE')} ${product.unit} left`}
          </span>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-black/45 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            <MapPin className="h-3 w-3 text-[#b8df9e]" />
            <span className="truncate">{product.location}</span>
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getCategoryBadgeClass(product.category)}`}
          >
            {product.category}
          </span>
        </div>

        <Link to={detailPath} className="mt-2.5 block">
          <h3 className="font-display text-lg font-bold leading-snug text-[#17281e] transition-colors group-hover:text-leaf line-clamp-1">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 min-h-[2.4rem] text-[13px] leading-relaxed text-[#647368] line-clamp-2">
          {product.description?.trim() || 'Fresh farmgate produce grown locally and ready for direct pickup or delivery.'}
        </p>

        <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-[#f6f9f4] px-3 py-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#dcebd7] font-display text-[11px] font-extrabold text-forest">
            {getInitials(farmerName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#1f3326]">{farmerName}</p>
            <p className="truncate text-[11px] text-[#728276]">
              {product.farmer?.location || product.location}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#edf2ea] pt-4">
          <div>
            <div className="font-display text-xl font-extrabold tracking-tight text-forest">
              {formatKes(product.price)}
            </div>
            <div className="text-[11px] font-medium text-[#738277]">
              per {product.unit}
            </div>
          </div>

          <Link
            to={detailPath}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#edf4ea] px-3.5 py-2 text-xs font-bold text-forest transition-all duration-200 hover:bg-forest hover:text-white"
          >
            View & order
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
