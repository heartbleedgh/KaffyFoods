'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, MessageCircle, Video } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { ReviewMedia } from '@/components/reviews/ReviewMedia';
import { reviewsEnabled, type CustomerReview } from '@/lib/reviews-config';
import type { ReviewsCursor } from '@/lib/firebase-reviews';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [loading, setLoading] = useState(reviewsEnabled);
  const [error, setError] = useState(false);
  const [more, setMore] = useState(false);
  const cursor = useRef<ReviewsCursor | undefined>(undefined);
  const request = useRef(0);
  useEffect(() => {
    if (!reviewsEnabled) return;
    const id = ++request.current;
    (async () => {
      try {
        const { fetchPublishedReviews } = await import('@/lib/firebase-reviews');
        const result = await fetchPublishedReviews();
        if (request.current !== id) return;
        setReviews(result.reviews); cursor.current = result.cursor; setMore(result.more);
      } catch { if (request.current === id) setError(true); }
      finally { if (request.current === id) setLoading(false); }
    })();
    return () => { ++request.current; };
  }, []);
  async function loadMore() {
    setLoading(true); setError(false);
    try {
      const { fetchPublishedReviews } = await import('@/lib/firebase-reviews');
      const result = await fetchPublishedReviews(cursor.current);
      setReviews(old => [...old, ...result.reviews.filter(review => !old.some(item => item.id === review.id))]);
      cursor.current = result.cursor; setMore(result.more);
    } catch { setError(true); }
    finally { setLoading(false); }
  }
  return <StorefrontShell>
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-12">
      <Link href="/shop" className="inline-flex items-center gap-2 text-sm font-semibold text-[#28513C] mb-5"><ArrowLeft className="w-4 h-4" /> Back to shop</Link>
      <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#213A2D]">Customer reviews</h1>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
        {reviews.map(review => (
          <article key={review.id} className="border border-[#E1E8DF] rounded-xl bg-white p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-[#28513C] text-sm font-semibold">
              {review.kind === 'video' ? <Video className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
              {review.kind === 'video' ? 'Customer video' : 'WhatsApp feedback'}
            </div>
            {review.caption && <p className="text-sm text-[#425748] break-words">{review.caption}</p>}
            <div className="mt-auto"><ReviewMedia review={review} /></div>
          </article>
        ))}
      </div>
      {loading && <p role="status" className="py-6 text-sm text-[#657166]">Loading reviews…</p>}
      {error && <p role="alert" className="py-6 text-sm text-[#657166]">Reviews are temporarily unavailable. You can continue shopping.</p>}
      {!loading && !error && !reviews.length && <p className="py-6 text-sm text-[#657166]">Customer feedback will appear here when available.</p>}
      {more && !loading && <button type="button" onClick={loadMore} className="mt-5 border border-[#E1E8DF] rounded-xl px-5 py-3 text-sm font-semibold bg-white text-[#28513C]">Load more reviews</button>}
      <div className="mt-8"><Link href="/shop" className="inline-flex items-center justify-center rounded-xl px-5 py-3 bg-[#28513C] text-white text-sm font-semibold">Continue shopping</Link></div>
    </section>
  </StorefrontShell>;
}
