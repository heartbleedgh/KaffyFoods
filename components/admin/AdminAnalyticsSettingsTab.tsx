'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { formatGhs } from '@/lib/store-logic';
import { useStore } from '@/components/StoreProvider';
import { SocialLinksPanel } from './SocialLinksPanel';
import type { SiteSettings } from '@/lib/types';

export function AdminAnalyticsTab() {
  const { state } = useStore();

  const funnel = useMemo(() => {
    const counts = {
      PageView: 0,
      ViewContent: 0,
      AddToCart: 0,
      InitiateCheckout: 0,
      Lead: 0,
      WhatsAppClick: 0,
      Purchase: 0,
    };
    for (const evt of state.conversionEvents) {
      counts[evt.eventName] = (counts[evt.eventName] || 0) + 1;
    }
    return counts;
  }, [state.conversionEvents]);

  const revenueBySource = useMemo(() => {
    const map = new Map<string, { orders: number; paidRevenue: number }>();
    for (const order of state.orders) {
      const src = order.attribution.utmSource || 'direct';
      const entry = map.get(src) || { orders: 0, paidRevenue: 0 };
      entry.orders += 1;
      entry.paidRevenue += order.amountPaid;
      map.set(src, entry);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].paidRevenue - a[1].paidRevenue);
  }, [state.orders]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#1C1917]">
          Advertising Attribution & Event Log
        </h2>
        <p className="text-sm text-stone-500">
          Local conversion event preview (Purchase fires once only after admin confirms payment).
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {Object.entries(funnel).map(([name, count]) => (
          <div key={name} className="bg-white border border-[#E5E1D8] rounded-xl p-4">
            <p className="text-[11px] font-medium text-stone-500 truncate">{name}</p>
            <p className="mt-1 text-xl font-mono-tabular font-bold text-[#1C1917]">{count}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#E5E1D8] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E1D8]">
            <h3 className="font-display text-base font-bold text-[#1C1917]">
              Revenue by Traffic Source
            </h3>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-[#FAF9F6] text-xs text-stone-500">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium">Source</th>
                <th className="px-4 py-2.5 text-right font-medium">Orders</th>
                <th className="px-4 py-2.5 text-right font-medium">Paid Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EFEA]">
              {revenueBySource.map(([source, data]) => (
                <tr key={source}>
                  <td className="px-4 py-3 font-medium text-[#1C1917] capitalize">{source}</td>
                  <td className="px-4 py-3 text-right font-mono-tabular">{data.orders}</td>
                  <td className="px-4 py-3 text-right font-mono-tabular font-semibold">
                    {formatGhs(data.paidRevenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E5E1D8] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E1D8]">
            <h3 className="font-display text-base font-bold text-[#1C1917]">
              Recent Conversion Events (Deduplicated Event IDs)
            </h3>
          </div>
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#FAF9F6] text-stone-500">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Event</th>
                  <th className="px-4 py-2 text-left font-medium">Event ID</th>
                  <th className="px-4 py-2 text-left font-medium">Source</th>
                  <th className="px-4 py-2 text-right font-medium">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EFEA]">
                {state.conversionEvents.slice(0, 20).map((evt) => (
                  <tr key={evt.id}>
                    <td className="px-4 py-2.5 font-semibold text-[#1C1917]">{evt.eventName}</td>
                    <td className="px-4 py-2.5 font-mono-tabular text-stone-500">{evt.eventId}</td>
                    <td className="px-4 py-2.5 text-stone-600">{evt.source}</td>
                    <td className="px-4 py-2.5 text-right font-mono-tabular">
                      {evt.value ? formatGhs(evt.value) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminSettingsTab() {
  const { state, updateSettings, resetDemoData } = useStore();
  const [form, setForm] = useState<SiteSettings>(state.settings);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1C1917]">
            Website Settings
          </h2>
          <p className="text-sm text-stone-500">
            Configure storefront messaging and order thresholds.
          </p>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#E5E1D8] bg-white rounded-lg hover:bg-[#F1EFEA] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      <SocialLinksPanel />

      {saved && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>Storefront settings saved locally.</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-4 text-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Business Name</label>
            <input
              type="text"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Official WhatsApp order number</label>
            <input
              type="text"
              value={form.whatsappNumber}
              readOnly
              className="w-full px-3 py-2 bg-stone-100 border border-[#E5E1D8] rounded-lg font-mono-tabular"
            />
            <p className="text-xs text-stone-500">Managed centrally so all customers use the same number.</p>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Public order phone</label>
            <input
              type="text"
              value={form.phoneDisplay}
              readOnly
              className="w-full px-3 py-2 bg-stone-100 border border-[#E5E1D8] rounded-lg"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold">Announcement Bar Text</label>
          <input
            type="text"
            value={form.announcementBar}
            onChange={(e) => setForm({ ...form, announcementBar: e.target.value })}
            className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
          />
          <label className="inline-flex items-center gap-2 text-xs text-stone-600 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={form.announcementEnabled}
              onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })}
            />
            <span>Show announcement bar on storefront</span>
          </label>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold">Hero Headline</label>
          <input
            type="text"
            value={form.heroHeadline}
            onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
            className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Minimum Order (GHS)</label>
            <input
              type="number"
              min={0}
              value={form.minimumOrderGhs}
              onChange={(e) =>
                setForm({ ...form, minimumOrderGhs: Number(e.target.value) })
              }
              className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg font-mono-tabular"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              Free Delivery Threshold (GHS, optional)
            </label>
            <input
              type="number"
              min={0}
              value={form.freeDeliveryThresholdGhs ?? ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  freeDeliveryThresholdGhs: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg font-mono-tabular"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 bg-[#1C1917] hover:bg-[#B91C1C] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
        >
          Save Settings
        </button>
      </form>
    </div>
  );
}
