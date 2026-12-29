'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { StorefrontShell } from './StorefrontShell';
import { ProductCard } from './ProductCard';
import { ReviewTeaser } from './reviews/ReviewTeaser';
import { useStore } from './StoreProvider';
import { getEffectivePrice } from '@/lib/store-logic';
import { publicCategory } from '@/lib/catalog';

export function CatalogView() {
  const { state, trackConversion } = useStore();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [inStock, setInStock] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => { trackConversion('PageView'); }, [trackConversion]);

  const categories = useMemo(() => state.categories
    .filter(c => c.enabled)
    .sort((a, b) => a.displayOrder - b.displayOrder), [state.categories]);
  const products = useMemo(() => {
    const enabled = new Set(categories.map(c => c.slug));
    const search = query.trim().toLowerCase();
    return state.products
      .filter(p => p.status === 'published' && enabled.has(p.categorySlug))
      .filter(p => category === 'all' || p.categorySlug === category)
      .filter(p => !inStock || p.inStock)
      .filter(p => !search || [p.name, p.description, p.ingredients, p.weightLabel].some(v => v.toLowerCase().includes(search)))
      .sort((a, b) => sort === 'price-asc'
        ? getEffectivePrice(a) - getEffectivePrice(b)
        : sort === 'price-desc'
          ? getEffectivePrice(b) - getEffectivePrice(a)
          : a.displayOrder - b.displayOrder);
  }, [state.products, categories, category, query, sort, inStock]);

  function reset() {
    setCategory('all');
    setQuery('');
    setSort('featured');
    setInStock(false);
  }

  return (
    <StorefrontShell>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-7 sm:pt-10 pb-9 sm:pb-14">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6 sm:mb-8">
          <div>
            <h1 className="text-[1.85rem] sm:text-[2.6rem] leading-tight font-extrabold tracking-tight text-[#213A2D]">
              Shito, spices &amp; food
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#657166]">
              Shop your favourites and confirm your order on WhatsApp.
            </p>
          </div>
          <span className="text-sm text-[#657166] sr-only sm:not-sr-only" aria-live="polite">
            {products.length} {products.length === 1 ? 'product' : 'products'}
          </span>
        </div>

        <div className="mb-6 sm:mb-7">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
            <div aria-label="Filter by category" className="flex flex-wrap gap-2">
              {[{id: 'all', slug: 'all', name: 'All'}, ...categories].map(c => {
                const className = `inline-flex items-center justify-center min-h-10 px-3.5 sm:px-5 rounded-full border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${category === c.slug
                  ? 'bg-[#28513C] text-white border-[#28513C]'
                  : 'bg-white border-[#E1E8DF] text-[#425748] hover:border-[#91A997]'}`;
                const href = c.slug === 'all' ? '/' : publicCategory(c.slug) ? `/category/${c.slug}` : null;
                return href ? <a key={c.id} href={href} aria-current={category === c.slug ? 'true' : undefined}
                  onClick={event => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                    event.preventDefault();
                    setCategory(c.slug);
                  }} className={className}>{c.name}</a>
                  : <button key={c.id} type="button" aria-pressed={category === c.slug} onClick={() => setCategory(c.slug)} className={className}>{c.name}</button>;
              })}
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative flex-1 lg:w-64 min-w-0">
                <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#657166]" />
                <input type="search" aria-label="Search products" placeholder="Search products" value={query}
                  onChange={e => setQuery(e.target.value)}
                  className="w-full min-w-0 min-h-11 rounded-xl bg-white border border-[#E1E8DF] pl-10 pr-3 text-base sm:text-sm text-[#213A2D] placeholder:text-[#657166] focus:border-[#28513C] focus:outline-none" />
              </div>
              <button type="button" aria-expanded={filtersOpen} aria-controls="catalog-filters" onClick={() => setFiltersOpen(v => !v)}
                className={`shrink-0 min-h-11 px-3 rounded-xl border flex items-center gap-2 text-sm font-semibold cursor-pointer ${filtersOpen || inStock || sort !== 'featured' ? 'bg-[#E8EFE7] border-[#A4B9A5] text-[#28513C]' : 'bg-white border-[#E1E8DF] text-[#425748]'}`}>
                <SlidersHorizontal aria-hidden="true" className="w-4 h-4" /><span>Filter</span>
              </button>
            </div>
          </div>
          {filtersOpen && (
            <div id="catalog-filters" className="mt-3 rounded-xl border border-[#E1E8DF] bg-white p-3.5 flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-[#425748]">
                Sort by
                <select value={sort} onChange={e => setSort(e.target.value as typeof sort)}
                  className="rounded-lg border border-[#E1E8DF] p-2 bg-white text-[#213A2D]">
                  <option value="featured">Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-[#425748]">
                <input type="checkbox" checked={inStock} onChange={e => setInStock(e.target.checked)} className="accent-[#28513C] w-4 h-4" /> In stock only
              </label>
              <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-sm font-semibold text-[#28513C] ml-auto"><X className="w-4 h-4" /> Clear</button>
            </div>
          )}
        </div>

        {products.length ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 lg:gap-6" aria-label="Products">
            {products.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-[#E1E8DF] px-6 py-14 text-center">
            <h2 className="font-bold text-xl">No products found</h2>
            <p className="mt-2 text-sm text-[#657166]">Try another search or category.</p>
            <button type="button" onClick={reset} className="mt-5 rounded-xl bg-[#28513C] text-white px-5 py-3 text-sm font-semibold">Clear filters</button>
          </div>
        )}
      </section>
      {category === 'all' && !query.trim() && !inStock && <ReviewTeaser />}
    </StorefrontShell>
  );
}

