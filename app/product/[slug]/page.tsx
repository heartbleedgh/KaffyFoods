'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Copy, Minus, Plus, Share2, ShoppingBag } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { ProductArtwork } from '@/components/ProductArtwork';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/components/StoreProvider';
import { formatGhs, getEffectivePrice } from '@/lib/store-logic';

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { state, addToBag, trackConversion } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  const product = state.products.find(
    (p) => p.slug === slug && p.status === 'published'
  );

  useEffect(() => {
    if (product) {
      trackConversion('ViewContent', {
        productId: product.id,
        value: getEffectivePrice(product),
      });
    }
  }, [product, trackConversion]);

  if (!product) {
    return (
      <StorefrontShell>
        <section className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display text-3xl font-bold text-[#1C1917]">
            Product not found
          </h1>
          <p className="text-sm text-stone-600">
            This item is unavailable or no longer published.
          </p>
          <Link
            href="/shop"
            className="inline-block px-5 py-2.5 bg-[#1C1917] text-white text-sm font-semibold rounded-lg"
          >
            Return to Shop
          </Link>
        </section>
      </StorefrontShell>
    );
  }

  const category = state.categories.find((c) => c.slug === product.categorySlug);
  const effectivePrice = getEffectivePrice(product);
  const hasDiscount =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const related = state.products
    .filter((p) => p.status === 'published' && p.id !== product.id)
    .sort((a, b) =>
      a.categorySlug === product.categorySlug ? -1 : b.categorySlug === product.categorySlug ? 1 : 0
    )
    .slice(0, 3);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.seoDescription || product.description,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'GHS',
      price: effectivePrice,
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <StorefrontShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-stone-500">
          <Link href="/shop" className="hover:text-[#1C1917] inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Shop</span>
          </Link>
          <span aria-hidden="true">/</span>
          {category && (
            <>
              <Link href={`/category/${category.slug}`} className="hover:text-[#1C1917]">
                {category.name}
              </Link>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span className="text-[#1C1917] font-medium truncate">{product.name}</span>
        </nav>

        {/* Contiguous Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="rounded-2xl overflow-hidden border border-[#E5E1D8] bg-[#F3F0EA] aspect-[4/3]">
              <ProductArtwork
                variant={product.visualVariant}
                name={product.name}
                weightLabel={product.weightLabel}
                className="w-full h-full"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs text-stone-500 flex items-center gap-2 flex-wrap">
                <span>{category?.name || product.categorySlug}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{product.weightLabel}</span>
                {product.heatLevel && product.heatLevel !== 'None' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Heat: {product.heatLevel}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className={product.inStock ? 'text-emerald-800 font-semibold' : 'text-[#B91C1C] font-semibold'}>
                  {product.inStock ? 'Available' : 'Out of Stock'}
                </span>
              </p>

              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1C1917] mt-2">
                {product.name}
              </h1>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-2xl font-mono-tabular font-bold text-[#1C1917]">
                  {formatGhs(effectivePrice)}
                </span>
                {hasDiscount && (
                  <span className="text-base font-mono-tabular text-stone-400 line-through">
                    {formatGhs(product.price)}
                  </span>
                )}
              </div>
            </div>

            <p className="text-base text-stone-700 leading-relaxed">
              {product.description}
            </p>

            {/* Quantity & Add to Bag */}
            <div className="p-5 bg-white border border-[#E5E1D8] rounded-xl space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="inline-flex items-center border border-[#E5E1D8] rounded-lg bg-[#FAF9F6]">
                  <button
                    type="button"
                    disabled={!product.inStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-3 text-stone-600 hover:text-[#1C1917] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-mono-tabular font-bold text-[#1C1917]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!product.inStock}
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="p-3 text-stone-600 hover:text-[#1C1917] disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() => addToBag(product.id, quantity, true)}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                    product.inStock
                      ? 'bg-[#B91C1C] hover:bg-[#991B1B] text-white cursor-pointer'
                      : 'bg-stone-200 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {product.inStock
                      ? `Add to Bag — ${formatGhs(effectivePrice * quantity)}`
                      : 'Currently Out of Stock'}
                  </span>
                </button>
              </div>

              <div className="pt-3 border-t border-[#F1EFEA] flex items-center justify-between gap-3 text-xs text-stone-500">
                <span>Order directly & confirm on WhatsApp</span>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center gap-1.5 font-medium text-[#1C1917] hover:text-[#B91C1C] cursor-pointer whitespace-nowrap"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Link copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Copy Share Link</span>
                      <Copy className="w-3 h-3 opacity-60" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Food Information */}
            <dl className="divide-y divide-[#E5E1D8] border-y border-[#E5E1D8] text-sm">
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="font-semibold text-[#1C1917]">Ingredients</dt>
                <dd className="sm:col-span-2 text-stone-600 leading-relaxed">
                  {product.ingredients}
                </dd>
              </div>
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="font-semibold text-[#1C1917]">Allergens</dt>
                <dd className="sm:col-span-2 text-stone-600 leading-relaxed">
                  {product.allergens}
                </dd>
              </div>
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="font-semibold text-[#1C1917]">Storage</dt>
                <dd className="sm:col-span-2 text-stone-600 leading-relaxed">
                  {product.storageInstructions}
                </dd>
              </div>
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="font-semibold text-[#1C1917]">Shelf Life</dt>
                <dd className="sm:col-span-2 text-stone-600 leading-relaxed">
                  {product.shelfLife}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-20 pt-12 border-t border-[#E5E1D8]">
            <h2 className="font-display text-2xl font-bold text-[#1C1917] mb-6">
              Pair With Your Order
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </section>
    </StorefrontShell>
  );
}
