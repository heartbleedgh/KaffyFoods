'use client';

import { useEffect, useRef, useState } from 'react';
import { ImageIcon, Play, X } from 'lucide-react';
import type { CustomerReview } from '@/lib/reviews-config';

/** Media is fetched only after a deliberate tap. No automatic video playback. */
export function ReviewMedia({ review, preview = false }: { review: CustomerReview; preview?: boolean }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [error, setError] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const label = review.kind === 'whatsapp' ? 'WhatsApp review' : 'Customer video';
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    let active = true;
    (async () => {
      try {
        const { getReviewMediaUrl } = await import('@/lib/firebase-reviews');
        const result = await getReviewMediaUrl(review.id);
        if (active) setUrl(result);
      } catch { if (active) setError(true); }
    })();
    return () => { active = false; dialog.close(); };
  }, [open, review.id]);
  function show() { setUrl(''); setError(false); setOpen(true); }
  const Icon = review.kind === 'video' ? Play : ImageIcon;
  return <>
    <button type="button" onClick={show} aria-label={(preview ? 'Preview ' : 'View ') + label + (review.caption ? ': ' + review.caption : '')}
      className="flex w-full items-center justify-center gap-2 min-h-11 bg-[#E8EFE7] text-[#28513C] font-semibold rounded-lg px-3 py-3 text-sm hover:bg-[#DCE8DC]">
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />{preview ? 'Preview' : review.kind === 'video' ? 'Watch video' : 'Read WhatsApp review'}
    </button>
    {open && <dialog ref={dialogRef} onCancel={() => setOpen(false)} onClick={event => { if (event.target === dialogRef.current) setOpen(false); }}
      aria-label={label} className="fixed inset-0 m-auto w-[calc(100%-1.5rem)] max-w-2xl max-h-[90dvh] p-0 rounded-2xl border border-[#E1E8DF] bg-white text-[#213A2D] backdrop:bg-black/60 overflow-y-auto">
      <div className="p-3 sm:p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-semibold text-sm sm:text-base">{label}</h2>
          <button type="button" aria-label="Close review" onClick={() => setOpen(false)} className="w-11 h-11 rounded-full bg-[#E8EFE7] flex items-center justify-center"><X className="w-5 h-5" /></button>
        </div>
        {error ? <p role="alert" className="p-6 text-sm text-stone-600 text-center">This review is unavailable right now.</p> : !url ? <p role="status" className="py-12 text-sm text-stone-600 text-center">Loading review…</p> : review.kind === 'video' ? (
          <video controls playsInline preload="metadata" src={url} onError={() => setError(true)} className="w-full max-h-[68dvh] bg-black rounded-lg" />
        ) : (
          // Firebase media is user-uploaded; do not reproxy through image optimization.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={review.caption || 'Customer feedback shared via WhatsApp'} onError={() => setError(true)} className="w-full max-h-[68dvh] object-contain rounded-lg" />
        )}
        {review.caption && <p className="mt-3 text-sm text-[#425748] break-words">{review.caption}</p>}
      </div>
    </dialog>}
  </>;
}
