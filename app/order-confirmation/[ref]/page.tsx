'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { Check, CheckCircle2, Copy, ExternalLink, MessageCircle, RefreshCw } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { useStore } from '@/components/StoreProvider';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl, formatGhs } from '@/lib/store-logic';

export default function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = use(params);
  const { state, hydrated, trackWhatsAppClick } = useStore();
  const [copiedMsg, setCopiedMsg] = useState(false);

  if (!hydrated) {
    return (
      <StorefrontShell>
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="h-72 rounded-2xl border border-[#E5E1D8] bg-white animate-pulse" />
        </section>
      </StorefrontShell>
    );
  }

  const order = state.orders.find(
    (o) => o.orderRef.toUpperCase() === decodeURIComponent(ref).toUpperCase()
  );

  if (!order) {
    return (
      <StorefrontShell>
        <section className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display text-3xl font-bold text-[#1C1917]">
            Order reference not found
          </h1>
          <p className="text-sm text-stone-600">
            We could not locate order <span className="font-mono-tabular font-semibold">{ref}</span> in this browser session.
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

  const whatsappMessage = buildWhatsAppOrderMessage(order);
  const whatsappUrl = buildWhatsAppUrl(state.settings.whatsappNumber, whatsappMessage);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <StorefrontShell>
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white border border-[#E5E1D8] rounded-2xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E1D8] pb-6">
            <div className="flex items-start gap-3.5">
              <CheckCircle2 className="w-7 h-7 text-[#15803D] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-[#15803D]">
                  Order Saved · Ready for WhatsApp Confirmation
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917] mt-0.5">
                  Order Reference{' '}
                  <span className="font-mono-tabular">{order.orderRef}</span>
                </h1>
              </div>
            </div>
            <span className="text-xs font-mono-tabular text-stone-500">
              {new Date(order.createdAt).toLocaleString()}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Order Summary */}
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#1C1917]">
                Saved Order Details
              </h2>

              <dl className="text-sm space-y-2 text-stone-700">
                <div>
                  <dt className="text-xs text-stone-500">Customer</dt>
                  <dd className="font-medium text-[#1C1917]">
                    {order.customerName} · {order.localPhone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Delivery Location</dt>
                  <dd className="font-medium text-[#1C1917]">
                    {order.deliveryZoneName}
                  </dd>
                  <dd className="text-stone-600">{order.deliveryAddress}</dd>
                  {order.deliveryInstructions && (
                    <dd className="text-xs text-stone-500 mt-0.5">
                      Note: {order.deliveryInstructions}
                    </dd>
                  )}
                </div>
              </dl>

              <ul className="divide-y divide-[#F1EFEA] border-y border-[#E5E1D8] text-sm">
                {order.items.map((item) => (
                  <li key={item.productId} className="py-2.5 flex justify-between gap-2">
                    <span>
                      {item.productName} × {item.quantity}
                    </span>
                    <span className="font-mono-tabular font-semibold">
                      {formatGhs(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span className="font-mono-tabular">{formatGhs(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Delivery fee</span>
                  <span className="font-mono-tabular">
                    {order.deliveryFee === null
                      ? 'To be confirmed on WhatsApp'
                      : formatGhs(order.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E5E1D8] font-bold text-base text-[#1C1917]">
                  <span>
                    {order.deliveryFee === null ? 'Subtotal (excl. delivery)' : 'Order Total'}
                  </span>
                  <span className="font-mono-tabular">{formatGhs(order.total)}</span>
                </div>
              </div>
            </div>

            {/* WhatsApp Continuation & Retry */}
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#1C1917]">
                Send on WhatsApp
              </h2>
              <p className="text-xs text-stone-600 leading-relaxed">
                Click below to open WhatsApp with your pre-filled order message, then tap Send inside WhatsApp to confirm payment and dispatch time.
              </p>

              <div className="flex flex-col gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick(order.orderRef)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Open WhatsApp to Confirm</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppClick(order.orderRef)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#E5E1D8] hover:bg-[#F1EFEA] text-xs font-semibold text-[#1C1917] transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry WhatsApp Link</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#E5E1D8] hover:bg-[#F1EFEA] text-xs font-semibold text-[#1C1917] transition-colors cursor-pointer"
                  >
                    {copiedMsg ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Message</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-[#FAF9F6] border border-[#E5E1D8] rounded-xl p-4">
                <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-2">
                  Prepared WhatsApp Message
                </p>
                <pre className="text-xs text-stone-700 whitespace-pre-wrap font-sans leading-relaxed">
                  {whatsappMessage}
                </pre>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E1D8] flex flex-wrap items-center justify-between gap-4 text-xs text-stone-500">
            <span>Retrying WhatsApp will never create a duplicate order.</span>
            <Link href="/shop" className="font-semibold text-[#1C1917] hover:text-[#B91C1C]">
              Continue Shopping →
            </Link>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
