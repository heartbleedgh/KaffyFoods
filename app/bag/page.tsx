'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { ProductArtwork } from '@/components/ProductArtwork';
import { useStore } from '@/components/StoreProvider';
import { calculateBagTotals, formatGhs } from '@/lib/store-logic';

export default function BagPage() {
  const { state, bag, hydrated, updateBagQuantity, removeFromBag, trackConversion } = useStore();

  useEffect(() => {
    trackConversion('PageView');
  }, [trackConversion]);

  const totals = calculateBagTotals(
    bag,
    state.products,
    null,
    state.settings.freeDeliveryThresholdGhs
  );
  const productLookup = new Map(state.products.map((p) => [p.id, p]));

  if (!hydrated) {
    return (
      <StorefrontShell>
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="h-48 rounded-xl border border-[#E5E1D8] bg-white animate-pulse" />
        </section>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell>
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="border-b border-[#E5E1D8] pb-6 mb-8">
          <p className="text-xs font-medium text-[#B91C1C]">Order Review</p>
          <h1 className="font-display text-3xl font-bold text-[#1C1917] mt-1">
            Your Shopping Bag
          </h1>
        </div>

        {totals.items.length === 0 ? (
          <div className="bg-white border border-[#E5E1D8] rounded-xl p-14 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#F1EFEA] mx-auto flex items-center justify-center text-stone-500">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#1C1917]">
              Your shopping bag is currently empty
            </h2>
            <p className="text-sm text-stone-600 max-w-md mx-auto">
              Browse our three Kaffy Shito jar sizes, freshly milled spice rubs, and roasted groundnut paste.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1C1917] text-white text-sm font-semibold rounded-lg hover:bg-[#B91C1C] transition-colors"
            >
              <span>Shop All Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white border border-[#E5E1D8] rounded-xl divide-y divide-[#E5E1D8]">
              {totals.items.map((item) => {
                const product = productLookup.get(item.productId);
                if (!product) return null;
                return (
                  <div key={item.productId} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <Link
                      href={`/product/${product.slug}`}
                      className="w-24 h-20 shrink-0 rounded-lg overflow-hidden border border-[#E5E1D8]"
                    >
                      <ProductArtwork
                        variant={product.visualVariant}
                        name={product.name}
                        weightLabel={product.weightLabel}
                        className="w-full h-full !p-1 scale-[0.55] origin-center"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/product/${product.slug}`}
                        className="font-display text-base font-bold text-[#1C1917] hover:text-[#B91C1C]"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {item.weightLabel} · {formatGhs(item.unitPrice)} each
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="inline-flex items-center border border-[#E5E1D8] rounded-lg bg-[#FAF9F6]">
                        <button
                          type="button"
                          onClick={() => updateBagQuantity(item.productId, item.quantity - 1)}
                          aria-label={`Decrease ${item.productName} quantity`}
                          className="p-2 text-stone-600 hover:text-[#1C1917] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono-tabular font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateBagQuantity(item.productId, item.quantity + 1)}
                          aria-label={`Increase ${item.productName} quantity`}
                          className="p-2 text-stone-600 hover:text-[#1C1917] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="w-24 text-right font-mono-tabular text-sm font-bold text-[#1C1917]">
                        {formatGhs(item.lineTotal)}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeFromBag(item.productId)}
                        aria-label={`Remove ${item.productName}`}
                        className="p-2 text-stone-400 hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="lg:col-span-4 bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#1C1917]">
                Order Summary
              </h2>
              <div className="space-y-2 text-sm border-b border-[#E5E1D8] pb-4">
                <div className="flex justify-between">
                  <span className="text-stone-600">Items ({totals.itemCount})</span>
                  <span className="font-mono-tabular font-semibold">
                    {formatGhs(totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-stone-500">
                  <span>Delivery fee</span>
                  <span>Calculated next step</span>
                </div>
              </div>
              {totals.subtotal < state.settings.minimumOrderGhs && (
                <p className="text-xs text-[#B91C1C]">
                  Minimum order subtotal is {formatGhs(state.settings.minimumOrderGhs)}.
                </p>
              )}
              <Link
                href="/checkout"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/shop"
                className="block text-center text-xs font-medium text-stone-600 hover:text-[#1C1917]"
              >
                Continue shopping
              </Link>
            </aside>
          </div>
        )}
      </section>
    </StorefrontShell>
  );
}
