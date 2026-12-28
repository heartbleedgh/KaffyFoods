'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Upload, LogOut, Trash2, MessageCircle, Video, ShieldCheck } from 'lucide-react';
import {
  reviewsConfigured, reviewsEnabled, validateReviewFile, imageTypes, videoTypes,
  type CustomerReview, type ReviewKind,
} from '@/lib/reviews-config';
import { ReviewMedia } from '@/components/reviews/ReviewMedia';
import {
  watchReviewManager, signInReviewManager, isReviewManager, logoutReviewManager, fetchManagedReviews,
  uploadReview, changeReviewVisibility, removeReview, updateReviewCaption,
} from '@/lib/firebase-reviews';

function readableError(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (code === 'permission-denied' || code === 'storage/unauthorized') return 'Your review account does not have permission. Check the Firebase review rules and manager access.';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') return 'The email or password is incorrect.';
  if (code === 'auth/operation-not-allowed') return 'Enable Email/Password authentication in Firebase first.';
  if (code === 'auth/too-many-requests') return 'Too many attempts. Try again later.';
  if (code === 'storage/quota-exceeded' || code === 'storage/bucket-not-found') return 'Check the Firebase Storage bucket and storage plan.';
  return 'The request could not be completed. Please try again or check your Firebase configuration.';
}

