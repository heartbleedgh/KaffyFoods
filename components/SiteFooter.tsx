'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from './StoreProvider';

export function SiteFooter() {
  const { state } = useStore();
  const { settings } = state;

  return (
    <footer className="bg-[#1C1917] text-stone-300 border-t border-stone-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1 space-y-3">
          <p className="font-display text-xl font-bold text-white">
            {settings.businessName}
          </p>
          <p className="text-sm text-stone-400 leading-relaxed">
            Small-batch Ghanaian Shito, freshly milled spices, and pantry staples prepared in Accra. Order online and confirm directly on WhatsApp.
          </p>
          <p className="text-xs text-stone-400">{settings.location}</p>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
            Shop
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/shop" className="hover:text-white transition-colors">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/category/shito" className="hover:text-white transition-colors">
                Shito Jars
              </Link>
            </li>
            <li>
              <Link href="/category/spices" className="hover:text-white transition-colors">
                Spices & Rubs
              </Link>
            </li>
            <li>
              <Link href="/category/food-products" className="hover:text-white transition-colors">
                Food Products
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
            Customer Care
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/about" className="hover:text-white transition-colors">
                About Our Kitchen
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">
                Contact & Wholesale
              </Link>
            </li>
            <li>
              <Link href="/policies/delivery-returns" className="hover:text-white transition-colors">
                Delivery & Returns Policy
              </Link>
            </li>
            <li>
              <Link href="/policies/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
            Direct Contact
          </h3>
          <ul className="space-y-2 text-sm text-stone-300">
            <li>WhatsApp & Call: {settings.phoneDisplay}</li>
            <li>Email: {settings.email}</li>
            <li>Instagram: {settings.instagramHandle}</li>
            <li>Facebook: {settings.facebookHandle}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-400">
          <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/policies/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/policies/delivery-returns" className="hover:text-white transition-colors">
              Delivery & Returns
            </Link>
            <Link href="/admin" className="hover:text-white transition-colors">
              Owner Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
