'use client';

import React, { useMemo, useState } from 'react';
import { formatGhs } from '@/lib/store-logic';
import { useStore } from '@/components/StoreProvider';

export function AdminDashboardTab({
  onJumpToTab,
}: {
  onJumpToTab: (tab: 'orders' | 'products' | 'crm') => void;
}) {
  const { state } = useStore();
  const [dateRange, setDateRange] = useState<'all' | '7d' | 'today'>('all');
  const [referenceNow] = useState(() => Date.now());

  const filteredOrders = useMemo(() => {
    return state.orders.filter((o) => {
      if (dateRange === 'all') return true;
      const t = new Date(o.createdAt).getTime();
      if (dateRange === 'today') {
        return referenceNow - t <= 24 * 60 * 60 * 1000;
      }
      return referenceNow - t <= 7 * 24 * 60 * 60 * 1000;
    });
  }, [dateRange, referenceNow, state.orders]);

  const metrics = useMemo(() => {
    const totalOrders = filteredOrders.length;
    const pendingOrders = filteredOrders.filter(
      (o) => o.orderStatus === 'Pending' || o.orderStatus === 'Confirmed' || o.orderStatus === 'Processing'
    ).length;
    const deliveredOrders = filteredOrders.filter((o) => o.orderStatus === 'Delivered').length;
    const actualPaidRevenue = filteredOrders.reduce((sum, o) => sum + o.amountPaid, 0);
    const pendingSalesValue = filteredOrders
      .filter((o) => o.paymentStatus !== 'Paid' && o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const paidOrdersCount = filteredOrders.filter((o) => o.paymentStatus === 'Paid').length;
    const conversionRate =
      totalOrders > 0 ? Math.round((paidOrdersCount / totalOrders) * 100) : 0;

    const whatsappClicks = state.conversionEvents.filter(
      (e) => e.eventName === 'WhatsAppClick'
    ).length;
    const pageViews = state.conversionEvents.filter((e) => e.eventName === 'PageView').length;

    return {
      totalOrders,
      pendingOrders,
      deliveredOrders,
      actualPaidRevenue,
      pendingSalesValue,
      paidOrdersCount,
      conversionRate,
      whatsappClicks,
      pageViews,
    };
  }, [filteredOrders, state.conversionEvents]);

  const bestSellers = useMemo(() => {
    const counts = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const order of filteredOrders) {
      if (order.orderStatus === 'Cancelled') continue;
      for (const item of order.items) {
        const current = counts.get(item.productId) || {
          name: item.productName,
          qty: 0,
          revenue: 0,
        };
        current.qty += item.quantity;
        current.revenue += item.lineTotal;
        counts.set(item.productId, current);
      }
    }
    return Array.from(counts.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [filteredOrders]);

  const outOfStockProducts = state.products.filter(
    (p) => p.status === 'published' && !p.inStock
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1C1917]">
            Sales Overview
          </h2>
          <p className="text-sm text-stone-500">
            Track orders, paid revenue, WhatsApp clicks, and stock alerts.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#F1EFEA] rounded-lg self-start">
          {(
            [
              { id: 'all', label: 'All Time' },
              { id: '7d', label: 'Last 7 Days' },
              { id: 'today', label: 'Last 24h' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDateRange(opt.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                dateRange === opt.id
                  ? 'bg-white text-[#1C1917] shadow-sm'
                  : 'text-stone-600 hover:text-[#1C1917]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E1D8] rounded-xl p-5">
          <p className="text-xs text-stone-500">Actual Paid Revenue</p>
          <p className="mt-1 text-2xl font-mono-tabular font-bold text-[#1C1917]">
            {formatGhs(metrics.actualPaidRevenue)}
          </p>
          <p className="mt-1 text-xs text-emerald-800">
            {metrics.paidOrdersCount} paid orders · {metrics.conversionRate}% lead-to-paid
          </p>
        </div>

        <div className="bg-white border border-[#E5E1D8] rounded-xl p-5">
          <p className="text-xs text-stone-500">Pending Sales Pipeline</p>
          <p className="mt-1 text-2xl font-mono-tabular font-bold text-[#1C1917]">
            {formatGhs(metrics.pendingSalesValue)}
          </p>
          <p className="mt-1 text-xs text-amber-800">
            {metrics.pendingOrders} active orders awaiting fulfillment
          </p>
        </div>

        <div className="bg-white border border-[#E5E1D8] rounded-xl p-5">
          <p className="text-xs text-stone-500">Total Orders & Customers</p>
          <p className="mt-1 text-2xl font-mono-tabular font-bold text-[#1C1917]">
            {metrics.totalOrders}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {state.customers.length} CRM contacts · {metrics.deliveredOrders} delivered
          </p>
        </div>

        <div className="bg-white border border-[#E5E1D8] rounded-xl p-5">
          <p className="text-xs text-stone-500">WhatsApp Clicks & Visits</p>
          <p className="mt-1 text-2xl font-mono-tabular font-bold text-[#1C1917]">
            {metrics.whatsappClicks}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {metrics.pageViews} tracked page views
          </p>
        </div>
      </div>

      {/* Best Sellers & Out of Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E5E1D8] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E1D8] flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#1C1917]">
              Best-Selling Products
            </h3>
            <button
              type="button"
              onClick={() => onJumpToTab('orders')}
              className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
            >
              View Orders →
            </button>
          </div>
          {bestSellers.length === 0 ? (
            <p className="p-6 text-sm text-stone-500">No sales recorded in this period.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-[#FAF9F6] text-xs text-stone-500">
                <tr>
                  <th className="px-5 py-2.5 text-left font-medium">Product</th>
                  <th className="px-5 py-2.5 text-right font-medium">Units</th>
                  <th className="px-5 py-2.5 text-right font-medium">Order Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EFEA]">
                {bestSellers.map((item) => (
                  <tr key={item.name} className="hover:bg-[#FAF9F6]">
                    <td className="px-5 py-3 font-medium text-[#1C1917]">{item.name}</td>
                    <td className="px-5 py-3 text-right font-mono-tabular">{item.qty}</td>
                    <td className="px-5 py-3 text-right font-mono-tabular font-semibold">
                      {formatGhs(item.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E1D8] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E1D8] flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#1C1917]">
              Out-of-Stock Alerts
            </h3>
            <button
              type="button"
              onClick={() => onJumpToTab('products')}
              className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
            >
              Manage Stock →
            </button>
          </div>
          {outOfStockProducts.length === 0 ? (
            <p className="p-6 text-sm text-emerald-800">
              All published products are currently in stock.
            </p>
          ) : (
            <ul className="divide-y divide-[#F1EFEA]">
              {outOfStockProducts.map((p) => (
                <li key={p.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#1C1917]">{p.name}</p>
                    <p className="text-xs text-stone-500">{p.weightLabel}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#B91C1C]">Out of Stock</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
