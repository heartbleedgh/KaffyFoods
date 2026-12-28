'use client';

import React from 'react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { useStore } from '@/components/StoreProvider';

export default function PrivacyPolicyPage() {
  const { state } = useStore();

  return (
    <StorefrontShell>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <header className="border-b border-[#E1E8DF] pb-6">
          <p className="text-xs font-medium text-[#B91C1C]">Legal & Data Protection</p>
          <h1 className="font-display text-3xl font-bold text-[#213A2D] mt-1">
            Privacy Policy
          </h1>
          <p className="text-xs text-stone-500 mt-2">
            Aligned with Ghana&apos;s Data Protection Act, 2012 (Act 843)
          </p>
        </header>

        <div className="space-y-4 text-sm text-stone-700 leading-relaxed">
          <p>
            {state.settings.businessName} respects your privacy and collects only the minimum personal information necessary to prepare and deliver your food orders.
          </p>
          <h2 className="font-display text-lg font-bold text-[#213A2D] pt-2">
            1. Information We Collect
          </h2>
          <p>
            When you place an order or submit an enquiry, we collect your name, Ghanaian mobile or WhatsApp phone number, delivery area, street address, and optional delivery instructions. We do not require account registration, passwords, or email addresses at checkout, and we do not silently capture incomplete checkout entries.
          </p>
          <h2 className="font-display text-lg font-bold text-[#213A2D] pt-2">
            2. How We Use Your Data
          </h2>
          <p>
            Your phone number and delivery address are used strictly to confirm your order on WhatsApp, calculate delivery fees, dispatch your parcel, and provide customer support. Advertising attribution identifiers (such as campaign tags) help us understand which announcements bring genuine enquiries.
          </p>
          <h2 className="font-display text-lg font-bold text-[#213A2D] pt-2">
            3. Your Rights Under Act 843
          </h2>
          <p>
            You may request access to, correction of, or deletion of your customer record at any time by messaging us on WhatsApp at {state.settings.phoneDisplay} or emailing {state.settings.email}.
          </p>
        </div>
      </article>
    </StorefrontShell>
  );
}
