'use client';

import { use, useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Minus, Plus, Share2, ArrowRight } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { ProductArtwork } from '@/components/ProductArtwork';
import { useStore } from '@/components/StoreProvider';
import { formatGhs, getEffectivePrice } from '@/lib/store-logic';

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const { state, bag, hydrated, addToBag, updateBagQuantity, trackConversion } = useStore();
  const [selection, setSelection] = useState<{ slug: string; quantity: number } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isNavigating, startNavigation] = useTransition();
  const navigationLock = useRef(false);

  const product = state.products.find(p => p.slug === slug && p.status === 'published');
  const currentQuantity = bag.find(item => item.productId === product?.id)?.quantity ?? 0;
  // The picker represents the total desired quantity, including any already in the bag.
  const quantity = selection?.slug === slug ? selection.quantity : Math.max(1, currentQuantity);

  useEffect(() => {
    if (!isNavigating) navigationLock.current = false;
  }, [isNavigating]);

  function changeQuantity(amount: number) {
    setSelection(previous => ({
      slug,
      quantity: Math.max(1, (previous?.slug === slug ? previous.quantity : Math.max(1, currentQuantity)) + amount),
    }));
  }

  function proceed(destination: '/checkout' | '/shop') {
    if (!hydrated || !product?.inStock || navigationLock.current || isNavigating) return;
    navigationLock.current = true;

    // Keep other products untouched; never append the same selection twice.
    if (quantity > currentQuantity) {
      addToBag(product.id, quantity - currentQuantity, false);
    } else if (quantity < currentQuantity) {
      updateBagQuantity(product.id, quantity);
    }
    startNavigation(() => router.push(destination));
  }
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
            <p className="text-sm leading-relaxed text-[#425748]">{product.description}</p>
            {product.allergens && <p className="text-sm text-[#425748]"><strong>Allergens:</strong> {product.allergens}</p>}
            {details.length > 0 && (
              <dl className="text-sm border-y border-[#E1E8DF] divide-y divide-[#E1E8DF]">
                {details.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[90px_minmax(0,1fr)] sm:grid-cols-[104px_minmax(0,1fr)] gap-3 py-2.5">
                    <dt className="font-semibold text-[#213A2D]">{label}</dt>
                    <dd className="text-[#657166] leading-relaxed">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {product.inStock ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-sm font-semibold text-[#213A2D]">Quantity</span>
                    <div className="inline-flex rounded-xl border border-[#E1E8DF] bg-white items-center ml-3">
                      <button type="button" aria-label="Decrease quantity" disabled={!hydrated || isNavigating || quantity <= 1} onClick={() => changeQuantity(-1)} className="w-11 h-12 flex items-center justify-center text-[#28513C] disabled:opacity-40"><Minus className="w-4 h-4" /></button>
                      <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">{quantity}</span>
                      <button type="button" aria-label="Increase quantity" disabled={!hydrated || isNavigating} onClick={() => changeQuantity(1)} className="w-11 h-12 flex items-center justify-center text-[#28513C] disabled:opacity-40"><Plus className="w-4 h-4" /></button>
                    </div>
                    {currentQuantity > 0 && <p className="text-xs text-[#657166]">{currentQuantity} already in your bag</p>}
                  </div>
                  {quantity > 1 && <div className="text-right"><p className="text-xs text-[#657166]">Product total</p><p className="text-base font-bold text-[#213A2D]">{formatGhs(price * quantity)}</p></div>}
                </div>
                <button type="button" disabled={!hydrated || isNavigating} onClick={() => proceed('/checkout')} className="w-full min-h-12 px-4 rounded-xl text-sm font-semibold text-white bg-[#28513C] hover:bg-[#1D3D2D] disabled:opacity-60 inline-flex items-center justify-center gap-2">
                  Checkout <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
                <button type="button" disabled={!hydrated || isNavigating} onClick={() => proceed('/shop')} className="w-full min-h-12 px-4 rounded-xl text-sm font-semibold text-[#28513C] border border-[#E1E8DF] bg-white hover:bg-[#E8EFE7] disabled:opacity-60">
                  {currentQuantity > 0 ? 'Save & continue shopping' : 'Add & continue shopping'}
                </button>
              </div>
            ) : (
              <button type="button" disabled className="w-full min-h-12 px-4 rounded-xl text-sm font-semibold bg-[#EDF0EB] text-[#657166]">Out of stock</button>
            )}
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
