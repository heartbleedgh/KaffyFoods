'use client';

import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';
import { useStore } from '@/components/StoreProvider';

export default function ContactPage() {
  const { state, submitEnquiry } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const res = submitEnquiry({
      name,
      phone,
      subject,
      message,
      source: 'Website Form',
    });

    if (!res.ok) {
      setErrorMsg(res.error || 'Please check your details.');
      return;
    }
    setSubmitted(true);
    setName('');
    setPhone('');
    setSubject('');
    setMessage('');
  };

  return (
    <StorefrontShell>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="border-b border-[#E5E1D8] pb-6 mb-10">
          <p className="text-xs font-medium text-[#B91C1C]">Get in Touch</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
            Contact & Bulk Enquiries
          </h1>
          <p className="text-sm sm:text-base text-stone-600 mt-2 max-w-2xl">
            Questions about diaspora travel sealing, wedding souvenir jars, or regional parcel dispatch? Send an enquiry below or message us directly on WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1C1917]">WhatsApp Orders & Support</p>
                  <p className="text-stone-600 font-mono-tabular">{state.settings.phoneDisplay}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-stone-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1C1917]">Kitchen Dispatch Desk</p>
                  <p className="text-stone-600">Monday – Saturday · 8:00am – 6:30pm GMT</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-stone-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1C1917]">Email</p>
                  <p className="text-stone-600">{state.settings.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-stone-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1C1917]">Kitchen Location</p>
                  <p className="text-stone-600">{state.settings.location}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E5E1D8] rounded-xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#1C1917] mb-4">
              Send an Enquiry
            </h2>

            {submitted && (
              <div
                role="status"
                className="mb-5 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2.5"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>
                  Enquiry received! Our team has logged your request and will reach out on WhatsApp or phone shortly.
                </span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-[#991B1B]"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="enq-name" className="block text-sm font-semibold text-[#1C1917]">
                    Full Name
                  </label>
                  <input
                    id="enq-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="enq-phone" className="block text-sm font-semibold text-[#1C1917]">
                    Ghana Phone / WhatsApp
                  </label>
                  <input
                    id="enq-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="024 123 4567"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="enq-subject" className="block text-sm font-semibold text-[#1C1917]">
                  Subject
                </label>
                <input
                  id="enq-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Bulk event jars, diaspora packing, delivery question"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="enq-message" className="block text-sm font-semibold text-[#1C1917]">
                  Message
                </label>
                <textarea
                  id="enq-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what products or quantities you are interested in..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-[#1C1917] hover:bg-[#B91C1C] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Submit Enquiry
              </button>
            </form>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
