'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { reviewsEnabled } from '@/lib/reviews-config';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  BarChart3,
  LayoutDashboard,
  Lock,
  MessageCircle,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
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

function AdminPortalContent() {
  const searchParams = useSearchParams();
  const { state, adminAuthenticated, loginAdmin, logoutAdmin } = useStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    if (searchParams?.get('autostart') === '1' && !adminAuthenticated) {
      loginAdmin('demo');
    }
  }, [adminAuthenticated, loginAdmin, searchParams]);

  function lockAdmin() {
    logoutAdmin();
    if (reviewsEnabled) void import('@/lib/firebase-reviews').then(({ logoutReviewManager }) => logoutReviewManager()).catch(() => undefined);
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!loginAdmin(passcode)) {
      setLoginError('Invalid passcode. Enter kaffy2026 or use the Demo Owner Access button.');
    }
  };

  if (!adminAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-[#E5E1D8] rounded-2xl p-8 space-y-6">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-[#1C1917]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Storefront</span>
            </Link>
            <Lock className="w-4 h-4 text-[#B91C1C]" />
          </div>

          <div>
            <p className="text-xs font-medium text-[#B91C1C]">Owner Workspace</p>
            <h1 className="font-display text-2xl font-bold text-[#1C1917] mt-1">
              {state.settings.businessName} Admin
            </h1>
            <p className="text-sm text-stone-600 mt-1">
              Manage orders, product stock, delivery zones, and customer follow-ups locally.
            </p>
          </div>

          {loginError && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#991B1B]">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-passcode" className="block text-xs font-semibold text-[#1C1917]">
                Owner Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode (kaffy2026)"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg focus:outline-none focus:border-[#1C1917]"
              />
            </div>

            <button
              type="submit"
              className="w-full px-5 py-2.5 bg-[#1C1917] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </form>

          <div className="pt-4 border-t border-[#E5E1D8] text-center">
            <button
              type="button"
              onClick={() => loginAdmin('demo')}
              className="text-xs font-semibold text-[#B91C1C] hover:underline cursor-pointer"
            >
              Enter Demo Admin Workspace →
            </button>
          </div>
        </div>
      </div>
    );
  }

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
            <span>Lock Admin Portal</span>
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
              Lock
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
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
  return (
    <Suspense fallback={<div className="p-8 text-sm text-stone-500">Loading admin portal...</div>}>
      <AdminPortalContent />
    </Suspense>
  );
}

