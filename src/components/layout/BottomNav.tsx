'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import LanguageSwitcher from '@/components/i18n/LanguageSwitcher';
import { canAccessAttendanceScanner } from '@/lib/attendance/attendance-auth';
import { isSuperAdminEmail } from '@/lib/constants/auth';
import { getSafeAvatar } from '@/lib/constants/avatars';
import { X, ChevronRight } from 'lucide-react';

interface NavDrawerItem {
  label: string;
  href: string;
  icon: string;
  desc?: string;
  badge?: string;
}

interface NavDrawerSection {
  title: string;
  items: NavDrawerItem[];
}

export default function BottomNav() {
  const pathname = usePathname();
  const { user, activeRole, isAdmin, isRealAdmin, userBureauPositions, activeBureauPosition, members } = useAuth();
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isMenuOpen]);

  const isSuperAdmin = activeRole === 'admin' && (isRealAdmin || isAdmin || isSuperAdminEmail(user?.email));
  const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin';
  const canScan = canAccessAttendanceScanner({
    activeRole,
    isAdmin: isSuperAdmin,
    userEmail: isSuperAdmin ? user?.email : null,
    userBureauPositions,
    activeBureauPosition,
  });

  const hrAllowedPositions = ['hr_manager', 'president', 'vice_president', 'secretary_general'];
  const isHrManager =
    (activeBureauPosition !== 'all' && hrAllowedPositions.includes(activeBureauPosition)) ||
    (activeBureauPosition === 'all' &&
      (userBureauPositions || []).some((pos) => hrAllowedPositions.includes(pos)));

  const canSeeMemberApprovalsInBureau = !isSuperAdmin && activeRole === 'bureau' && isHrManager;
  const pendingCount = members?.filter((m) => m.membership?.membership_status === 'pending').length || 0;

  const primaryTabs = [
    { label: t('nav.home'), href: '/', icon: 'home' },
    { label: t('nav.tasks'), href: '/tasks', icon: 'check_box' },
    { label: 'Pass', href: '/attendance', icon: 'qr_code_2' },
    { label: t('nav.events'), href: '/events', icon: 'calendar_month' },
  ];

  const navigationSections: NavDrawerSection[] = [
    {
      title: 'Workspace',
      items: [
        { label: t('nav.dashboard'), href: '/', icon: 'home', desc: 'Your overview, tasks & pass' },
        { label: t('nav.attendance'), href: '/attendance', icon: 'qr_code_scanner', desc: 'Check-in pass & session history' },
        { label: t('nav.tasks'), href: '/tasks', icon: 'check_box', desc: 'Assigned work & team board' },
        { label: t('nav.meetings'), href: '/meetings', icon: 'groups', desc: 'Recordings, notes & agendas' },
        { label: t('nav.ranking'), href: '/ranking', icon: 'trophy', desc: 'Club leaderboard & milestones' },
        { label: t('nav.certificates'), href: '/certificates', icon: 'workspace_premium', desc: 'Signed PDF credentials & QR verify' },
        { label: t('nav.polls'), href: '/polls', icon: 'how_to_vote', desc: 'Club polls & official bureau votes' },
        { label: t('nav.events'), href: '/events', icon: 'calendar_month', desc: 'Workshops & campus calendar' },
        { label: t('nav.announcements'), href: '/announcements', icon: 'campaign', desc: 'Club updates & notices' },
      ],
    },
    ...(isBureauOrAdmin
      ? [
          {
            title: t('nav.bureauModules'),
            items: [
              ...(canScan
                ? [{ label: t('nav.attendanceScanner'), href: '/attendance/scanner', icon: 'camera_alt', desc: 'Scan member QR passes' }]
                : []),
              ...(canSeeMemberApprovalsInBureau
                ? [
                    {
                      label: t('nav.memberApprovals'),
                      href: '/admin/members',
                      icon: 'verified',
                      desc: 'Review pending student applications',
                      badge: pendingCount > 0 ? `${pendingCount}` : undefined,
                    },
                  ]
                : []),
              ...(userBureauPositions.includes('president') && !isSuperAdmin
                ? [{ label: 'Bureau Roles', href: '/admin/roles', icon: 'shield_person', desc: 'Assign the 12 executive mandates' }]
                : []),
              { label: t('nav.bureauAttendance'), href: '/admin/attendance', icon: 'analytics', desc: 'Officer attendance breakdown' },
              { label: t('nav.projects'), href: '/projects', icon: 'rocket_launch', desc: 'Active student initiatives' },
              { label: t('nav.departments'), href: '/departments', icon: 'domain', desc: 'Club units & contributors' },
              { label: t('nav.documents'), href: '/documents', icon: 'folder_open', desc: 'Shared files & handover records' },
              { label: t('nav.members'), href: '/members', icon: 'badge', desc: 'Student directory' },
            ],
          },
        ]
      : []),
    ...(isSuperAdmin
      ? [
          {
            title: t('nav.adminControls'),
            items: [
              { label: t('nav.adminGovernance'), href: '/admin', icon: 'admin_panel_settings', desc: 'Club settings & exports' },
              { label: t('nav.auditLogs'), href: '/admin/audit-logs', icon: 'security', desc: 'Activity history & undo' },
              {
                label: t('nav.memberApprovals'),
                href: '/admin/members',
                icon: 'verified',
                desc: 'Approve or manage accounts',
                badge: pendingCount > 0 ? `${pendingCount}` : undefined,
              },
              { label: 'Bureau Roles', href: '/admin/roles', icon: 'shield_person', desc: 'Assign the 12 executive mandates' },
            ],
          },
        ]
      : []),
    {
      title: 'Account',
      items: [
        { label: t('nav.profile'), href: '/profile', icon: 'person', desc: 'Profile details, notifications & language' },
        { label: t('nav.signIn'), href: '/login', icon: 'login', desc: 'Switch account' },
      ],
    },
  ];

  const isMoreActive = !primaryTabs.some((tab) => tab.href === pathname);

  return (
    <>
      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-white/95 backdrop-blur-xl border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(15,23,42,0.05)]">
        <div className="grid grid-cols-5 items-center h-16 px-1.5 max-w-lg mx-auto">
          {primaryTabs.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-all relative active:scale-95 ${
                  isActive ? 'text-[#0b6b4d] font-semibold' : 'text-slate-500 hover:text-slate-900 font-medium'
                }`}
              >
                <span
                  className={`px-3 py-0.5 rounded-full transition-colors flex items-center justify-center ${
                    isActive ? 'bg-emerald-100/80' : ''
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-[21px] leading-none"
                    style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    {item.icon}
                  </span>
                </span>
                <span className="text-[10px] tracking-tight truncate max-w-[64px]">{item.label}</span>
              </Link>
            );
          })}

          {/* 5th Button: More / All Pages */}
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-all relative active:scale-95 ${
              isMenuOpen || isMoreActive ? 'text-[#0b6b4d] font-semibold' : 'text-slate-500 hover:text-slate-900 font-medium'
            }`}
            aria-label="More pages"
          >
            <span
              className={`px-3 py-0.5 rounded-full transition-colors flex items-center justify-center ${
                isMenuOpen || isMoreActive ? 'bg-emerald-100/80' : ''
              }`}
            >
              <span
                className="material-symbols-outlined text-[21px] leading-none"
                style={isMenuOpen || isMoreActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {isMenuOpen ? 'close' : 'apps'}
              </span>
            </span>
            <span className="text-[10px] tracking-tight truncate max-w-[64px]">
              {isMenuOpen ? t('common.close') : 'More'}
            </span>
          </button>
        </div>
      </nav>

      {/* Slide-Up Mobile Navigation Sheet */}
      {isMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            onClick={() => setIsMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px] animate-backdrop"
          />

          <div className="relative w-full max-h-[86vh] bg-[#f7f8f6] rounded-t-3xl shadow-2xl border-t border-slate-200 flex flex-col overflow-hidden animate-sheet-up">
            {/* Sheet Grab Handle & Header */}
            <div className="pt-2.5 pb-3 px-4 bg-white border-b border-slate-200/80 shrink-0">
              <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-2.5" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#0b6b4d] text-white flex items-center justify-center font-bold text-xs">
                    3Z
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-slate-900 leading-tight">3ZERO Club ISIMS</div>
                    <div className="text-[11px] text-slate-500">All workspace pages</div>
                  </div>
                </div>

                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
                  aria-label={t('common.close')}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-4 pb-safe no-scrollbar">
              {/* Member Profile Summary */}
              <div className="p-3.5 bg-white border border-slate-200/90 rounded-2xl flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full border border-slate-200 overflow-hidden bg-slate-100 shrink-0">
                    <img
                      src={getSafeAvatar(user?.avatar_path)}
                      alt={user?.full_name || t('nav.memberProfile')}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-xs text-slate-900 truncate">
                      {user?.full_name || t('nav.memberProfile')}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono truncate">
                      {user?.student_id || 'ISIMS Student'}
                    </div>
                  </div>
                </div>
                <Link
                  href="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors"
                >
                  Profile →
                </Link>
              </div>

              <LanguageSwitcher variant="mobile" />

              {navigationSections.map((sec) => (
                <div key={sec.title} className="flex flex-col gap-1.5">
                  <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 px-1">
                    {sec.title}
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 overflow-hidden shadow-2xs">
                    {sec.items.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setIsMenuOpen(false)}
                          className={`p-3 flex items-center justify-between gap-3 transition-colors active:bg-slate-100 ${
                            isActive ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                isActive
                                  ? 'bg-[#0b6b4d] text-white'
                                  : 'bg-slate-100/80 text-slate-600'
                              }`}
                            >
                              <span className="material-symbols-outlined text-[19px]">{item.icon}</span>
                            </div>
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`text-xs truncate ${
                                    isActive ? 'font-bold text-emerald-950' : 'font-semibold text-slate-900'
                                  }`}
                                >
                                  {item.label}
                                </span>
                                {item.badge && (
                                  <span className="px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 text-[10px] font-semibold tabular-nums">
                                    {item.badge}
                                  </span>
                                )}
                              </div>
                              {item.desc && (
                                <span className="text-[11px] text-slate-500 truncate">{item.desc}</span>
                              )}
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
