'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useStore } from './StoreProvider';
import { MessageCircle } from 'lucide-react';
import { SocialLinks } from './SocialLinks';

export function SiteFooter() {
  const { state: { settings } } = useStore();
  const whatsapp = settings.whatsappNumber.replace(/\D/g, '');

  return (
    <footer className="mt-2 bg-[#F0F4ED] border-t border-[#E1E8DF] text-[#425748]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex flex-col gap-1.5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="flex items-center gap-2.5 sm:gap-4 lg:flex-1">
            <Link href="/" aria-label={settings.businessName} className="shrink-0 bg-white rounded-lg p-1">
              <Image src="/assets/kaffy-logo.webp" alt="Kaffy Foodz — Simply Natural" width={56} height={61} className="w-12 h-auto sm:w-14" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-x-2.5 gap-y-1 sm:gap-x-4 lg:justify-start">
              {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#28513C] sm:text-sm"><MessageCircle className="w-4 h-4 shrink-0" /> WhatsApp support</a>}
              <SocialLinks />
            </div>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-5 text-[13px] font-medium sm:text-sm">
            <Link href="/about" className="inline-flex min-h-9 items-center">About</Link>
            <Link href="/contact" className="inline-flex min-h-9 items-center">Contact</Link>
            <Link href="/policies/delivery-returns" className="inline-flex min-h-9 items-center">Delivery &amp; returns</Link>
            <Link href="/policies/privacy" className="inline-flex min-h-9 items-center">Privacy</Link>
          </nav>
        </div>
        <p className="mt-1.5 pt-2 border-t border-[#DDE6D9] text-[11px] text-center text-[#657166] sm:text-left">© {new Date().getFullYear()} {settings.businessName}</p>
      </div>
    </footer>
  );
}
