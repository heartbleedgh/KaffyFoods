'use client';

import { productHref } from '@/lib/catalog';

import Link from 'next/link';
import { Check } from 'lucide-react';
import { formatGhs, getEffectivePrice } from '@/lib/store-logic';
import type { Product } from '@/lib/types';
import { ProductArtwork } from './ProductArtwork';
import { useStore } from './StoreProvider';

interface ProductCardProps {
  product: Product;
  categoryName?: string;
}

export function ProductCard({ product }: ProductCardProps) {
  const { bag } = useStore();
  const quantity = bag.find(item => item.productId === product.id)?.quantity ?? 0;
  const price = getEffectivePrice(product);
  const hasDiscount = price < product.price;
  const href = productHref(product);

  return (
    <article className="group min-w-0 flex flex-col overflow-hidden rounded-2xl border border-[#E1E8DF] bg-white transition-colors hover:border-[#A4B9A5]">
      <Link href={href} aria-label={product.name} className="block relative aspect-[5/4] min-h-[122px] sm:aspect-[4/3] w-full overflow-hidden bg-[#F3F1E8]">
        <ProductArtwork imagePath={product.imagePath} variant={product.visualVariant} name={product.name} weightLabel={product.weightLabel} compact className="h-full w-full" />
        {!product.inStock && <span className="absolute left-2 top-2 rounded-md bg-white px-2 py-1 text-xs font-semibold text-[#8C3D2A]">Out of stock</span>}
      </Link>
      <div className="flex-1 flex flex-col p-3 sm:p-5 gap-2">
        <Link href={href} className="block">
          <h2 className="min-h-[2.5em] sm:min-h-0 text-sm sm:text-[1.05rem] font-bold leading-snug tracking-tight text-[#213A2D] group-hover:text-[#416D50]">{product.name}</h2>
        </Link>
        <div className="flex flex-wrap justify-between items-center gap-1 text-xs text-[#657166]">
          <span>{product.weightLabel}</span>
          <span aria-live="polite" className="text-[#28513C] font-semibold inline-flex items-center gap-1">
            {quantity > 0 && <><Check className="w-3 h-3" aria-hidden="true" />{quantity} in bag</>}
          </span>
        </div>
        <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 mt-auto pt-1.5">
          <span className="text-[1.05rem] sm:text-xl font-extrabold text-[#213A2D]">{formatGhs(price)}</span>
          {hasDiscount && <span className="text-xs sm:text-sm text-[#777E76] line-through">{formatGhs(product.price)}</span>}
        </div>
        {product.inStock ? (
          <Link href={href} aria-label={'Buy ' + product.name}
            className="mt-1 min-h-11 w-full inline-flex items-center justify-center rounded-xl bg-[#28513C] text-white text-[13px] sm:text-sm font-semibold transition-colors hover:bg-[#1D3D2D]">
            Buy
          </Link>
        ) : (
          <button type="button" disabled aria-label={product.name + ' is out of stock'}
            className="mt-1 min-h-11 w-full inline-flex items-center justify-center rounded-xl bg-[#EDF0EB] text-[#657166] text-[13px] sm:text-sm font-semibold cursor-not-allowed">
            Unavailable
          </button>
        )}
      </div>
    </article>
  );
}
