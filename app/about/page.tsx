'use client';

import Link from 'next/link';
import { StorefrontShell } from '@/components/StorefrontShell';
import { useStore } from '@/components/StoreProvider';

export default function AboutPage() {
  const { state } = useStore();
  return (
    <StorefrontShell>
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="p-6 sm:p-10 rounded-3xl bg-[#E8EFE7]">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#213A2D]">About {state.settings.businessName}</h1>
          <p className="mt-4 text-base leading-relaxed text-[#425748]">We offer Shito, spices and food products for your everyday meals. Browse our shop, select the products you need and confirm your order on WhatsApp.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className="px-5 py-3 rounded-xl bg-[#28513C] text-white font-semibold text-sm">Shop products</Link>
            <Link href="/contact" className="px-5 py-3 rounded-xl border border-[#A4B9A5] font-semibold text-sm text-[#28513C]">Contact us</Link>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
