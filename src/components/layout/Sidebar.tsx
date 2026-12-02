'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import { canAccessAttendanceScanner } from '@/lib/attendance/attendance-auth';
import { isSuperAdminEmail } from '@/lib/constants/auth';
import { useCurrentMandate } from '@/lib/constants/mandate';
import {
  LayoutDashboard,
  CheckSquare,
  Rocket,
  Calendar,
  FileText,
  Megaphone,
  FolderLock,
  Layers,
  Users,
  ShieldCheck,
  UserCheck,
  Settings,
  Trophy,
  QrCode,
  Camera,
  BarChart3,
  ShieldAlert,
  Award,
  Vote,
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const currentMandate = useCurrentMandate();
  const { activeRole, user, isAdmin, isRealAdmin, userBureauPositions, activeBureauPosition, members, tasks } = useAuth();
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
  const pendingApprovalsCount = members?.filter((m) => m.membership?.membership_status === 'pending').length || 0;
  const openTasksCount = tasks?.filter((tk) => tk.status !== 'done').length || 0;

  const coreNavLinks = [
    { label: t('nav.dashboard'), href: '/', icon: LayoutDashboard },
    {
      label: t('nav.tasks'),
      href: '/tasks',
      icon: CheckSquare,
      badge: openTasksCount > 0 ? `${openTasksCount}` : undefined,
    },
    { label: t('nav.attendance'), href: '/attendance', icon: QrCode },
    { label: t('nav.meetings'), href: '/meetings', icon: FileText },
    { label: t('nav.ranking'), href: '/ranking', icon: Trophy },
    { label: t('nav.certificates'), href: '/certificates', icon: Award },
    { label: t('nav.polls'), href: '/polls', icon: Vote },
    { label: t('nav.events'), href: '/events', icon: Calendar },
    { label: t('nav.announcements'), href: '/announcements', icon: Megaphone },
  ];

  const bureauNavLinks = [
    ...(canScan ? [{ label: t('nav.attendanceScanner'), href: '/attendance/scanner', icon: Camera }] : []),
    ...(canSeeMemberApprovalsInBureau
      ? [
          {
            label: t('nav.memberApprovals'),
            href: '/admin/members',
            icon: UserCheck,
            badge: pendingApprovalsCount > 0 ? `${pendingApprovalsCount}` : undefined,
            alert: pendingApprovalsCount > 0,
          },
        ]
      : []),
    { label: t('nav.projects'), href: '/projects', icon: Rocket },
    { label: t('nav.documents'), href: '/documents', icon: FolderLock },
    { label: t('nav.departments'), href: '/departments', icon: Layers },
    { label: t('nav.members'), href: '/members', icon: Users },
  ];

  const adminLinks = [
    { label: t('nav.adminGovernance'), href: '/admin', icon: ShieldCheck },
    { label: t('nav.auditLogs'), href: '/admin/audit-logs', icon: ShieldAlert },
    {
      label: t('nav.memberApprovals'),
      href: '/admin/members',
      icon: UserCheck,
      badge: pendingApprovalsCount > 0 ? `${pendingApprovalsCount}` : undefined,
      alert: pendingApprovalsCount > 0,
    },
    { label: t('nav.bureauAttendance'), href: '/admin/attendance', icon: BarChart3 },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-60 bg-white/80 backdrop-blur-sm border-r border-slate-200/80 sticky top-14 h-[calc(100vh-3.5rem)] pt-4 pb-5 px-3 shrink-0">
      {/* Chapter Card */}
      <div className="px-3 py-2.5 mb-3 rounded-xl bg-white border border-slate-200/80 flex flex-col items-start gap-1.5 shadow-2xs">
        <img
          src="/logo.png"
          alt="3ZERO Campus Club ISIMS"
          className="h-8 w-auto object-contain"
        />
        <div className="text-[10.5px] text-slate-500 truncate">ISIMS Sfax · {t('nav.mandate')} {currentMandate}</div>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 flex flex-col gap-0.5 overflow-y-auto no-scrollbar pr-0.5">
        <div className="px-2.5 pt-1 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          {t('nav.home')}
        </div>
        {coreNavLinks.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex items-center justify-between px-2.5 py-2 rounded-xl text-[12.5px] transition-all duration-150 ${
                isActive
                  ? 'bg-emerald-50/80 text-emerald-950 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 font-medium'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#0b6b4d]" />
              )}
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                    isActive ? 'text-[#0b6b4d]' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-semibold tabular-nums px-1.5 py-0.2 rounded-md bg-slate-200/70 text-slate-700">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        {/* Bureau Operations */}
        {isBureauOrAdmin && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col gap-0.5">
            <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {t('nav.bureauModules')}
            </div>
            {bureauNavLinks.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex items-center justify-between px-2.5 py-2 rounded-xl text-[12.5px] transition-all duration-150 ${
                    isActive
                      ? 'bg-emerald-50/80 text-emerald-950 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 font-medium'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#0b6b4d]" />
                  )}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                        isActive
                          ? 'text-[#0b6b4d]'
                          : (item as any).alert
                          ? 'text-rose-500'
                          : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-semibold tabular-nums px-1.5 py-0.2 rounded-md ${
                        (item as any).alert
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-200/70 text-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}

        {/* Administration Section */}
        {isSuperAdmin && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col gap-0.5">
            <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {t('nav.adminControls')}
            </div>
            {adminLinks.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex items-center justify-between px-2.5 py-2 rounded-xl text-[12.5px] transition-all duration-150 ${
                    isActive
                      ? 'bg-slate-100 text-slate-950 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 font-medium'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-slate-800" />
                  )}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                        isActive ? 'text-slate-800' : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] font-semibold tabular-nums px-1.5 py-0.2 rounded-md bg-rose-100 text-rose-800">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Profile & Quick Account Switch */}
      <div className="mt-auto pt-3 border-t border-slate-100 flex flex-col gap-1">
        <Link
          href="/profile"
          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[12.5px] transition-colors ${
            pathname === '/profile'
              ? 'bg-emerald-50/80 text-emerald-950 font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 font-medium'
          }`}
        >
          <Settings className="w-4 h-4 text-slate-400" />
          <span className="truncate">{t('nav.profileAndPreferences')}</span>
        </Link>
        <div className="flex items-center justify-between px-2.5 pt-1 text-[11px] text-slate-500">
          <Link href="/signup" className="hover:text-emerald-800 transition-colors">
            {t('nav.applyToJoin')}
          </Link>
          <Link href="/login" className="hover:text-slate-900 transition-colors">
            {t('nav.switchUser')}
          </Link>
        </div>
      </div>
    </aside>
  );
}
