'use client';

import React, { use, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/components/StoreProvider';

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { state, trackConversion } = useStore();

  useEffect(() => {
    trackConversion('PageView');
  }, [trackConversion]);

  const category = state.categories.find((c) => c.slug === slug && c.enabled);
  const products = state.products
    .filter((p) => p.status === 'published' && p.categorySlug === slug)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <StorefrontShell>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-[#1C1917] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to all products</span>
        </Link>

        {!category ? (
          <div className="bg-white border border-[#E5E1D8] rounded-xl p-12 text-center space-y-3">
            <h1 className="font-display text-2xl font-bold text-[#1C1917]">
              Category not found
            </h1>
            <p className="text-sm text-stone-500">
              This category may have been disabled or moved.
            </p>
            <Link
              href="/shop"
              className="inline-block px-5 py-2.5 bg-[#1C1917] text-white text-sm font-semibold rounded-lg"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-[#E5E1D8] pb-8 mb-8">
              <p className="text-xs font-medium text-[#B91C1C] mb-1">
                Category · {products.length} {products.length === 1 ? 'item' : 'items'}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1C1917]">
                {category.name}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-stone-600 max-w-2xl">
                {category.description}
              </p>
            </div>

            {products.length === 0 ? (
              <div className="bg-white border border-[#E5E1D8] rounded-xl p-12 text-center space-y-3">
                <p className="font-display text-xl font-semibold text-[#1C1917]">
                  No published products in {category.name} yet
                </p>
                <Link
                  href="/shop"
                  className="inline-block px-4 py-2 bg-[#1C1917] text-white text-xs font-semibold rounded-lg"
                >
                  View Other Categories
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    categoryName={category.name}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </StorefrontShell>
  );
}
