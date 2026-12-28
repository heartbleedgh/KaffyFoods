'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronDown, Copy, MessageCircle } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { useStore } from '@/components/StoreProvider';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl, formatGhs } from '@/lib/store-logic';

export default function OrderConfirmationPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = use(params);
  const { state, hydrated, trackWhatsAppClick } = useStore();
  const [copied, setCopied] = useState(false);

  if (!hydrated) return <StorefrontShell><div className="mx-auto max-w-lg px-4 py-10"><div className="h-64 rounded-2xl border border-[#E1E8DF] bg-white animate-pulse" /></div></StorefrontShell>;
  const order = state.orders.find(o => o.orderRef.toUpperCase() === ref.toUpperCase());
  if (!order) return (
    <StorefrontShell>
      <section className="max-w-lg mx-auto px-4 py-12 text-center space-y-4">
        <h1 className="text-2xl font-bold">Order not found</h1>
        <p className="text-sm text-[#657166]">We couldn't locate this order in your browser.</p>
        <Link href="/shop" className="inline-block rounded-xl bg-[#28513C] text-white px-5 py-3 font-semibold text-sm">Back to shop</Link>
      </section>
    </StorefrontShell>
  );

  const message = buildWhatsAppOrderMessage(order);
  const href = buildWhatsAppUrl(state.settings.whatsappNumber, message);
  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* The WhatsApp link remains available. */ }
  }

  return (
    <StorefrontShell>
      <section className="mx-auto max-w-xl px-4 sm:px-6 py-8 sm:py-12">
        <div className="rounded-3xl border border-[#E1E8DF] bg-white p-5 sm:p-8">
          <div className="text-center">
            <span className="inline-flex justify-center items-center w-12 h-12 bg-[#E8EFE7] rounded-full text-[#28513C]"><Check className="w-6 h-6" /></span>
            <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight">Send your order</h1>
            <p className="mt-2 text-sm text-[#657166]">Reference: <strong>{order.orderRef}</strong></p>
            <p className="mt-3 text-sm text-[#425748]">Open WhatsApp and press Send to confirm payment and delivery.</p>
          </div>
          <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick(order.orderRef)} className="mt-5 flex min-h-12 items-center justify-center gap-2 w-full rounded-xl px-4 py-3 bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-sm">
            <MessageCircle className="w-5 h-5" /> Open WhatsApp
          </a>
          <button type="button" onClick={copyMessage} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#E1E8DF] text-sm font-semibold text-[#28513C]">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}{copied ? 'Message copied' : 'Copy order message'}
          </button>
          <div className="mt-6 border-y border-[#E1E8DF] py-4 space-y-3">
            <h2 className="text-sm font-semibold">Order summary</h2>
            {order.items.map(item => <div key={item.productId} className="flex items-start justify-between gap-3 text-sm"><span className="text-[#425748]">{item.productName} × {item.quantity}</span><span className="shrink-0 font-semibold">{formatGhs(item.lineTotal)}</span></div>)}
            <div className="flex items-start justify-between gap-3 text-sm pt-3 border-t border-[#E1E8DF]"><span>Delivery</span><span className="text-right">{order.deliveryFee === null ? 'To be confirmed' : formatGhs(order.deliveryFee)}</span></div>
            <div className="flex items-center justify-between gap-3 font-extrabold text-base"><span>{order.deliveryFee === null ? 'Subtotal (excl. delivery)' : 'Total'}</span><span className="shrink-0">{formatGhs(order.total)}</span></div>
          </div>
          <details className="group mt-4">
            <summary className="list-none flex justify-between items-center gap-2 text-sm font-semibold text-[#28513C] cursor-pointer">Delivery details <ChevronDown className="w-4 h-4 group-open:rotate-180" /></summary>
            <div className="mt-3 text-sm text-[#425748] leading-relaxed break-words">
              <p>{order.customerName} · {order.localPhone}</p><p>{order.deliveryZoneName}</p><p>{order.deliveryAddress}</p>{order.deliveryInstructions && <p>{order.deliveryInstructions}</p>}
            </div>
          </details>
          <Link href="/shop" className="mt-6 block text-center text-sm font-semibold text-[#28513C]">Continue shopping</Link>
        </div>
      </section>
    </StorefrontShell>
  );
}
