'use client';

import React, { useState } from 'react';
import { ExternalLink, Plus } from 'lucide-react';
import { buildWhatsAppUrl, formatGhs } from '@/lib/store-logic';
import { useStore } from '@/components/StoreProvider';
import type { EnquiryStatus } from '@/lib/types';

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'Follow-up',
  'Converted',
  'Closed',
];

export function AdminCrmTab() {
  const {
    state,
    submitEnquiry,
    updateEnquiryStatus,
    addCustomerInteraction,
    updateCustomerDetails,
  } = useStore();

  const [subTab, setSubTab] = useState<'customers' | 'enquiries'>('customers');
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    state.customers[0]?.id || ''
  );
  const [interactionNote, setInteractionNote] = useState('');
  const [interactionChannel, setInteractionChannel] = useState<
    'WhatsApp' | 'Phone Call' | 'Note'
  >('WhatsApp');

  // Manual WhatsApp enquiry entry
  const [showEnqForm, setShowEnqForm] = useState(false);
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqSubject, setEnqSubject] = useState('');
  const [enqMsg, setEnqMsg] = useState('');
  const [enqError, setEnqError] = useState('');

  const selectedCustomer =
    state.customers.find((c) => c.id === selectedCustomerId) || state.customers[0];

  const handleAddManualEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setEnqError('');
    const res = submitEnquiry({
      name: enqName,
      phone: enqPhone,
      subject: enqSubject || 'WhatsApp Enquiry',
      message: enqMsg,
      source: 'WhatsApp Manual',
    });
    if (!res.ok) {
      setEnqError(res.error || 'Invalid enquiry details.');
      return;
    }
    setEnqName('');
    setEnqPhone('');
    setEnqSubject('');
    setEnqMsg('');
    setShowEnqForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1C1917]">
            Customers & Enquiries (CRM)
          </h2>
          <p className="text-sm text-stone-500">
            Unified customer directory keyed by normalized Ghana phone numbers.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#F1EFEA] rounded-lg self-start">
          <button
            type="button"
            onClick={() => setSubTab('customers')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              subTab === 'customers' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-stone-600'
            }`}
          >
            Customers ({state.customers.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('enquiries')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              subTab === 'enquiries' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-stone-600'
            }`}
          >
            Enquiries ({state.enquiries.length})
          </button>
        </div>
      </div>

      {subTab === 'customers' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-7 bg-white border border-[#E5E1D8] rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FAF9F6] text-xs text-stone-500 border-b border-[#E5E1D8]">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Customer</th>
                  <th className="px-4 py-3 text-left font-medium">Segment</th>
                  <th className="px-4 py-3 text-left font-medium">Source</th>
                  <th className="px-4 py-3 text-right font-medium">Orders</th>
                  <th className="px-4 py-3 text-right font-medium">Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EFEA]">
                {state.customers.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedCustomerId(c.id)}
                    className={`cursor-pointer ${
                      selectedCustomer?.id === c.id ? 'bg-[#F1EFEA]' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#1C1917]">{c.name}</p>
                      <p className="text-xs font-mono-tabular text-stone-500">
                        {c.normalizedPhone}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-stone-700">{c.segment}</td>
                    <td className="px-4 py-3 text-xs text-stone-600">{c.primarySource}</td>
                    <td className="px-4 py-3 text-right font-mono-tabular">{c.orderCount}</td>
                    <td className="px-4 py-3 text-right font-mono-tabular font-semibold">
                      {formatGhs(c.totalSpent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedCustomer && (
            <div className="xl:col-span-5 bg-white border border-[#E5E1D8] rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-[#E5E1D8] pb-3">
                <div>
                  <p className="text-xs text-stone-500">
                    {selectedCustomer.segment} · {selectedCustomer.primarySource}
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#1C1917]">
                    {selectedCustomer.name}
                  </h3>
                  <p className="text-xs font-mono-tabular text-stone-500">
                    {selectedCustomer.localPhone} ({selectedCustomer.normalizedPhone})
                  </p>
                </div>
                <a
                  href={buildWhatsAppUrl(
                    selectedCustomer.normalizedPhone,
                    `Hello ${selectedCustomer.name}, checking in from Kaffy Foodz & Spices.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#15803D] text-white rounded-lg"
                >
                  <span>WhatsApp</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#1C1917]">Customer Notes</label>
                <textarea
                  rows={2}
                  defaultValue={selectedCustomer.notes}
                  onBlur={(e) =>
                    updateCustomerDetails(
                      selectedCustomer.id,
                      e.target.value,
                      selectedCustomer.followUpDate
                    )
                  }
                  placeholder="Preferences, delivery times, bulk interest..."
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E5E1D8]">
                <p className="text-xs font-semibold text-[#1C1917]">Log Interaction</p>
                <div className="flex gap-2">
                  <select
                    value={interactionChannel}
                    onChange={(e) =>
                      setInteractionChannel(
                        e.target.value as 'WhatsApp' | 'Phone Call' | 'Note'
                      )
                    }
                    className="px-2.5 py-1.5 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-md"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Phone Call">Phone Call</option>
                    <option value="Note">Note</option>
                  </select>
                  <input
                    type="text"
                    value={interactionNote}
                    onChange={(e) => setInteractionNote(e.target.value)}
                    placeholder="Summary of call or chat..."
                    className="flex-1 px-2.5 py-1.5 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!interactionNote.trim()) return;
                      addCustomerInteraction(
                        selectedCustomer.id,
                        interactionChannel,
                        interactionNote.trim()
                      );
                      setInteractionNote('');
                    }}
                    className="px-3 py-1.5 text-xs font-semibold bg-[#1C1917] text-white rounded-md cursor-pointer"
                  >
                    Log
                  </button>
                </div>

                <ul className="space-y-2 pt-2 max-h-48 overflow-y-auto">
                  {selectedCustomer.interactions.map((i) => (
                    <li
                      key={i.id}
                      className="text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg p-2.5"
                    >
                      <span className="font-semibold text-[#1C1917]">{i.channel}</span> ·{' '}
                      <span className="font-mono-tabular text-stone-500">
                        {i.timestamp.slice(0, 10)}
                      </span>
                      <p className="text-stone-700 mt-0.5">{i.summary}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowEnqForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1C1917] text-white text-xs font-semibold rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Manual WhatsApp Enquiry</span>
            </button>
          </div>

          {showEnqForm && (
            <form
              onSubmit={handleAddManualEnquiry}
              className="bg-white border border-[#E5E1D8] rounded-xl p-5 space-y-3"
            >
              {enqError && (
                <p className="text-xs text-[#B91C1C] font-medium">{enqError}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <input
                  type="text"
                  required
                  value={enqName}
                  onChange={(e) => setEnqName(e.target.value)}
                  placeholder="Customer name"
                  className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                />
                <input
                  type="tel"
                  required
                  value={enqPhone}
                  onChange={(e) => setEnqPhone(e.target.value)}
                  placeholder="Ghana phone (e.g. 024...)"
                  className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                />
                <input
                  type="text"
                  value={enqSubject}
                  onChange={(e) => setEnqSubject(e.target.value)}
                  placeholder="Subject"
                  className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                />
              </div>
              <textarea
                rows={2}
                required
                value={enqMsg}
                onChange={(e) => setEnqMsg(e.target.value)}
                placeholder="Enquiry details..."
                className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#B91C1C] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Save Enquiry
              </button>
            </form>
          )}

          <div className="bg-white border border-[#E5E1D8] rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FAF9F6] text-xs text-stone-500 border-b border-[#E5E1D8]">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Contact</th>
                  <th className="px-4 py-3 text-left font-medium">Enquiry</th>
                  <th className="px-4 py-3 text-left font-medium">Source</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EFEA]">
                {state.enquiries.map((enq) => (
                  <tr key={enq.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#1C1917]">{enq.name}</p>
                      <p className="text-xs font-mono-tabular text-stone-500">
                        {enq.localPhone}
                      </p>
                    </td>
                    <td className="px-4 py-3 max-w-md">
                      <p className="font-medium text-[#1C1917]">{enq.subject}</p>
                      <p className="text-xs text-stone-600 line-clamp-2">{enq.message}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-600 whitespace-nowrap">
                      {enq.source}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={enq.status}
                        onChange={(e) =>
                          updateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                        }
                        aria-label={`Status for ${enq.name}`}
                        className="px-2.5 py-1 text-xs bg-white border border-[#E5E1D8] rounded-md"
                      >
                        {ENQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
