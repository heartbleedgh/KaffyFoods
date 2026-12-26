'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MessageCircle, ShieldCheck } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { useStore } from '@/components/StoreProvider';
import { calculateBagTotals, formatGhs, validateGhanaPhone } from '@/lib/store-logic';

export default function CheckoutPage() {
  const router = useRouter();
  const { state, bag, hydrated, submitOrder, trackConversion } = useStore();

  const enabledZones = state.deliveryZones.filter((z) => z.enabled);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryZoneId, setDeliveryZoneId] = useState<string>(
    enabledZones[0]?.id || 'unlisted'
  );
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Stable idempotency key per checkout session so retries never create duplicate orders
  const idempotencyKeyRef = useRef<string>('');

  useEffect(() => {
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = `chk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    trackConversion('PageView');
    if (bag.length > 0) {
      trackConversion('InitiateCheckout');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedZone =
    deliveryZoneId === 'unlisted'
      ? null
      : enabledZones.find((z) => z.id === deliveryZoneId) || null;

  const totals = calculateBagTotals(
    bag,
    state.products,
    selectedZone,
    state.settings.freeDeliveryThresholdGhs
  );

  const phonePreview = phone.trim() ? validateGhanaPhone(phone) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (honeypot) return;

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = `chk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }

    setErrorMsg('');
    setSubmitting(true);

    const result = submitOrder({
      idempotencyKey: idempotencyKeyRef.current,
      customerName,
      phone,
      deliveryZoneId,
      deliveryAddress,
      deliveryInstructions,
    });

    if (!result.ok || !result.order) {
      setErrorMsg(result.error || 'Please review your delivery details.');
      setSubmitting(false);
      return;
    }

    router.push(`/order-confirmation/${result.order.orderRef}`);
  };

  return (
    <StorefrontShell>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <Link
          href="/bag"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-[#1C1917] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Shopping Bag</span>
        </Link>

        <div className="border-b border-[#E5E1D8] pb-6 mb-8">
          <p className="text-xs font-medium text-[#B91C1C]">Fast Guest Checkout</p>
          <h1 className="font-display text-3xl font-bold text-[#1C1917] mt-1">
            Delivery Details & WhatsApp Confirmation
          </h1>
          <p className="text-sm text-stone-600 mt-1.5">
            No email or account password required. Save your order and continue on WhatsApp to confirm payment and dispatch.
          </p>
        </div>

        {!hydrated ? (
          <div className="h-64 rounded-xl border border-[#E5E1D8] bg-white animate-pulse" />
        ) : totals.items.length === 0 ? (
          <div className="bg-white border border-[#E5E1D8] rounded-xl p-12 text-center space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1C1917]">
              Your bag is empty
            </h2>
            <p className="text-sm text-stone-500">
              Add at least one available product before checking out.
            </p>
            <Link
              href="/shop"
              className="inline-block px-5 py-2.5 bg-[#1C1917] text-white text-sm font-semibold rounded-lg"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Customer & Delivery Form */}
            <div className="lg:col-span-7 bg-white border border-[#E5E1D8] rounded-xl p-6 sm:p-8 space-y-5">
              {/* Honeypot anti-bot field */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                aria-hidden="true"
                className="hidden"
              />

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-[#991B1B] font-medium"
                >
                  {errorMsg}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="checkout-name" className="block text-sm font-semibold text-[#1C1917]">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ama Owusu"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-phone" className="block text-sm font-semibold text-[#1C1917]">
                  Mobile / WhatsApp Number (Ghana)
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 024 123 4567 or +233 24 123 4567"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
                />
                {phonePreview && (
                  <p
                    className={`text-xs ${
                      phonePreview.valid ? 'text-emerald-800' : 'text-[#B91C1C]'
                    }`}
                  >
                    {phonePreview.valid
                      ? `Valid Ghana WhatsApp number (${phonePreview.normalizedPhone})`
                      : phonePreview.error}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-zone" className="block text-sm font-semibold text-[#1C1917]">
                  Delivery Area
                </label>
                <select
                  id="checkout-zone"
                  value={deliveryZoneId}
                  onChange={(e) => setDeliveryZoneId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
                >
                  {enabledZones.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name} — {formatGhs(zone.fee)} ({zone.estimatedTime})
                    </option>
                  ))}
                  <option value="unlisted">
                    Other / Unlisted Area — Delivery fee confirmed on WhatsApp
                  </option>
                </select>
                {selectedZone ? (
                  <p className="text-xs text-stone-500">
                    Covers: {selectedZone.areas}
                  </p>
                ) : (
                  <p className="text-xs text-amber-800 font-medium">
                    Delivery fees for unlisted areas are confirmed directly on WhatsApp before dispatch.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-address" className="block text-sm font-semibold text-[#1C1917]">
                  Detailed Delivery Address / Landmark
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House number, street name, or nearest landmark (e.g. Near A&C Mall, East Legon)"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-notes" className="block text-sm font-semibold text-[#1C1917]">
                  Delivery Instructions (Optional)
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Preferred time window, gate code, or receiver name"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
                />
              </div>
            </div>

            {/* Order Totals & Submit */}
            <aside className="lg:col-span-5 bg-white border border-[#E5E1D8] rounded-xl p-6 sm:p-8 space-y-5 lg:sticky lg:top-24">
              <h2 className="font-display text-xl font-bold text-[#1C1917]">
                Order Summary
              </h2>

              <ul className="divide-y divide-[#F1EFEA] text-sm">
                {totals.items.map((item) => (
                  <li key={item.productId} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-[#1C1917] truncate">{item.productName}</p>
                      <p className="text-xs text-stone-500">
                        {item.weightLabel} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono-tabular font-semibold text-[#1C1917] shrink-0">
                      {formatGhs(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-[#E5E1D8] pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-600">Subtotal</span>
                  <span className="font-mono-tabular font-semibold">
                    {formatGhs(totals.subtotal)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-stone-600">Delivery fee</span>
                  {totals.deliveryFee === null ? (
                    <span className="text-amber-800 font-medium text-right">
                      Confirmed on WhatsApp
                    </span>
                  ) : (
                    <span className="font-mono-tabular font-semibold">
                      {totals.freeDeliveryApplied
                        ? 'GHS 0 (Free)'
                        : formatGhs(totals.deliveryFee)}
                    </span>
                  )}
                </div>

                <div className="flex justify-between pt-3 border-t border-[#E5E1D8] text-base font-bold text-[#1C1917]">
                  <span>
                    {totals.deliveryFee === null ? 'Subtotal (excl. delivery)' : 'Order Total'}
                  </span>
                  <span className="font-mono-tabular text-lg">
                    {formatGhs(totals.total)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{submitting ? 'Saving Order...' : 'Confirm Order on WhatsApp'}</span>
              </button>

              <p className="text-xs text-stone-500 flex items-start gap-2 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                <span>
                  Your order reference is saved first so nothing is lost. You will review and send the prepared message in WhatsApp.
                </span>
              </p>
            </aside>
          </form>
        )}
      </section>
    </StorefrontShell>
  );
}
