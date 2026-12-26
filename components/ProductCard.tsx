'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { formatGhs, getEffectivePrice } from '@/lib/store-logic';
import type { Product } from '@/lib/types';
import { ProductArtwork } from './ProductArtwork';
import { useStore } from './StoreProvider';

interface ProductCardProps {
  product: Product;
  categoryName?: string;
}

export function ProductCard({ product, categoryName }: ProductCardProps) {
  const { addToBag } = useStore();
  const effectivePrice = getEffectivePrice(product);
  const hasDiscount =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  return (
    <article className="group flex flex-col bg-white border border-[#E5E1D8] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/product/${product.slug}`}
        className="block relative aspect-[4/3] w-full overflow-hidden border-b border-[#E5E1D8]"
      >
        <ProductArtwork
          variant={product.visualVariant}
          name={product.name}
          weightLabel={product.weightLabel}
          className="w-full h-full"
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          {/* Unboxed metadata line per Zero-Pill Discipline */}
          <p className="text-xs text-stone-500 flex items-center gap-1.5 flex-wrap">
            <span>{categoryName || product.categorySlug}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{product.weightLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={product.inStock ? 'text-emerald-800 font-medium' : 'text-[#B91C1C] font-medium'}>
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </p>

          <Link href={`/product/${product.slug}`} className="block mt-1.5">
            <h3 className="font-display text-lg font-semibold text-[#1C1917] group-hover:text-[#B91C1C] transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 text-sm text-stone-600 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="pt-3 border-t border-[#F1EFEA] flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-mono-tabular font-bold text-[#1C1917]">
              {formatGhs(effectivePrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs font-mono-tabular text-stone-400 line-through">
                {formatGhs(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => addToBag(product.id, 1, true)}
            aria-label={
              product.inStock
                ? `Add ${product.name} to bag`
                : `${product.name} is out of stock`
            }
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              product.inStock
                ? 'bg-[#1C1917] text-white hover:bg-[#B91C1C] cursor-pointer'
                : 'bg-stone-200 text-stone-500 cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{product.inStock ? 'Add to Bag' : 'Out of Stock'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
