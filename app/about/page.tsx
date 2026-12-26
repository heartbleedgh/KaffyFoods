'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { useStore } from '@/components/StoreProvider';

export default function AboutPage() {
  const { state } = useStore();

  return (
    <StorefrontShell>
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="space-y-4 border-b border-[#E5E1D8] pb-8">
          <p className="text-xs font-medium text-[#B91C1C]">Our Story</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1C1917]">
            Crafted for Ghanaian tables, busy weeknights & diaspora suitcases
          </h1>
          <p className="text-base text-stone-600 leading-relaxed">
            {state.settings.businessName} began in Accra with one kitchen discipline: never rush the onions, never skimp on sun-dried shrimp and smoked herring, and bottle every jar cleanly so families get dependable taste every single time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#1C1917]">
              Three Purpose-Built Jar Sizes
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Whether you need a compact 220g Small jar for hostel meals and travel, a 450g Medium jar for daily family rice and kenkey, or a 900g Large pantry jar, every size is sealed hot and labelled with clear shelf-life guidance.
            </p>
          </div>

          <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#1C1917]">
              Clean Spices & Pantry Staples
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Alongside our Shito, we mill dry suya rubs, coastal tilapia herb mixes, and 100% pure roasted Northern groundnut paste with zero artificial thickeners or hidden fillers.
            </p>
          </div>
        </div>

        <div className="bg-[#F1EFEA] border border-[#E5E1D8] rounded-xl p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#1C1917]">
            Our Kitchen Standards
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-stone-700">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#B91C1C] shrink-0" />
              <span>Sanitized glass jars & tamper-sealed lids</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#B91C1C] shrink-0" />
              <span>Full ingredient & allergen disclosure</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#B91C1C] shrink-0" />
              <span>Transparent Accra & regional delivery fees</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#B91C1C] shrink-0" />
              <span>Direct WhatsApp human support</span>
            </li>
          </ul>
          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1C1917] text-white text-sm font-semibold rounded-lg hover:bg-[#B91C1C] transition-colors"
            >
              <span>Explore the Catalogue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
