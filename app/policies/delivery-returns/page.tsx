'use client';

import React from 'react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { useStore } from '@/components/StoreProvider';
import { formatGhs } from '@/lib/store-logic';

export default function DeliveryReturnsPolicyPage() {
  const { state } = useStore();
  const zones = state.deliveryZones.filter((z) => z.enabled);

  return (
    <StorefrontShell>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <header className="border-b border-[#E5E1D8] pb-6">
          <p className="text-xs font-medium text-[#B91C1C]">Dispatch & Returns</p>
          <h1 className="font-display text-3xl font-bold text-[#1C1917] mt-1">
            Delivery & Returns Policy
          </h1>
        </header>

        <div className="space-y-4 text-sm text-stone-700 leading-relaxed">
          <h2 className="font-display text-lg font-bold text-[#1C1917]">
            1. Delivery Zones & Rates
          </h2>
          <p>
            Orders placed before 2:00pm GMT within Greater Accra are typically dispatched the same day once confirmed on WhatsApp. Regional parcels to Kumasi, Takoradi, Cape Coast, Ho, and Tamale are sent via VIP/STC parcel stations.
          </p>

          <div className="border border-[#E5E1D8] rounded-xl overflow-hidden bg-white">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#F1EFEA] text-stone-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Zone</th>
                  <th className="px-4 py-3 font-semibold">Timing</th>
                  <th className="px-4 py-3 font-semibold text-right">Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8]">
                {zones.map((z) => (
                  <tr key={z.id}>
                    <td className="px-4 py-3 font-medium text-[#1C1917]">{z.name}</td>
                    <td className="px-4 py-3 text-stone-600">{z.estimatedTime}</td>
                    <td className="px-4 py-3 text-right font-mono-tabular font-semibold">
                      {formatGhs(z.fee)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-stone-500">
            For locations outside our listed zones, delivery fees are confirmed directly on WhatsApp before dispatch—unlisted areas do not receive automatic free delivery.
          </p>

          <h2 className="font-display text-lg font-bold text-[#1C1917] pt-2">
            2. Food Safety, Damaged Jars & Returns
          </h2>
          <p>
            Because all Shito, spices, and pantry items are perishable food products, opened jars or unsealed spice tins cannot be returned. However, if a jar arrives broken, leaking, or incorrect, share a photo on WhatsApp within 24 hours of delivery for an immediate replacement or full refund.
          </p>
        </div>
      </article>
    </StorefrontShell>
  );
}
