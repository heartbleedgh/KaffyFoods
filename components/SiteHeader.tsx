'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, ShoppingBag, X, LockKeyhole } from 'lucide-react';
import { useStore } from './StoreProvider';
import { SocialLinks } from './SocialLinks';
import { INITIAL_STORE_STATE } from '@/lib/seed-data';

const links = [
  { href: '/shop', label: 'Shop' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { state, bagCount, setIsBagOpen } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const menuId = useId();
  const mobileDialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => {
    if (mobileDialog.current?.open) mobileDialog.current.close();
    setMenuOpen(false);
  }, []);

  function openMenu() {
    const dialog = mobileDialog.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setMenuOpen(true);
    closeButton.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => { if (desktop.matches) closeMenu(); };
    document.body.style.overflow = 'hidden';
    desktop.addEventListener('change', closeOnDesktop);
    closeOnDesktop();
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen, closeMenu]);

  useEffect(() => {
    if (mobileDialog.current?.open) closeMenu();
  }, [pathname, closeMenu]);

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
        onClose={() => { if (!mobileDialog.current?.open) setMenuOpen(false); }}
        onCancel={event => { event.preventDefault(); closeMenu(); }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain border-0 bg-[#F8FAF5]/85 p-0 text-[#213A2D] backdrop:bg-[#213A2D]/30 backdrop:backdrop-blur-[3px] md:hidden">
        <div className="flex min-h-full flex-col">
          <div className="flex h-[68px] shrink-0 items-center justify-between gap-2 border-b border-[#E1E8DF] bg-white px-4 sm:h-[76px] sm:px-6">
            <Link href="/" onClick={closeMenu} className="flex min-w-0 items-center gap-2 text-sm font-extrabold leading-tight tracking-tight sm:gap-3 sm:text-xl">
              <Image src="/assets/kaffy-mark.webp" alt="" width={48} height={48} className="h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12" />
              <span className="min-w-0">{state.settings.businessName}</span>
            </Link>
            <button ref={closeButton} type="button" aria-label="Close menu" onClick={closeMenu} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl hover:bg-[#E8EFE7]">
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center px-5 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
            <div className="flex w-full max-w-xs flex-col items-center">
              <nav aria-label="Mobile navigation links" className="flex w-full flex-col items-center gap-2 text-center">
              {links.map(link => (
                <Link key={link.href} href={link.href} onClick={closeMenu} aria-current={isActive(link.href) ? 'page' : undefined}
                  className={`flex min-h-16 w-full items-center justify-center rounded-xl px-4 py-3 text-3xl font-bold tracking-tight transition-colors sm:text-4xl ${isActive(link.href) ? 'text-[#28513C] underline decoration-2 underline-offset-8' : 'text-[#213A2D] hover:bg-[#E8EFE7]'}`}>
                  {link.label}
                </Link>
              ))}
              <Link href="/bag" onClick={closeMenu} className="mt-5 flex min-h-12 w-full items-center justify-center gap-3 border-t border-[#CBD8CC] pt-5 text-base font-semibold hover:text-[#28513C]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                Shopping bag
                {bagCount > 0 && <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#28513C] px-1.5 text-xs text-white tabular-nums">{bagCount}</span>}
              </Link>
              </nav>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <SocialLinks variant="menu" />
                <Link href="/admin" onClick={closeMenu} aria-label="Administrator login" title="Administrator login" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#28513C] text-white transition-colors hover:bg-[#213A2D]">
                  <LockKeyhole className="h-5 w-5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
