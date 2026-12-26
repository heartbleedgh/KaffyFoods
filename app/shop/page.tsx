'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/components/StoreProvider';
import { getEffectivePrice } from '@/lib/store-logic';

export default function ShopPage() {
  const { state, trackConversion } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    trackConversion('PageView');
  }, [trackConversion]);

  const categories = state.categories
    .filter((c) => c.enabled)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const categoryNameMap = new Map(categories.map((c) => [c.slug, c.name]));

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return state.products
      .filter((p) => p.status === 'published')
      .filter((p) => selectedCategory === 'all' || p.categorySlug === selectedCategory)
      .filter((p) => !inStockOnly || p.inStock)
      .filter(
        (p) =>
          !query ||
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.ingredients.toLowerCase().includes(query)
      )
      .sort((a, b) => {
        if (sortBy === 'price-asc') return getEffectivePrice(a) - getEffectivePrice(b);
        if (sortBy === 'price-desc') return getEffectivePrice(b) - getEffectivePrice(a);
        return a.displayOrder - b.displayOrder;
      });
  }, [inStockOnly, searchQuery, selectedCategory, sortBy, state.products]);

  return (
    <StorefrontShell>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="border-b border-[#E5E1D8] pb-8 mb-8">
          <p className="text-xs font-medium text-[#B91C1C] mb-1">Full Catalogue</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1C1917]">
            Shito, Spices & Food Products
          </h1>
          <p className="mt-2 text-sm sm:text-base text-stone-600 max-w-2xl">
            Add multiple jars, rubs, and pantry staples to your bag. Delivery fees are calculated by area at checkout before confirming on WhatsApp.
          </p>
        </div>

        {/* Filter & Search Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div
            role="tablist"
            aria-label="Filter by category"
            className="flex items-center gap-1 p-1 bg-[#F1EFEA] rounded-lg overflow-x-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-white text-[#1C1917] shadow-sm'
                  : 'text-stone-600 hover:text-[#1C1917]'
              }`}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-white text-[#1C1917] shadow-sm'
                    : 'text-stone-600 hover:text-[#1C1917]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shito, suya, ginger..."
                aria-label="Search products"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort products"
              className="px-3 py-2 text-sm bg-white border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
            >
              <option value="featured">Featured order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer px-2">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-stone-300 text-[#B91C1C] focus:ring-[#B91C1C]"
              />
              <span>In stock only</span>
            </label>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#E5E1D8] rounded-xl py-16 px-6 text-center space-y-3">
            <p className="font-display text-xl font-bold text-[#1C1917]">
              No matching products found
            </p>
            <p className="text-sm text-stone-500">
              Try clearing your search or switching back to All Products.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setInStockOnly(false);
              }}
              className="px-4 py-2 text-xs font-semibold bg-[#1C1917] text-white rounded-lg hover:bg-[#B91C1C] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                categoryName={categoryNameMap.get(product.categorySlug)}
              />
            ))}
          </div>
        )}
      </section>
    </StorefrontShell>
  );
}
