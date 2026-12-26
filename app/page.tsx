'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { motion } from 'motion/react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { ProductCard } from '@/components/ProductCard';
import { ProductArtwork } from '@/components/ProductArtwork';
import { useStore } from '@/components/StoreProvider';

const TESTIMONIALS = [
  {
    name: 'Abena Mensah',
    role: 'Home Cook & Weekly Subscriber',
    location: 'East Legon, Accra',
    quote:
      'I used to spend hours frying shito every month. Switching to Kaffy Medium jars saved my weekends—the shrimp and herring depth tastes homemade and stays fresh.',
  },
  {
    name: 'Kwame Boateng',
    role: 'Event Planner',
    location: 'Cantonments, Accra',
    quote:
      'Ordered 10 Large jars and suya spice for a family reunion. Delivery arrived in 3 hours after confirming on WhatsApp, with zero oil leaks.',
  },
  {
    name: 'Esi Hammond',
    role: 'Repeat Customer',
    location: 'Tema Community 11',
    quote:
      'No long account forms—just picked my jars, checked the Tema delivery fee upfront, and confirmed payment on WhatsApp in two minutes.',
  },
];

export default function HomePage() {
  const { state, trackConversion } = useStore();

  useEffect(() => {
    trackConversion('PageView');
  }, [trackConversion]);

  const publishedProducts = state.products
    .filter((p) => p.status === 'published')
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const shitoSizes = publishedProducts.filter((p) => p.categorySlug === 'shito').slice(0, 3);
  const categories = state.categories
    .filter((c) => c.enabled)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const categoryNameMap = new Map(categories.map((c) => [c.slug, c.name]));

  return (
    <StorefrontShell>
      {/* Section 1: Hero */}
      <section className="border-b border-[#E5E1D8] bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <p className="text-xs font-medium tracking-wide text-stone-500">
              Accra Kitchen · Small-Batch Ghanaian Pantry · WhatsApp Ordering
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-[#1C1917] leading-[1.08] [text-wrap:balance]">
              {state.settings.heroHeadline}
            </h1>

            <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl">
              {state.settings.heroSubheading}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/category/shito"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#D6D0C4] bg-white hover:bg-[#F1EFEA] text-[#1C1917] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Compare Shito Sizes</span>
              </Link>
            </div>

            <div className="pt-4 border-t border-[#E5E1D8] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-stone-600">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#B91C1C] shrink-0" />
                <span>No account needed</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#B91C1C] shrink-0" />
                <span>Same-day Accra dispatch</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#B91C1C] shrink-0" />
                <span>Confirm on WhatsApp</span>
              </div>
            </div>
          </motion.div>

          {/* Hero Trio Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-6 bg-[#1C1917] rounded-2xl p-6 sm:p-8 flex flex-col justify-between text-white relative overflow-hidden"
          >
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span>Signature Trio · 220g · 450g · 900g</span>
              <span className="font-mono-tabular text-amber-400">Freshly Bottled</span>
            </div>

            <div className="grid grid-cols-3 gap-3 my-6 items-end">
              {shitoSizes.map((jar) => (
                <Link
                  key={jar.id}
                  href={`/product/${jar.slug}`}
                  className="group block rounded-xl overflow-hidden border border-stone-800 bg-[#FAF9F6] transition-transform hover:-translate-y-1"
                >
                  <ProductArtwork
                    variant={jar.visualVariant}
                    name={jar.name}
                    weightLabel={jar.weightLabel}
                    compact
                    className="h-36 sm:h-52"
                  />
                  <div className="p-2.5 bg-white border-t border-stone-200 text-center">
                    <p className="text-xs font-semibold text-[#1C1917] truncate">
                      {jar.name.replace('Kaffy Shito – ', '')}
                    </p>
                    <p className="text-xs font-mono-tabular font-bold text-[#B91C1C]">
                      GHS {jar.discountPrice ?? jar.price}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 pt-4 border-t border-stone-800 text-xs text-stone-300">
              <span>Prepared with sun-dried shrimp, herring & Ghanaian red chilies</span>
              <Link
                href="/shop"
                className="text-white font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                Full Catalogue →
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Featured Three Shito Sizes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#B91C1C] mb-1">
              Our Signature Black Pepper Sauce
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917]">
              Three Shito Jar Sizes
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-[#1C1917] hover:text-[#B91C1C] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>View all {publishedProducts.length} products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {shitoSizes.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={categoryNameMap.get(product.categorySlug)}
            />
          ))}
        </div>
      </section>

      {/* Section 3: Shop by Category */}
      <section className="bg-[#F1EFEA] border-y border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="mb-8">
            <p className="text-xs font-medium text-stone-500 mb-1">Curated Pantry</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917]">
              Shop by Category
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const count = publishedProducts.filter((p) => p.categorySlug === cat.slug).length;
              return (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="group bg-white border border-[#E5E1D8] rounded-xl p-6 flex flex-col justify-between gap-4 hover:border-[#1C1917] transition-colors"
                >
                  <div>
                    <p className="text-xs text-stone-500 font-mono-tabular">
                      {count} {count === 1 ? 'Product' : 'Products'}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#1C1917] mt-1 group-hover:text-[#B91C1C] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-stone-600 mt-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1917]">
                    <span>Explore {cat.name}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Craftsmanship & Customer Proof */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-medium text-[#B91C1C]">Craft & Food Safety</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1917] [text-wrap:balance]">
              Prepared in small batches for honest Ghanaian flavour
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Every jar of Kaffy Shito is simmered slowly over controlled heat so onions caramelize cleanly without bitterness. We bottle hot into sanitized glass jars and label every allergen and shelf-life date clearly.
            </p>
            <div className="pt-2 space-y-2.5 text-sm text-stone-700">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#B91C1C] shrink-0" />
                <span>Clear ingredient & allergen disclosure on every product</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-[#B91C1C] shrink-0" />
                <span>Transparent zone-based delivery fees before checkout</span>
              </div>
            </div>
            <div className="pt-3">
              <Link
                href="/about"
                className="text-sm font-semibold text-[#1C1917] underline underline-offset-4 hover:text-[#B91C1C]"
              >
                Read our kitchen story
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="bg-white border border-[#E5E1D8] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-stone-700 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="pt-3 border-t border-[#F1EFEA]">
                  <p className="text-sm font-semibold text-[#1C1917]">{t.name}</p>
                  <p className="text-xs text-stone-500">
                    {t.role} · {t.location}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
