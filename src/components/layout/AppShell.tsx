'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import AppHeader from './AppHeader';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import OnboardingModal from '@/components/auth/OnboardingModal';
import PendingApprovalScreen from '@/components/auth/PendingApprovalScreen';
import PwaInstallAndPushManager from '@/components/pwa/PwaInstallAndPushManager';
import { useAuth } from '@/lib/auth-context';
import { isSuperAdminEmail } from '@/lib/constants/auth';
import { Eye, RotateCcw } from 'lucide-react';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    isAuthenticated,
    isApproved,
    isAdmin,
    isLoading,
    needsOnboarding,
    activeRole,
    setActiveRole,
    activeBureauPosition,
    setActiveBureauPosition,
    isRealAdmin,
    user,
  } = useAuth();

  // Wait for auth & membership verification before showing any access gate (prevents flash on refresh)
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f7f8f6] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0b6b4d] text-white flex items-center justify-center font-bold text-sm shadow-sm animate-pulse">
            3Z
          </div>
          <p className="text-xs font-medium text-slate-500">Loading workspace...</p>
        </div>
      </div>
    );
  }

  // Only show onboarding or approval/suspension gate once auth & membership status are confirmed
  if (isAuthenticated && !isApproved && !isAdmin) {
    if (needsOnboarding) {
      return (
        <div className="min-h-screen bg-[#f7f8f6] flex items-center justify-center p-4">
          <OnboardingModal />
        </div>
      );
    }
    return <PendingApprovalScreen />;
  }

  const isSuperAdmin = isRealAdmin || isSuperAdminEmail(user?.email);
  const isPreviewMode = isSuperAdmin && activeRole !== 'admin';
  const previewRoleLabel =
    activeRole === 'bureau' && activeBureauPosition !== 'all'
      ? activeBureauPosition.replace(/_/g, ' ')
      : activeRole;

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8f6] text-slate-900 overflow-x-clip">
      <AppHeader />
      {isPreviewMode && (
        <div className="fixed top-14 left-0 right-0 z-40 bg-amber-950 text-amber-50 border-b border-amber-800/60 px-3 sm:px-4 py-1.5 shadow-xs animate-dropdown">
          <div className="mx-auto max-w-7xl w-full flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Eye className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="truncate text-[11px] sm:text-xs text-amber-100">
                Viewing as <strong className="font-semibold text-white capitalize">{previewRoleLabel}</strong>
                <span className="hidden md:inline text-amber-200/80"> — navigation and permissions match this role</span>
              </span>
            </div>
            <button
              onClick={() => {
                setActiveRole('admin');
                setActiveBureauPosition('all');
              }}
              className="shrink-0 px-2.5 py-1 rounded-md bg-amber-400 hover:bg-amber-300 text-amber-950 text-[11px] font-semibold transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Exit preview</span>
            </button>
          </div>
        </div>
      )}
      <div className={`flex-1 flex w-full ${isPreviewMode ? 'pt-[5.75rem]' : 'pt-14'}`}>
        <Sidebar />
        <main className="flex-1 flex flex-col min-w-0 pb-28 lg:pb-12 px-3.5 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto overflow-x-clip">
          <div key={pathname} className="animate-page-enter flex-1 flex flex-col w-full">
            {children}
          </div>
        </main>
      </div>
      <BottomNav />
      <OnboardingModal />
      <PwaInstallAndPushManager />
    </div>
  );
}
