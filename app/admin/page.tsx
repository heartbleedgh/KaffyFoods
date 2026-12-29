'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  ArrowLeft,
  BarChart3,
  LayoutDashboard,
  MessageCircle,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { AdminAccessGate } from '@/components/admin/AdminAccessGate';
import { AdminDashboardTab } from '@/components/admin/AdminDashboardTab';
import { AdminOrdersTab } from '@/components/admin/AdminOrdersTab';
import { AdminProductsTab } from '@/components/admin/AdminProductsTab';
import { AdminCrmTab } from '@/components/admin/AdminCrmTab';
import {
  AdminAnalyticsTab,
  AdminSettingsTab,
} from '@/components/admin/AdminAnalyticsSettingsTab';

const AdminReviewsTab = dynamic(() => import('@/components/admin/AdminReviewsTab'), { loading: () => <p className="text-sm text-stone-500">Loading reviews…</p> });

type AdminTab = 'dashboard' | 'orders' | 'products' | 'crm' | 'reviews' | 'analytics' | 'settings';

function AdminPortalContent({ lockAdmin }: { lockAdmin: () => void }) {
  const { state } = useStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'products', label: 'Products & Zones', icon: Package },
    { id: 'crm', label: 'Customers & CRM', icon: Users },
    { id: 'reviews', label: 'Customer Reviews', icon: MessageCircle },
    { id: 'analytics', label: 'Attribution', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-[#1C1917] text-stone-300 flex flex-col justify-between">
        <div>
          <div className="px-5 py-5 border-b border-stone-800 flex items-center justify-between">
            <div>
              <p className="font-display text-base font-bold text-white truncate">
                {state.settings.businessName}
              </p>
              <p className="text-[11px] text-stone-400">Sales & Storefront Portal</p>
            </div>
          </div>

          <nav
            aria-label="Admin navigation"
            className="p-3 flex lg:flex-col gap-1 overflow-x-auto"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#B91C1C] text-white'
                      : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 p-4 border-t border-stone-800 text-xs">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-stone-300 hover:bg-stone-800 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>View Public Storefront</span>
          </Link>
          <button
            type="button"
            onClick={lockAdmin}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-stone-400 hover:bg-stone-800 hover:text-white transition-colors cursor-pointer text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#E5E1D8] px-6 py-3.5 flex items-center justify-between gap-4">
          <p className="text-xs text-stone-500">
            Admin <span aria-hidden="true">/</span>{' '}
            <span className="font-semibold text-[#1C1917] capitalize">{activeTab}</span>
          </p>
          <div className="flex items-center gap-3">
            <Link
              href="/shop"
              className="text-xs font-semibold text-[#1C1917] hover:text-[#B91C1C] whitespace-nowrap"
            >
              Open Shop ↗
            </Link>
            <button
              type="button"
              onClick={lockAdmin}
              className="lg:hidden text-xs text-stone-500 hover:text-[#1C1917]"
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          <p className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            Admin sign-in uses Firebase. Products, orders and customer records are still stored in this browser until the shared database is connected.
          </p>
          {activeTab === 'dashboard' && (
            <AdminDashboardTab onJumpToTab={(t) => setActiveTab(t)} />
          )}
          {activeTab === 'orders' && <AdminOrdersTab />}
          {activeTab === 'products' && <AdminProductsTab />}
          {activeTab === 'crm' && <AdminCrmTab />}
          {activeTab === 'reviews' && <AdminReviewsTab />}
          {activeTab === 'analytics' && <AdminAnalyticsTab />}
          {activeTab === 'settings' && <AdminSettingsTab />}
        </main>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return <AdminAccessGate>{lockAdmin => <AdminPortalContent lockAdmin={lockAdmin} />}</AdminAccessGate>;
}
