'use client';

import { productHref } from '@/lib/catalog';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { calculateBagTotals, formatGhs } from '@/lib/store-logic';
import { useStore } from './StoreProvider';
import { ProductArtwork } from './ProductArtwork';

export function BagDrawer() {
  const {
    state,
    bag,
    isBagOpen,
    setIsBagOpen,
    updateBagQuantity,
    removeFromBag,
  } = useStore();

  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!isBagOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsBagOpen(false);
      if (event.key === 'Tab') {
        const panel = closeButton.current?.closest('aside');
        const focusables = panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled])');
        if (!focusables?.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isBagOpen, setIsBagOpen]);

  if (!isBagOpen) return null;

  const totals = calculateBagTotals(
    bag,
    state.products,
    null,
    state.settings.freeDeliveryThresholdGhs
  );

  const productLookup = new Map(state.products.map((p) => [p.id, p]));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div
        className="flex-1"
        onClick={() => setIsBagOpen(false)}
        aria-hidden="true"
      />
      <aside className="w-full max-w-md bg-white h-dvh flex flex-col border-l border-[#E1E8DF] shadow-2xl">
        <div className="px-4 sm:px-6 py-3 border-b border-[#E1E8DF] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#B91C1C]" />
            <h2 className="font-display text-lg font-bold text-[#213A2D]">
              Your bag ({totals.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsBagOpen(false)}
            aria-label="Close shopping bag" ref={closeButton}
            className="p-3 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-[#E8EFE7] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-3 space-y-3">
          {totals.items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#E8EFE7] mx-auto flex items-center justify-center text-stone-500">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-lg font-semibold text-[#213A2D]">
                  Your bag is empty
                </p>
              </div>
              <Link
                href="/shop"
                onClick={() => setIsBagOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#213A2D] text-white text-sm font-semibold rounded-lg hover:bg-[#28513C] transition-colors"
              >
                Browse Products
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              {totals.unavailableItems.length > 0 && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  Some items in your bag are currently out of stock and excluded from checkout.
                </div>
              )}

              <ul className="divide-y divide-[#E1E8DF]">
                {totals.items.map((item) => {
                  const prod = productLookup.get(item.productId);
                  if (!prod) return null;
                  return (
                    <li key={item.productId} className="py-4 flex gap-4">
                      <Link
                        href={productHref(prod)}
                        onClick={() => setIsBagOpen(false)}
                        className="w-20 h-20 shrink-0 rounded-lg overflow-hidden border border-[#E1E8DF]"
                      >
                        <ProductArtwork
                          imagePath={prod.imagePath}
                          variant={prod.visualVariant}
                          name={prod.name}
                          weightLabel={prod.weightLabel}
                          className="w-full h-full !p-1 scale-[0.55] origin-center"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={productHref(prod)}
                            onClick={() => setIsBagOpen(false)}
                            className="text-sm font-semibold text-[#213A2D] hover:text-[#28513C] truncate"
                          >
                            {item.productName}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromBag(item.productId)}
                            aria-label={`Remove ${item.productName}`}
                            className="p-1 text-stone-400 hover:text-[#28513C] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-stone-500 mt-0.5">
                          {item.weightLabel} · {formatGhs(item.unitPrice)} each
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#E1E8DF] rounded-lg bg-white">
                            <button
                              type="button"
                              onClick={() => updateBagQuantity(item.productId, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.productName}`}
                              className="p-2 text-stone-600 hover:text-[#213A2D] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-3 text-xs font-mono-tabular font-semibold text-[#213A2D]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateBagQuantity(item.productId, item.quantity + 1)}
                              aria-label={`Increase quantity of ${item.productName}`}
                              className="p-2 text-stone-600 hover:text-[#213A2D] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-mono-tabular font-semibold text-[#213A2D]">
                            {formatGhs(item.lineTotal)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        {totals.items.length > 0 && (
          <div className="px-4 sm:px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#E1E8DF] bg-white space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600">Subtotal</span>
              <span className="font-mono-tabular font-bold text-base text-[#213A2D]">
                {formatGhs(totals.subtotal)}
              </span>
            </div>
            <p className="text-xs text-stone-500">Delivery fee calculated at checkout.</p>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/bag"
                onClick={() => setIsBagOpen(false)}
                className="px-4 py-2.5 text-center text-sm font-semibold text-[#213A2D] border border-[#E1E8DF] rounded-lg hover:bg-[#E8EFE7] transition-colors whitespace-nowrap"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={() => setIsBagOpen(false)}
                className="px-4 py-2.5 text-center text-sm font-semibold text-white bg-[#28513C] rounded-lg hover:bg-[#1D3D2D] transition-colors whitespace-nowrap"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
