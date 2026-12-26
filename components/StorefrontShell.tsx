'use client';

import React from 'react';
import { SiteHeader } from './SiteHeader';
import { BagDrawer } from './BagDrawer';
import { SiteFooter } from './SiteFooter';

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
      <SiteHeader />
      <BagDrawer />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
