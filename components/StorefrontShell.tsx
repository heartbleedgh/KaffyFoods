'use client';

import React from 'react';
import { SiteHeader } from './SiteHeader';
import { BagDrawer } from './BagDrawer';
import { SiteFooter } from './SiteFooter';

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="storefront min-h-screen flex flex-col bg-[#FBFCF8] text-[#213A2D]">
      <SiteHeader />
      <BagDrawer />
      <main className="flex-1 min-w-0">{children}</main>
      <SiteFooter />
    </div>
  );
}