function ReviewManager() {
  const [access, setAccess] = useState<'checking' | 'signed-out' | 'denied' | 'ready'>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [kind, setKind] = useState<ReviewKind>('whatsapp');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editCaption, setEditCaption] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  async function refresh() { setReviews(await fetchManagedReviews()); }
  useEffect(() => {
    let generation = 0;
    let alive = true;
    let unsubscribe: undefined | (() => void);
    try {
      unsubscribe = watchReviewManager(async user => {
        const version = ++generation;
        if (!alive) return;
        setAccess('checking'); setReviews([]); setPassword(''); setEditId(null);
        if (!user) { setAccess('signed-out'); return; }
        try {
          const allowed = await isReviewManager(user.uid);
          if (!alive || version !== generation) return;
          if (!allowed) { setAccess('denied'); return; }
          setAccess('ready');
          const items = await fetchManagedReviews();
          if (alive && version === generation) setReviews(items);
        } catch (failure) {
          if (!alive || version !== generation) return;
          setError(readableError(failure)); setAccess('denied');
        }
      });
    } catch (failure) {
      setError(readableError(failure)); setAccess('signed-out');
    }
    return () => { alive = false; unsubscribe?.(); };
  }, []);

  useEffect(() => {
    if (!file) { setPreviewUrl(''); return; }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setNotice(''); setBusy(true);
    try { await signInReviewManager(email, password); }
    catch (failure) { setError(readableError(failure)); }
    finally { setBusy(false); setPassword(''); }
  }

  async function signOut() {
    setBusy(true); setError(''); setNotice('');
    try { await logoutReviewManager(); setFile(null); setConsent(false); setCaption(''); }
    catch (failure) { setError(readableError(failure)); }
    finally { setBusy(false); }
  }

  function changeKind(next: ReviewKind) {
    setKind(next); setFile(null); setConsent(false); setError('');
    if (fileInput.current) fileInput.current.value = '';
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setNotice('');
    if (!file || !consent || busy) return;
    const validation = validateReviewFile(file, kind);
    if (validation) { setError(validation); return; }
    setBusy(true); setProgress(0);
    try {
      await uploadReview(file, kind, caption, consent, setProgress);
      setNotice('Review saved as a draft. Preview it, then publish when ready.');
      setFile(null); setCaption(''); setConsent(false);
      if (fileInput.current) fileInput.current.value = '';
      await refresh();
    } catch (failure) { setError(readableError(failure)); }
    finally { setBusy(false); setProgress(null); }
  }

  async function perform(action: () => Promise<void>, message: string) {
    if (busy) return;
    setBusy(true); setError(''); setNotice('');
    try { await action(); setNotice(message); await refresh(); }
    catch (failure) { setError(readableError(failure)); await refresh().catch(() => undefined); }
    finally { setBusy(false); }
  }

  const feedback = <>
    {error && <p role="alert" className="p-3 text-sm rounded-lg bg-red-50 text-red-800 border border-red-200 break-words">{error}</p>}
    {notice && <p role="status" className="p-3 text-sm rounded-lg bg-green-50 text-green-800 border border-green-200">{notice}</p>}
  </>;
  const inputClass = 'w-full rounded-lg px-3 py-3 bg-[#FAF9F6] border border-[#E5E1D8] text-base sm:text-sm focus:outline-none focus:border-[#28513C]';
  const buttonClass = 'inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 rounded-lg bg-[#28513C] text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed';
  if (access === 'checking') return <p role="status" className="text-sm text-stone-600">Checking review manager access…</p>;
  if (access === 'signed-out') return (
    <form onSubmit={signIn} className="max-w-md rounded-xl bg-white border border-[#E5E1D8] p-5 space-y-4">
      <div className="flex items-center gap-2 text-[#28513C]"><ShieldCheck className="w-5 h-5" /><h3 className="font-semibold">Sign in to manage reviews</h3></div>
      <p className="text-sm text-stone-600">Use an approved Firebase review manager account.</p>
      {feedback}
      <label className="block text-sm font-semibold">Email<input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className={inputClass + ' mt-1'} /></label>
      <label className="block text-sm font-semibold">Password<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className={inputClass + ' mt-1'} /></label>
      <button type="submit" disabled={busy} className={buttonClass + ' w-full'}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
  if (access === 'denied') return <div className="max-w-md rounded-xl border border-[#E5E1D8] bg-white p-5 space-y-3">{feedback}<p className="text-sm">This account does not have access to manage reviews. Ask the Firebase project owner to approve the account.</p><button type="button" className={buttonClass} disabled={busy} onClick={signOut}>Sign out</button></div>;
  return <div className="space-y-6">
    <div className="flex justify-end"><button onClick={signOut} disabled={busy} type="button" className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#E5E1D8] text-sm font-medium bg-white"><LogOut className="w-4 h-4" /> Sign out of reviews</button></div>
    {feedback}
    <form onSubmit={submit} className="bg-white border border-[#E5E1D8] rounded-xl p-4 sm:p-6 space-y-4 max-w-2xl">
      <h3 className="font-semibold text-lg">Add a review</h3>
      <fieldset disabled={busy} className="space-y-4">
        <legend className="sr-only">Upload details</legend>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" aria-pressed={kind === 'whatsapp'} onClick={() => changeKind('whatsapp')} className={'rounded-lg border p-3 text-sm font-semibold flex items-center justify-center gap-2 ' + (kind === 'whatsapp' ? 'bg-[#E8EFE7] border-[#28513C] text-[#28513C]' : 'border-[#E5E1D8]')}><MessageCircle className="w-4 h-4 shrink-0" /> WhatsApp screenshot</button>
          <button type="button" aria-pressed={kind === 'video'} onClick={() => changeKind('video')} className={'rounded-lg border p-3 text-sm font-semibold flex items-center justify-center gap-2 ' + (kind === 'video' ? 'bg-[#E8EFE7] border-[#28513C] text-[#28513C]' : 'border-[#E5E1D8]')}><Video className="w-4 h-4 shrink-0" /> Customer video</button>
        </div>
        <label className="block rounded-lg border border-dashed border-[#B8C9B8] p-4 text-sm font-semibold text-[#28513C] cursor-pointer">
          <span className="flex gap-2 items-center"><Upload className="w-5 h-5" /> Choose {kind === 'video' ? 'video' : 'screenshot'}</span>
          <p className="text-xs text-stone-500 mt-1 mb-3">{kind === 'video' ? 'MP4 or WebM • Up to 50 MB' : 'JPG, PNG or WebP • Up to 8 MB'}</p>
          <input ref={fileInput} type="file" required accept={(kind === 'video' ? videoTypes : imageTypes).join(',')} onChange={event => {
            setError(''); setConsent(false);
            const chosen = event.target.files?.[0];
            if (!chosen) { setFile(null); return; }
            const invalid = validateReviewFile(chosen, kind);
            if (invalid) { setError(invalid); setFile(null); event.target.value = ''; return; }
            setFile(chosen);
          }} className="block w-full text-xs file:mr-3 file:rounded-lg file:bg-[#E8EFE7] file:text-[#28513C] file:border-0 file:px-3 file:py-2" />
        </label>
        {previewUrl && <div className="bg-[#FAF9F6] rounded-lg p-2">
          {kind === 'video' ? <video src={previewUrl} controls playsInline preload="metadata" className="w-full max-h-64 rounded-lg bg-black" /> :
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Screenshot preview" className="max-h-64 w-full object-contain rounded-lg" />}
        </div>}
        <label className="block text-sm font-semibold">Caption (optional)<input value={caption} onChange={e => setCaption(e.target.value)} maxLength={120} placeholder="Short context for the review" className={inputClass + ' mt-1'} /></label>
        <label className="flex gap-2 items-start text-sm text-stone-700"><input type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#28513C] shrink-0" /> I have permission to share this review and have removed private details such as phone numbers and addresses.</label>
        <button type="submit" disabled={!file || !consent || busy} className={buttonClass + ' w-full sm:w-auto'}>{progress === null ? 'Save as draft' : 'Uploading ' + progress + '%'}</button>
        {progress !== null && <progress value={progress} max={100} className="w-full accent-[#28513C]" aria-label="Upload progress" />}
      </fieldset>
    </form>
    <section aria-label="Manage reviews" className="space-y-3">
      <h3 className="text-lg font-semibold">Reviews ({reviews.length})</h3>
      {!reviews.length && <p className="text-sm text-stone-600 bg-white rounded-lg p-4 border border-[#E5E1D8]">No reviews uploaded yet.</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {reviews.map(review => <article key={review.id} className="bg-white border border-[#E5E1D8] rounded-xl p-4 space-y-3 flex flex-col">
          <div className="flex items-center justify-between gap-2"><h4 className="text-sm font-semibold">{review.kind === 'video' ? 'Customer video' : 'WhatsApp screenshot'}</h4><span className={'text-xs font-semibold px-2 py-1 rounded-md ' + (review.published ? 'bg-green-50 text-green-800' : 'bg-stone-100 text-stone-600')}>{review.published ? 'Published' : 'Draft'}</span></div>
          {editId === review.id ? <div className="space-y-2">
            <input aria-label="Review caption" value={editCaption} maxLength={120} onChange={e => setEditCaption(e.target.value)} className={inputClass} />
            <div className="flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={() => perform(async () => { await updateReviewCaption(review.id, editCaption); setEditId(null); }, 'Caption updated.')} className={buttonClass}>Save</button><button type="button" onClick={() => setEditId(null)} disabled={busy} className="px-3 py-2 rounded-lg border text-sm">Cancel</button></div>
          </div> : <div className="flex justify-between items-start gap-2"><p className="text-sm text-stone-600 break-words min-w-0">{review.caption || 'No caption'}</p><button type="button" disabled={busy} onClick={() => { setEditId(review.id); setEditCaption(review.caption); }} className="shrink-0 text-sm font-medium text-[#28513C]">Edit</button></div>}
          <div className="mt-auto"><ReviewMedia review={review} preview /></div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => perform(() => changeReviewVisibility(review, !review.published), review.published ? 'Review hidden from the website.' : 'Review published.')} className={buttonClass + ' flex-1'}>{review.published ? 'Unpublish' : 'Publish'}</button>
            <button type="button" disabled={busy} onClick={() => { if (window.confirm('Delete this review and its uploaded media? This cannot be undone.')) void perform(() => removeReview(review), 'Review deleted.'); }} className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3 border border-red-200 text-red-800 rounded-lg text-sm font-semibold disabled:opacity-50"><Trash2 className="w-4 h-4" /> Delete</button>
          </div>
        </article>)}
      </div>
    </section>
  </div>;
}

export default function AdminReviewsTab() {
  return <section className="space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="font-display text-2xl font-bold text-[#1C1917]">Customer reviews</h2><p className="mt-1 text-sm text-stone-600">Upload WhatsApp screenshots and customer videos, then publish the reviews customers should see.</p></div>
      <Link href="/reviews" target="_blank" rel="noopener" className="rounded-lg border border-[#E5E1D8] bg-white px-4 py-2.5 text-sm font-semibold text-[#28513C]">View public page ↗</Link>
    </div>
    {reviewsEnabled ? <ReviewManager /> : <div className="bg-white border border-[#E5E1D8] rounded-xl p-5 max-w-2xl space-y-2"><h3 className="font-semibold">Reviews setup required</h3>
      <p className="text-sm text-stone-600">{reviewsConfigured ? 'Firebase configuration detected. Enable the review manager account and deploy the review security rules before turning on uploads.' : 'Connect Firebase Authentication, Firestore and Storage to enable shared review uploads.'}</p>
      <p className="text-xs text-stone-500">Developer setup: see docs/reviews-setup.md. Reviews stay hidden on the storefront until the feature is enabled and a review is published.</p>
    </div>}
  </section>;
}
