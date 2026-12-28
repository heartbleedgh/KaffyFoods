'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { reviewsEnabled } from '@/lib/reviews-config';

export function ReviewTeaser() {
  const anchor = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!reviewsEnabled || !anchor.current) return;
    let active = true;
    const check = async () => {
      try {
        const { hasPublishedReviews } = await import('@/lib/firebase-reviews');
        const available = await hasPublishedReviews();
        if (active) setVisible(available);
      } catch { /* A review outage must never block shopping. */ }
    };
    if (!('IntersectionObserver' in window)) { void check(); return () => { active = false; }; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        void check();
      }
    }, { rootMargin: '160px' });
    observer.observe(anchor.current);
    return () => { active = false; observer.disconnect(); };
  }, []);
  if (!reviewsEnabled) return null;
  return <div ref={anchor} className="min-h-px">
    {visible && (
      <section aria-label="Customer reviews" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-6">
        <Link href="/reviews" className="group flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 sm:px-5 py-4 border border-[#E1E8DF] bg-white hover:border-[#A4B9A5]">
          <div className="flex items-center gap-3">
            <div className="rounded-full p-2.5 bg-[#E8EFE7] text-[#28513C]"><MessageCircle className="w-5 h-5" aria-hidden="true" /></div>
            <div><h2 className="text-base font-bold text-[#213A2D]">Customer reviews</h2><p className="text-xs sm:text-sm text-[#657166]">WhatsApp feedback and customer videos</p></div>
          </div>
          <span className="ml-auto flex items-center gap-1.5 text-sm font-semibold text-[#28513C]">View reviews <ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
        </Link>
      </section>
    )}
  </div>;
}
