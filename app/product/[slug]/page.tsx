'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Minus, Plus, Share2, ShoppingBag, ChevronDown } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { ProductArtwork } from '@/components/ProductArtwork';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/components/StoreProvider';
import { formatGhs, getEffectivePrice } from '@/lib/store-logic';

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { state, addToBag, trackConversion } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  const product = state.products.find(p => p.slug === slug && p.status === 'published');
  useEffect(() => {
    if (product) trackConversion('ViewContent', { productId: product.id, value: getEffectivePrice(product) });
  }, [product, trackConversion]);

  if (!product) return (
    <StorefrontShell>
      <section className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-3xl font-extrabold">Product not found</h1>
        <p className="text-sm text-[#657166]">This product is unavailable or no longer published.</p>
        <Link href="/shop" className="inline-block px-5 py-3 rounded-xl bg-[#28513C] text-white text-sm font-semibold">Back to shop</Link>
      </section>
    </StorefrontShell>
  );

  const price = getEffectivePrice(product);
  const enabledCategories = new Set(state.categories.filter(c => c.enabled).map(c => c.slug));
  const related = state.products
    .filter(p => p.status === 'published' && p.id !== product.id && enabledCategories.has(p.categorySlug))
    .sort((a, b) => Number(b.categorySlug === product.categorySlug) - Number(a.categorySlug === product.categorySlug) || a.displayOrder - b.displayOrder)
    .slice(0, 3);
  const details = [
    ['Ingredients', product.ingredients],
    ['Storage', product.storageInstructions],
    ['Shelf life', product.shelfLife],
    ['Spice level', product.heatLevel && product.heatLevel !== 'None' ? product.heatLevel : ''],
  ].filter(([,value]) => value);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch { /* Clipboard may be unavailable. */ }
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.seoDescription || product.description,
    offers: { '@type': 'Offer', priceCurrency: 'GHS', price, availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
  };

  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-semibold text-[#657166] hover:text-[#28513C] mb-5">
          <ArrowLeft className="w-4 h-4" /> Back to shop
        </Link>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-12 items-start">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-[#F3F1E8] md:sticky md:top-24">
            <ProductArtwork variant={product.visualVariant} name={product.name} weightLabel={product.weightLabel} className="w-full h-full" />
          </div>
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl leading-tight font-extrabold tracking-tight text-[#213A2D]">{product.name}</h1>
                <p className="mt-2 text-sm text-[#657166]">{product.weightLabel}{!product.inStock && ' · Out of stock'}</p>
              </div>
              <button type="button" onClick={copyLink} aria-label={copiedLink ? 'Link copied' : 'Copy product link'} className="min-w-11 min-h-11 rounded-xl border border-[#E1E8DF] bg-white flex justify-center items-center text-[#28513C]">
                {copiedLink ? <Check className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
              </button>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#213A2D]">{formatGhs(price)}</span>
              {price < product.price && <span className="text-base text-[#777E76] line-through">{formatGhs(product.price)}</span>}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-xl border border-[#E1E8DF] bg-white items-center">
                <button type="button" aria-label="Decrease quantity" disabled={!product.inStock || quantity <= 1} onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-11 h-12 flex items-center justify-center text-[#28513C] disabled:opacity-40"><Minus className="w-4 h-4" /></button>
                <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                <button type="button" aria-label="Increase quantity" disabled={!product.inStock} onClick={() => setQuantity(q => q + 1)} className="w-11 h-12 flex items-center justify-center text-[#28513C] disabled:opacity-40"><Plus className="w-4 h-4" /></button>
              </div>
              <button type="button" disabled={!product.inStock} onClick={() => addToBag(product.id, quantity, true)} className="flex-1 min-w-36 min-h-12 px-4 rounded-xl text-sm font-semibold text-white bg-[#28513C] hover:bg-[#1D3D2D] disabled:bg-[#EDF0EB] disabled:text-[#657166] inline-flex items-center justify-center gap-2">
                <ShoppingBag className="w-4 h-4 shrink-0" />{product.inStock ? 'Add to bag' : 'Out of stock'}
              </button>
            </div>
            <p className="text-sm leading-relaxed text-[#425748]">{product.description}</p>
            {product.allergens && <p className="text-sm text-[#425748]"><strong>Allergens:</strong> {product.allergens}</p>}
            {details.length > 0 && (
              <details className="group rounded-xl border border-[#E1E8DF] bg-white">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold text-[#213A2D]">Product details <ChevronDown className="w-4 h-4 group-open:rotate-180" /></summary>
                <dl className="border-t border-[#E1E8DF] px-4 pb-3 divide-y divide-[#E1E8DF] text-sm">
                  {details.map(([label,value]) => <div key={label} className="py-3"><dt className="font-semibold">{label}</dt><dd className="mt-1 text-[#657166] leading-relaxed">{value}</dd></div>)}
                </dl>
              </details>
            )}
          </div>
        </div>
        {related.length > 0 && <section className="mt-10 sm:mt-14">
          <h2 className="font-extrabold text-xl sm:text-2xl mb-4">You may also like</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">{related.map(item => <ProductCard key={item.id} product={item} />)}</div>
        </section>}
      </section>
    </StorefrontShell>
  );
}
