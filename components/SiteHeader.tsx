'use client';

import { useCallback, useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, ShoppingBag, X, LogIn } from 'lucide-react';
import { useStore } from './StoreProvider';
import { SocialLinks } from './SocialLinks';
import { INITIAL_STORE_STATE } from '@/lib/seed-data';

const links = [
  { href: '/shop', label: 'Shop' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

type MenuGesture = { pointerId: number; x: number; y: number; dx: number; dy: number; moved: boolean };

export function SiteHeader() {
  const pathname = usePathname();
  const { state, bagCount, setIsBagOpen } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const menuId = useId();
  const mobileDialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const menuArea = useRef<HTMLDivElement>(null);
  const menuItems = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const gesture = useRef<MenuGesture | null>(null);
  const suppressClickUntil = useRef(0);

  const resetGesture = useCallback(() => {
    gesture.current = null;
    const items = menuItems.current;
    if (!items) return;
    items.removeAttribute('data-dragging');
    items.style.removeProperty('--menu-drag-x');
    items.style.removeProperty('--menu-drag-y');
  }, []);

  const finishClose = useCallback(() => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
    resetGesture();
    const dialog = mobileDialog.current;
    if (dialog?.open) dialog.close();
    dialog?.removeAttribute('data-phase');
    setMenuOpen(false);
  }, [resetGesture]);

  const closeMenu = useCallback(() => {
    const dialog = mobileDialog.current;
    if (!dialog?.open || dialog.dataset.phase === 'closing') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishClose();
      return;
    }
    resetGesture();
    dialog.dataset.phase = 'closing';
    // The animation-end handler normally closes the dialog. This also covers
    // browsers that skip animations, or if motion preferences change mid-exit.
    closeTimer.current = window.setTimeout(finishClose, 300);
  }, [finishClose, resetGesture]);

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
  }, []);

  function openMenu() {
    const dialog = mobileDialog.current;
    if (!dialog || dialog.open) return;
    suppressClickUntil.current = 0;
    dialog.dataset.phase = 'open';
    dialog.showModal();
    setMenuOpen(true);
    closeButton.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => { if (desktop.matches) finishClose(); };
    document.body.style.overflow = 'hidden';
    desktop.addEventListener('change', closeOnDesktop);
    closeOnDesktop();
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen, finishClose]);

  useEffect(() => {
    if (mobileDialog.current?.open) finishClose();
  }, [pathname, finishClose]);

  useEffect(() => {
    if (!menuOpen) return;
    const dialog = mobileDialog.current;
    const area = menuArea.current;
    if (!dialog || !area) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateDragAvailability = () => {
      // Short or zoomed-in screens keep native scrolling instead of drag gestures.
      const fits = dialog.scrollHeight <= dialog.clientHeight + 2;
      area.dataset.dragReady = String(fits && !reducedMotion.matches);
      if (!fits || reducedMotion.matches) resetGesture();
    };
    const resize = new ResizeObserver(updateDragAvailability);
    resize.observe(dialog);
    resize.observe(area);
    reducedMotion.addEventListener('change', updateDragAvailability);
    updateDragAvailability();
    return () => {
      resize.disconnect();
      reducedMotion.removeEventListener('change', updateDragAvailability);
      area.removeAttribute('data-drag-ready');
      resetGesture();
    };
  }, [menuOpen, resetGesture]);

  function startGesture(event: PointerEvent<HTMLDivElement>) {
    if (event.isPrimary && event.button === 0) suppressClickUntil.current = 0;
    if (!event.isPrimary || event.button !== 0 || event.currentTarget.dataset.dragReady !== 'true' || mobileDialog.current?.dataset.phase !== 'open' || (window.visualViewport?.scale ?? 1) > 1.05) return;
    gesture.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0, moved: false };
  }

  function moveGesture(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    const items = menuItems.current;
    if (!drag || drag.pointerId !== event.pointerId || !items) return;
    drag.dx = event.clientX - drag.x;
    drag.dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(drag.dx, drag.dy) < 9) return;
    drag.moved = true;
    items.dataset.dragging = 'true';
    items.style.setProperty('--menu-drag-x', `${Math.max(-14, Math.min(14, drag.dx * 0.15))}px`);
    items.style.setProperty('--menu-drag-y', `${Math.max(-38, Math.min(38, drag.dy * 0.24))}px`);
  }

  function endGesture(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const drag = gesture.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.moved) suppressClickUntil.current = performance.now() + 250;
    const dismiss = !cancelled && drag.moved && drag.dy < -100 && Math.abs(drag.dy) > Math.abs(drag.dx) * 1.3;
    resetGesture();
    if (dismiss) closeMenu();
  }

  const announcement = state.settings.announcementBar.trim();
  const showAnnouncement = state.settings.announcementEnabled && !dismissed && announcement && announcement !== INITIAL_STORE_STATE.settings.announcementBar;
  const isActive = (href: string) => href === '/shop'
    ? pathname === '/' || pathname === '/shop' || pathname?.startsWith('/category/') || pathname?.startsWith('/product/') || pathname?.startsWith('/product-preview/')
    : pathname === href;

  return (
    <>
      {showAnnouncement && (
        <div className="relative px-10 py-2 text-center text-xs sm:text-sm bg-[#E8EFE7] text-[#213A2D]">
          {announcement}
          <button onClick={() => setDismissed(true)} type="button" aria-label="Dismiss announcement" className="absolute right-2 top-1/2 -translate-y-1/2 p-2"><X className="w-4 h-4" /></button>
        </div>
      )}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E1E8DF]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-[68px] sm:h-[76px] flex items-center justify-between gap-2 sm:gap-6">
          <Link href="/" onClick={closeMenu} className="min-w-0 flex items-center gap-2 sm:gap-3 leading-tight text-[#213A2D] font-extrabold tracking-tight text-sm sm:text-xl lg:text-2xl">
            <Image src="/assets/kaffy-mark.webp" alt="" width={48} height={48} priority className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 object-contain" />
            <span className="min-w-0">{state.settings.businessName}</span>
          </Link>
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {links.map(link => (
              <Link key={link.href} href={link.href} aria-current={isActive(link.href) ? 'page' : undefined}
                className={`text-sm font-semibold transition-colors ${isActive(link.href) ? 'text-[#28513C] underline underline-offset-8 decoration-2' : 'text-[#657166] hover:text-[#28513C]'}`}>{link.label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button type="button" onClick={() => { closeMenu(); setIsBagOpen(true); }} aria-label={`Open shopping bag (${bagCount} items)`}
              className="min-h-11 hidden md:inline-flex items-center gap-2 px-3 sm:px-4 rounded-xl bg-[#E8EFE7] text-[#213A2D] font-semibold text-sm hover:bg-[#DCE8DC] cursor-pointer">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              <span className="rounded-full bg-[#28513C] text-white min-w-6 h-6 px-1.5 flex justify-center items-center text-xs tabular-nums" aria-live="polite">{bagCount}</span>
            </button>
            <button type="button" aria-label="Open menu" aria-expanded={menuOpen} aria-haspopup="dialog" aria-controls={menuId} onClick={openMenu}
              className="md:hidden min-h-11 min-w-11 flex items-center justify-center rounded-xl text-[#213A2D] hover:bg-[#E8EFE7]">
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      <dialog ref={mobileDialog} id={menuId} aria-label="Mobile navigation"
        onClose={() => { if (!mobileDialog.current?.open) finishClose(); }}
        onCancel={event => { event.preventDefault(); closeMenu(); }}
        className="kaffy-mobile-menu fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain border-0 bg-transparent p-0 text-[#213A2D] md:hidden">
        <div className="kaffy-menu-panel flex min-h-full flex-col" onAnimationEnd={event => {
          if (event.target === event.currentTarget && event.animationName === 'kaffy-menu-collapse' && mobileDialog.current?.dataset.phase === 'closing') finishClose();
        }}>
          <div className="sticky top-0 z-10 flex h-[68px] shrink-0 items-center justify-between gap-2 border-b border-[#E1E8DF] bg-white px-4 sm:h-[76px] sm:px-6">
            <Link href="/" onClick={closeMenu} className="flex min-w-0 items-center gap-2 text-sm font-extrabold leading-tight tracking-tight sm:gap-3 sm:text-xl">
              <Image src="/assets/kaffy-mark.webp" alt="" width={48} height={48} className="h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12" />
              <span className="min-w-0">{state.settings.businessName}</span>
            </Link>
            <button ref={closeButton} type="button" aria-label="Close menu" onClick={closeMenu} className="kaffy-menu-close flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-[#28513C]">
              <X className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
          <div ref={menuArea} className="kaffy-menu-area flex flex-1 items-center justify-center px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
            onPointerDown={startGesture} onPointerMove={moveGesture} onPointerUp={endGesture}
            onPointerCancel={event => endGesture(event, true)} onPointerLeave={event => { if (event.pointerType === 'mouse') endGesture(event, true); }}
            onDragStart={event => event.preventDefault()}
            onClickCapture={event => { if (event.detail > 0 && performance.now() < suppressClickUntil.current) { event.preventDefault(); event.stopPropagation(); } }}>
            <div ref={menuItems} className="kaffy-menu-items flex w-full max-w-xs flex-col items-center">
              <nav aria-label="Mobile navigation links" className="flex w-full flex-col items-center gap-1 text-center">
                {links.map(link => (
                  <Link key={link.href} href={link.href} onClick={closeMenu} aria-current={isActive(link.href) ? 'page' : undefined}
                    className="kaffy-menu-link flex min-h-[60px] w-full items-center justify-center rounded-xl px-4 py-2 text-[34px] font-semibold leading-tight tracking-[-0.045em] sm:text-[38px]">
                    <span>{link.label}</span>
                  </Link>
                ))}
                <Link href="/bag" onClick={closeMenu} className="kaffy-menu-bag mt-4 flex min-h-12 w-full items-center justify-center gap-2.5 border-t border-[#CBD8CC] pt-4 text-[15px] font-semibold">
                  <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.8} aria-hidden="true" />
                  Shopping bag
                  {bagCount > 0 && <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#28513C] px-1.5 text-xs text-white tabular-nums">{bagCount}</span>}
                </Link>
              </nav>
              <div className="kaffy-menu-socials mt-6 flex justify-center empty:hidden">
                <SocialLinks variant="menu" />
              </div>
              <div className="kaffy-menu-admin mt-5 flex flex-col items-center gap-3">
                <span className="h-px w-10 bg-[#C6D4C5]" aria-hidden="true" />
                <Link href="/admin" onClick={closeMenu} aria-label="Administrator login" title="Administrator login" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#B8CBBB] bg-white/70 text-[#28513C]">
                  <LogIn className="h-[19px] w-[19px]" strokeWidth={1.8} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
