'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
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
  const hasShito = categories.some(c => c.slug === 'shito');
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
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 pb-9 sm:pb-14">
        <div className="mb-5 sm:mb-7 grid overflow-hidden rounded-[22px] bg-[#213A2D] md:grid-cols-[0.9fr_1.1fr]">
          <div className="relative aspect-[16/9] overflow-hidden md:order-2 md:aspect-auto md:min-h-[250px] lg:min-h-[330px]">
            <Image src="/assets/kaffy-shito-hero.webp" alt="Three jars of Kaffy Shito Ghanaian black pepper sauce in different sizes" fill priority unoptimized
              className="object-cover object-center" />
          </div>
          <div className="flex flex-col justify-center bg-[linear-gradient(130deg,#213A2D_0%,#28513C_100%)] px-4 py-4 sm:px-6 md:order-1 md:px-7 md:py-9 lg:px-10">
            <h1 className="text-[1.65rem] font-extrabold leading-[1.12] tracking-tight text-[#F8FAF3] sm:text-3xl md:text-[2.45rem] lg:text-[3.2rem]">
              Bring flavour home.
            </h1>
            <div className="mt-2 flex items-center justify-between gap-3 max-[359px]:flex-col max-[359px]:items-start max-[359px]:gap-2 md:mt-4 md:flex-col md:items-start md:gap-5">
              <p className="max-w-[26rem] text-[13px] leading-relaxed text-[#E2EBDD] sm:text-sm md:text-base">
                Ghanaian shito, spices &amp; food. Order via WhatsApp.
              </p>
              <a href={hasShito ? '/category/shito' : '#catalog-products'} onClick={event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                event.preventDefault();
                reset();
                if (hasShito) setCategory('shito');
                document.getElementById('catalog-products')?.scrollIntoView({ block: 'start' });
              }} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#DDEBC7] px-3.5 py-2 text-[13px] font-bold text-[#213A2D] transition-colors hover:bg-[#EFF5DF] focus-visible:outline-white! sm:px-5 sm:text-sm">
                {hasShito ? 'Shop shito' : 'Shop products'} <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <span className="sr-only" aria-live="polite">
          {products.length} {products.length === 1 ? 'product' : 'products'}
        </span>
        <div id="catalog-products" className="mb-5 sm:mb-7 scroll-mt-[84px] sm:scroll-mt-[92px]">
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

