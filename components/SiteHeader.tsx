'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, ShoppingBag, X, LockKeyhole } from 'lucide-react';
import { useStore } from './StoreProvider';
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
          <Link href="/" onClick={() => setMenuOpen(false)} className="min-w-0 flex items-center gap-2 sm:gap-3 leading-tight text-[#213A2D] font-extrabold tracking-tight text-sm sm:text-xl lg:text-2xl">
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
            <button type="button" onClick={() => { setMenuOpen(false); setIsBagOpen(true); }} aria-label={`Open shopping bag (${bagCount} items)`}
              className="min-h-11 hidden md:inline-flex items-center gap-2 px-3 sm:px-4 rounded-xl bg-[#E8EFE7] text-[#213A2D] font-semibold text-sm hover:bg-[#DCE8DC] cursor-pointer">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              <span className="rounded-full bg-[#28513C] text-white min-w-6 h-6 px-1.5 flex justify-center items-center text-xs tabular-nums" aria-live="polite">{bagCount}</span>
            </button>
            <button type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}
              className="md:hidden min-h-11 min-w-11 flex items-center justify-center rounded-xl text-[#213A2D] hover:bg-[#E8EFE7]">
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Mobile navigation" className="md:hidden px-4 pb-3 border-t border-[#E1E8DF] pt-2">
            {links.map(link => <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}
              className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold ${isActive(link.href) ? 'bg-[#E8EFE7] text-[#28513C]' : 'text-[#425748]'}`}>{link.label}</Link>)}
            <Link href="/bag" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#425748]">
              <ShoppingBag className="w-4 h-4" aria-hidden="true" /> Shopping bag
              {bagCount > 0 && <span className="ml-auto rounded-full bg-[#28513C] text-white min-w-6 h-6 px-1.5 flex justify-center items-center text-xs">{bagCount}</span>}
            </Link>
            <Link href="/admin" onClick={() => setMenuOpen(false)} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-[#657166] border-t border-[#E1E8DF] mt-1 pt-1" aria-label="Administrator login">
              <LockKeyhole className="w-4 h-4" aria-hidden="true" /> Admin login
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
