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
    <footer className="mt-6 bg-[#F0F4ED] border-t border-[#E1E8DF] text-[#425748]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label={settings.businessName} className="shrink-0 bg-white rounded-lg p-1.5">
              <Image src="/assets/kaffy-logo.webp" alt="Kaffy Foodz — Simply Natural" width={80} height={86} className="w-20 h-auto" />
            </Link>
            {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#28513C]"><MessageCircle className="w-4 h-4" /> WhatsApp support</a>}
          </div>
          <SocialLinks />
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium">
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/policies/delivery-returns">Delivery &amp; returns</Link>
            <Link href="/policies/privacy">Privacy</Link>
          </nav>
        </div>
        <p className="mt-5 pt-4 border-t border-[#DDE6D9] text-xs text-[#657166]">© {new Date().getFullYear()} {settings.businessName}</p>
      </div>
    </footer>
  );
}
