'use client';

import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Search } from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatGhs,
  ordersToCsv,
} from '@/lib/store-logic';
import { useStore } from '@/components/StoreProvider';
import type { Order, OrderStatus, PaymentStatus } from '@/lib/types';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Out for delivery',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  'Unpaid',
  'Partially paid',
  'Paid',
  'Refunded',
];

export function AdminOrdersTab() {
  const {
    state,
    updateOrderStatus,
    updateOrderPayment,
    adjustOrderDeliveryFee,
    updateOrderNotes,
  } = useStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    state.orders[0]?.id || ''
  );
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Fee adjustment local form
  const [feeInput, setFeeInput] = useState('');
  const [feeReason, setFeeReason] = useState('');
  const [paidAmountInput, setPaidAmountInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [followUpInput, setFollowUpInput] = useState('');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (statusFilter !== 'all' && o.orderStatus !== statusFilter) return false;
      if (paymentFilter !== 'all' && o.paymentStatus !== paymentFilter) return false;
      if (
        q &&
        !o.orderRef.toLowerCase().includes(q) &&
        !o.customerName.toLowerCase().includes(q) &&
        !o.localPhone.includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [paymentFilter, search, state.orders, statusFilter]);

  const activeOrder: Order | undefined =
    state.orders.find((o) => o.id === selectedOrderId) || filteredOrders[0];

  const handleSelectOrder = (order: Order) => {
    setSelectedOrderId(order.id);
    setFeeInput(order.deliveryFee === null ? '' : String(order.deliveryFee));
    setFeeReason('');
    setPaidAmountInput(String(order.amountPaid || order.total));
    setNotesInput(order.notes || '');
    setFollowUpInput(order.followUpDate || '');
  };

  const handleExportCsv = () => {
    const csv = ordersToCsv(filteredOrders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kaffy-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1C1917]">
            Order Management
          </h2>
          <p className="text-sm text-stone-500">
            Update order progress, record manual MoMo/cash payments, and inspect ad attribution.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1C1917] hover:bg-[#B91C1C] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer self-start whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download CSV ({filteredOrders.length})</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search KF-00246, customer name, or phone..."
            aria-label="Search orders"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by order status"
          className="px-3 py-2 text-sm bg-white border border-[#E5E1D8] rounded-lg"
        >
          <option value="all">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          aria-label="Filter by payment status"
          className="px-3 py-2 text-sm bg-white border border-[#E5E1D8] rounded-lg"
        >
          <option value="all">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Orders List */}
        <div className="xl:col-span-7 bg-white border border-[#E5E1D8] rounded-xl overflow-x-auto">
          {filteredOrders.length === 0 ? (
            <p className="p-8 text-center text-sm text-stone-500">
              No orders match your filters.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-[#FAF9F6] text-xs text-stone-500 border-b border-[#E5E1D8]">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Ref</th>
                  <th className="px-4 py-3 text-left font-medium">Customer</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Payment</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EFEA]">
                {filteredOrders.map((order) => {
                  const selected = activeOrder?.id === order.id;
                  return (
                    <tr
                      key={order.id}
                      onClick={() => handleSelectOrder(order)}
                      className={`cursor-pointer transition-colors ${
                        selected ? 'bg-[#F1EFEA]' : 'hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <td className="px-4 py-3 font-mono-tabular font-semibold text-[#1C1917] whitespace-nowrap">
                        {order.orderRef}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#1C1917]">{order.customerName}</p>
                        <p className="text-xs font-mono-tabular text-stone-500">
                          {order.localPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-stone-700 whitespace-nowrap">
                        {order.orderStatus}
                      </td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">
                        <span
                          className={
                            order.paymentStatus === 'Paid'
                              ? 'text-emerald-800 font-semibold'
                              : order.paymentStatus === 'Partially paid'
                                ? 'text-amber-800 font-semibold'
                                : 'text-[#B91C1C] font-semibold'
                          }
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-tabular font-semibold whitespace-nowrap">
                        {formatGhs(order.total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Order Inspector */}
        {activeOrder && (
          <div className="xl:col-span-5 bg-white border border-[#E5E1D8] rounded-xl p-5 space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E1D8] pb-4">
              <div>
                <p className="text-xs font-mono-tabular text-stone-500">
                  {new Date(activeOrder.createdAt).toLocaleString()}
                </p>
                <h3 className="font-display text-xl font-bold text-[#1C1917]">
                  {activeOrder.orderRef} · {activeOrder.customerName}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyPhone(activeOrder.localPhone)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#E5E1D8] rounded-lg hover:bg-[#F1EFEA] cursor-pointer"
                >
                  {copiedPhone ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{activeOrder.localPhone}</span>
                </button>
                <a
                  href={buildWhatsAppUrl(
                    activeOrder.normalizedPhone,
                    `Hello ${activeOrder.customerName}, regarding your Kaffy Foodz & Spices order ${activeOrder.orderRef}:`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold bg-[#15803D] text-white rounded-lg hover:bg-[#166534]"
                >
                  <span>WhatsApp</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-2 text-xs">
              <p className="font-semibold text-stone-500 uppercase tracking-wider">
                Items & Historical Prices
              </p>
              <ul className="divide-y divide-[#F1EFEA] border-y border-[#E5E1D8]">
                {activeOrder.items.map((item) => (
                  <li key={item.productId} className="py-2 flex justify-between text-sm">
                    <span>
                      {item.productName} × {item.quantity}
                    </span>
                    <span className="font-mono-tabular font-semibold">
                      {formatGhs(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between text-sm pt-1">
                <span className="text-stone-600">Delivery ({activeOrder.deliveryZoneName})</span>
                <span className="font-mono-tabular">
                  {activeOrder.deliveryFee === null ? 'TBC' : formatGhs(activeOrder.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#1C1917]">
                <span>Order Total</span>
                <span className="font-mono-tabular">{formatGhs(activeOrder.total)}</span>
              </div>
              <p className="text-xs text-stone-600 pt-1">
                Address: {activeOrder.deliveryAddress}
              </p>
            </div>

            {/* Status & Manual Payment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#E5E1D8]">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#1C1917]">Order Status</label>
                <select
                  value={activeOrder.orderStatus}
                  onChange={(e) =>
                    updateOrderStatus(activeOrder.id, e.target.value as OrderStatus)
                  }
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#1C1917]">Payment Status</label>
                <div className="flex gap-1.5">
                  <select
                    value={activeOrder.paymentStatus}
                    onChange={(e) => {
                      const nextStatus = e.target.value as PaymentStatus;
                      const amt =
                        nextStatus === 'Paid'
                          ? activeOrder.total
                          : nextStatus === 'Unpaid'
                            ? 0
                            : Number(paidAmountInput) || activeOrder.amountPaid;
                      updateOrderPayment(activeOrder.id, nextStatus, amt);
                    }}
                    className="flex-1 px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                  >
                    {PAYMENT_STATUSES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Delivery Fee Adjustment with Audit Trail */}
            <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-[#E5E1D8] space-y-2">
              <p className="text-xs font-semibold text-[#1C1917]">
                Adjust Delivery Fee (Audit Logged)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min={0}
                  value={feeInput}
                  onChange={(e) => setFeeInput(e.target.value)}
                  placeholder="GHS"
                  aria-label="New delivery fee"
                  className="px-2.5 py-1.5 text-xs bg-white border border-[#E5E1D8] rounded-md font-mono-tabular"
                />
                <input
                  type="text"
                  value={feeReason}
                  onChange={(e) => setFeeReason(e.target.value)}
                  placeholder="Reason (e.g. Kasoa dispatch)"
                  aria-label="Reason for fee change"
                  className="col-span-2 px-2.5 py-1.5 text-xs bg-white border border-[#E5E1D8] rounded-md"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const num = feeInput.trim() === '' ? null : Number(feeInput);
                  adjustOrderDeliveryFee(activeOrder.id, num, feeReason);
                  setFeeReason('');
                }}
                className="px-3 py-1.5 text-xs font-semibold bg-[#1C1917] text-white rounded-md hover:bg-[#B91C1C] cursor-pointer"
              >
                Save Fee Adjustment
              </button>
            </div>

            {/* Notes & Attribution */}
            <div className="space-y-2 pt-3 border-t border-[#E5E1D8]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Internal order notes..."
                  className="px-3 py-1.5 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-md"
                />
                <input
                  type="date"
                  value={followUpInput}
                  onChange={(e) => setFollowUpInput(e.target.value)}
                  aria-label="Follow-up date"
                  className="px-3 py-1.5 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-md"
                />
              </div>
              <button
                type="button"
                onClick={() => updateOrderNotes(activeOrder.id, notesInput, followUpInput)}
                className="px-3 py-1.5 text-xs font-semibold border border-[#E5E1D8] rounded-md hover:bg-[#F1EFEA] cursor-pointer"
              >
                Save Notes & Follow-up
              </button>
            </div>

            {/* Attribution & Audit Trail */}
            <div className="pt-3 border-t border-[#E5E1D8] space-y-2 text-xs text-stone-600">
              <p className="font-semibold text-[#1C1917]">Ad Attribution</p>
              <p>
                Source: {activeOrder.attribution.utmSource || 'direct'} · Medium:{' '}
                {activeOrder.attribution.utmMedium || 'organic'} · Campaign:{' '}
                {activeOrder.attribution.utmCampaign || '—'} · Device:{' '}
                {activeOrder.attribution.deviceType}
              </p>

              <p className="font-semibold text-[#1C1917] pt-2">Audit Trail</p>
              <ul className="space-y-1 max-h-28 overflow-y-auto">
                {activeOrder.auditTrail.map((entry) => (
                  <li key={entry.id} className="text-[11px] text-stone-500">
                    <span className="font-mono-tabular">
                      {entry.timestamp.slice(0, 16).replace('T', ' ')}
                    </span>{' '}
                    — <strong>{entry.action}:</strong> {entry.details}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
