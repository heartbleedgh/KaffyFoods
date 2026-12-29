'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { adminAuthConfigured } from '@/lib/firebase-config';
import { reviewsEnabled } from '@/lib/reviews-config';
import { type AdminAccess } from '@/lib/admin-access';
import { signInAdmin, signOutAdmin, watchAdminAccess } from '@/lib/firebase-admin-client';

function loginMessage(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found' || code === 'auth/invalid-email')
    return 'Incorrect email or password. Please try again.';
  if (code === 'auth/operation-not-allowed') return 'Email/password sign-in has not been enabled in Firebase.';
  if (code === 'auth/user-disabled') return 'This account has been disabled.';
  if (code === 'auth/too-many-requests') return 'Too many attempts. Please wait and try again.';
  if (code === 'auth/network-request-failed') return 'Unable to connect to Firebase. Check your internet connection.';
  return 'Sign-in failed. Check your Firebase configuration or try again.';
}

export function AdminAccessGate({ children }: { children: (lock: () => void) => ReactNode }) {
  const { state } = useStore();
  const [access, setAccess] = useState<AdminAccess>({ status: 'checking' });
  const [retry, setRetry] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [locking, setLocking] = useState(false);
  const [lockFailed, setLockFailed] = useState(false);

  useEffect(() => {
    if (!adminAuthConfigured) return;
    let unsubscribe: undefined | (() => void);
    try {
      unsubscribe = watchAdminAccess(next => { setAccess(next); });
    } catch {
      setAccess({ status: 'unavailable', reason: 'Firebase sign-in could not be initialized. Check the Vercel environment variables.' });
    }
    return () => unsubscribe?.();
  }, [retry]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || locking) return;
    setBusy(true);
    setLoginError('');
    try { await signInAdmin(email, password); }
    catch (error) { setLoginError(loginMessage(error)); }
    finally { setPassword(''); setBusy(false); }
  }

  async function lock() {
    setLocking(true);
    setLockFailed(false);
    setLoginError('');
    setPassword('');
    // Unmount the dashboard before sign-out finishes.
    setAccess({ status: 'checking' });
    try {
      if (reviewsEnabled) {
        try {
          const { logoutReviewManager } = await import('@/lib/firebase-reviews');
          await logoutReviewManager();
        } finally {
          await signOutAdmin();
        }
      } else {
        await signOutAdmin();
      }
      setAccess({ status: 'signed-out' });
    } catch {
      setLockFailed(true);
      setAccess({ status: 'unavailable', reason: 'Could not complete sign-out. Your dashboard is locked; please try signing out again.' });
    } finally { setLocking(false); }
  }

  if (adminAuthConfigured && access.status === 'ready' && !locking && !lockFailed) return <>{children(() => { void lock(); })}</>;

  return (
    <main className="min-h-screen bg-[#FBFCF8] text-[#213A2D] flex flex-col items-center justify-center p-4 sm:p-8">
      <section className="w-full max-w-md rounded-2xl bg-white border border-[#E1E8DF] p-5 sm:p-8 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#657166] hover:text-[#28513C]"><ArrowLeft className="w-4 h-4" /> Back to shop</Link>
          <div className="bg-[#E8EFE7] p-2.5 rounded-full text-[#28513C]"><Lock aria-hidden="true" className="w-5 h-5" /></div>
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl leading-tight font-extrabold tracking-tight">{state.settings.businessName}</h1>
          <p className="mt-2 text-sm text-[#657166]">Administrator sign-in</p>
        </div>
        {!adminAuthConfigured ? <div role="alert" className="rounded-xl bg-[#F0F4ED] px-4 py-4 space-y-2">
          <h2 className="font-semibold text-sm">Firebase setup required</h2>
          <p className="text-sm text-[#425748]">The administrator portal is locked until Firebase Authentication is configured in Vercel. Cloud Storage is not required.</p>
        </div> : locking || access.status === 'checking' ? (
          <p role="status" className="py-4 text-sm text-[#657166]">{locking ? 'Signing out…' : 'Checking administrator access…'}</p>
        ) : lockFailed ? (
          <div className="space-y-4">
            <p role="alert" className="rounded-xl bg-[#F0F4ED] p-4 text-sm">Could not complete sign-out. The dashboard is locked.</p>
            <button type="button" onClick={() => void lock()} className="min-h-11 w-full rounded-xl bg-[#28513C] text-white text-sm font-semibold">Try signing out again</button>
          </div>
        ) : access.status === 'denied' ? (
          <div className="space-y-4">
            <p role="alert" className="rounded-xl bg-[#F0F4ED] p-4 text-sm">This account is not an enabled administrator. Contact the owner or sign in using the approved Firebase account.</p>
            <button type="button" onClick={() => void lock()} className="min-h-11 w-full rounded-xl bg-[#28513C] text-white text-sm font-semibold">Sign out</button>
          </div>
        ) : access.status === 'unavailable' ? (
          <div className="space-y-4">
            <p role="alert" className="rounded-xl bg-[#F0F4ED] p-4 text-sm">{access.reason}</p>
            <button type="button" onClick={() => { setAccess({ status: 'checking' }); setRetry(v => v + 1); }} className="min-h-11 w-full rounded-xl bg-[#28513C] text-white text-sm font-semibold">Try again</button>
            <button type="button" onClick={() => void lock()} className="min-h-11 w-full rounded-xl border border-[#E1E8DF] text-[#28513C] text-sm font-semibold">Sign out</button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && <p role="alert" className="rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-800">{loginError}</p>}
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-sm font-semibold">Email</label>
              <input id="admin-email" type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className="min-h-11 w-full rounded-xl border border-[#E1E8DF] bg-[#FBFCF8] px-3.5 py-3 text-base focus:border-[#28513C] focus:outline-none focus:ring-1 focus:ring-[#28513C]" />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-sm font-semibold">Password</label>
              <input id="admin-password" type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="min-h-11 w-full rounded-xl border border-[#E1E8DF] bg-[#FBFCF8] px-3.5 py-3 text-base focus:border-[#28513C] focus:outline-none focus:ring-1 focus:ring-[#28513C]" />
            </div>
            <button type="submit" disabled={busy} className="min-h-12 w-full rounded-xl bg-[#28513C] hover:bg-[#1D3D2D] text-white text-sm font-semibold disabled:opacity-60">{busy ? 'Signing in…' : 'Sign in'}</button>
            <p className="flex items-center gap-2 text-xs text-[#657166]"><ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" /> Restricted to approved administrators.</p>
          </form>
        )}
      </section>
    </main>
  );
}
