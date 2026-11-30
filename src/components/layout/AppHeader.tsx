'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, ActiveRole } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import LanguageSwitcher from '@/components/i18n/LanguageSwitcher';
import { isSuperAdminEmail } from '@/lib/constants/auth';
import { getSafeAvatar } from '@/lib/constants/avatars';
import { NotificationItem } from '@/types/database.types';
import {
  Bell,
  Shield,
  ExternalLink,
  ChevronDown,
  Calendar,
  CheckSquare,
  Megaphone,
  Award,
  AlertTriangle,
  Sparkles,
  Check,
} from 'lucide-react';

export default function AppHeader() {
  const router = useRouter();
  const { t } = useTranslation();
  const {
    user,
    activeRole,
    setActiveRole,
    activeBureauPosition,
    setActiveBureauPosition,
    bureauMembers,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    isRealAdmin,
  } = useAuth();

  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifPanel, setShowNotifPanel] = useState(false);

  const roleRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setShowRoleDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifPanel(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowRoleDropdown(false);
        setShowNotifPanel(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const unreadCount = unreadNotificationCount ?? notifications.filter((n) => !n.is_read && !n.read_at).length;
  const isSuperAdmin = isRealAdmin || isSuperAdminEmail(user?.email);

  const handleNotificationClick = (n: NotificationItem) => {
    markNotificationRead(n.id);
    setShowNotifPanel(false);
    if (n.destination_url) {
      router.push(n.destination_url);
    }
  };

  const getCategoryIcon = (category?: string) => {
    switch (category) {
      case 'meetings':
        return <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />;
      case 'tasks':
      case 'deadlines':
        return <CheckSquare className="w-3.5 h-3.5 text-emerald-700 shrink-0" />;
      case 'events':
        return <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
      case 'announcements':
        return <Megaphone className="w-3.5 h-3.5 text-indigo-600 shrink-0" />;
      case 'xp_achievements':
        return <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
      case 'system_alerts':
      case 'bureau_updates':
        return <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />;
      default:
        return <Bell className="w-3.5 h-3.5 text-slate-500 shrink-0" />;
    }
  };

  const allRoleOptions: { key: ActiveRole; label: string; desc: string; icon: string }[] = [
    { key: 'admin', label: 'Club Administrator', desc: 'Full club settings, roles & approvals', icon: 'shield_person' },
    { key: 'member', label: 'Student Member', desc: 'Personal tasks, events & QR pass', icon: 'person' },
    { key: 'lead', label: 'Department Lead', desc: 'Department team & project coordination', icon: 'stars' },
    { key: 'bureau', label: 'Bureau Officer', desc: 'Executive workspaces & publishing', icon: 'verified_user' },
  ];

  const roleOptions = allRoleOptions.filter((r) => r.key !== 'admin' || isSuperAdmin);

  const bureauPositionBase = [
    { key: 'president', label: 'President', icon: 'verified' },
    { key: 'vice_president', label: 'Vice President', icon: 'shield_with_heart' },
    { key: 'secretary_general', label: 'Secretary General', icon: 'history_edu' },
    { key: 'treasurer', label: 'Treasurer', icon: 'payments' },
    { key: 'training_innovation', label: 'Training & Innovation', icon: 'psychology' },
    { key: 'hr_manager', label: 'HR Manager', icon: 'badge' },
    { key: 'marketing_design_manager', label: 'Marketing & Design', icon: 'palette' },
    { key: 'sustainable_campus_manager', label: 'Sustainable Campus', icon: 'eco' },
    { key: 'communication_engagement_manager', label: 'Comms & Engagement', icon: 'campaign' },
    { key: 'events_manager', label: 'Events Manager', icon: 'event' },
    { key: 'project_manager', label: 'Project Manager', icon: 'rocket_launch' },
    { key: 'partnerships_sponsorship_manager', label: 'Partnerships', icon: 'handshake' },
    { key: 'all', label: 'All Bureau Workspaces', icon: 'dashboard' },
  ];

  const bureauPositionList = bureauPositionBase.map((item) => {
    if (item.key === 'all') return item;
    const bm = bureauMembers.find((m) => m.position_key === item.key);
    const holder = bm?.member_name && bm.member_name !== 'Unassigned' ? ` · ${bm.member_name.split(' ')[0]}` : '';
    return {
      ...item,
      label: `${item.label}${holder}`,
    };
  });

  const currentDisplayTitle = (() => {
    if (activeRole === 'admin') return 'Admin';
    if (activeRole === 'member') return 'Member view';
    if (activeRole === 'lead') return 'Lead view';
    if (activeRole === 'bureau') {
      if (activeBureauPosition === 'all') return 'Bureau (All)';
      const found = bureauPositionBase.find((p) => p.key === activeBureauPosition);
      return found ? found.label : activeBureauPosition.replace(/_/g, ' ');
    }
    return activeRole;
  })();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pt-safe bg-white/90 backdrop-blur-lg border-b border-slate-200/80">
      <div className="h-14 px-3.5 sm:px-6 max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Club Identity */}
        <Link href="/" className="flex items-center gap-2.5 min-w-0 group">
          <div className="w-8 h-8 rounded-lg bg-[#0b6b4d] text-white flex items-center justify-center font-bold text-xs tracking-tight shrink-0 shadow-xs transition-transform duration-200 group-hover:scale-105">
            3Z
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[13.5px] sm:text-sm tracking-[-0.02em] text-slate-900 truncate">
                3ZERO Club
              </span>
              <span className="hidden xs:inline-block sm:inline-block text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/70 px-1.5 py-0.2 rounded">
                ISIMS
              </span>
            </div>
            <span className="text-[10.5px] text-slate-500 truncate hidden sm:block">
              Sfax University Chapter
            </span>
          </div>
        </Link>

        {/* Center: Role Switcher (Admin Only) */}
        {isSuperAdmin && (
          <div className="relative" ref={roleRef}>
            <button
              onClick={() => {
                setShowRoleDropdown((prev) => !prev);
                setShowNotifPanel(false);
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all ${
                activeRole === 'admin'
                  ? 'bg-slate-50/80 hover:bg-slate-100 border-slate-200/90 text-slate-700 font-medium'
                  : 'bg-amber-50 hover:bg-amber-100/80 border-amber-300 text-amber-950 font-semibold'
              }`}
              title={t('nav.switchRoleSimulation')}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  activeRole === 'admin' ? 'bg-emerald-600' : 'bg-amber-600'
                }`}
              />
              <span className="truncate max-w-[96px] sm:max-w-[180px]">{currentDisplayTitle}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
                  showRoleDropdown ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showRoleDropdown && (
              <div className="fixed left-3 right-3 top-[3.75rem] sm:absolute sm:top-full sm:mt-2 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto sm:w-80 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 z-50 max-h-[80vh] overflow-y-auto no-scrollbar animate-dropdown">
                {activeRole !== 'admin' && (
                  <div className="mb-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-amber-950">Role preview active</span>
                    <button
                      onClick={() => {
                        setActiveRole('admin');
                        setActiveBureauPosition('all');
                        setShowRoleDropdown(false);
                      }}
                      className="px-2.5 py-1 rounded-md bg-amber-700 hover:bg-amber-800 text-white text-[10px] font-semibold transition-colors"
                    >
                      Back to Admin
                    </button>
                  </div>
                )}

                <div className="px-2.5 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  View workspace as
                </div>
                <div className="flex flex-col gap-0.5">
                  {roleOptions.map((role) => {
                    const isCurrent = activeRole === role.key && (role.key !== 'bureau' || activeBureauPosition === 'all');
                    return (
                      <button
                        key={role.key}
                        onClick={() => {
                          setActiveRole(role.key);
                          if (role.key !== 'bureau') {
                            setActiveBureauPosition('all');
                          }
                          setShowRoleDropdown(false);
                        }}
                        className={`w-full text-left p-2 rounded-xl flex items-center gap-2.5 transition-colors ${
                          isCurrent
                            ? 'bg-emerald-50/90 text-emerald-950 font-semibold'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[17px] text-emerald-700 shrink-0">
                          {role.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium leading-tight">{role.label}</div>
                          <div className="text-[10.5px] text-slate-500 truncate mt-0.5">{role.desc}</div>
                        </div>
                        {isCurrent && <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                <div className="px-2.5 pt-2.5 pb-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider border-t border-slate-100 mt-1.5">
                  Bureau positions
                </div>
                <div className="grid grid-cols-1 gap-0.5">
                  {bureauPositionList.map((bp) => {
                    const isSelected = activeRole === 'bureau' && activeBureauPosition === bp.key;
                    return (
                      <button
                        key={bp.key}
                        onClick={() => {
                          setActiveRole('bureau');
                          setActiveBureauPosition(bp.key as any);
                          setShowRoleDropdown(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 text-xs transition-colors ${
                          isSelected
                            ? 'bg-[#0b6b4d] text-white font-semibold'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="material-symbols-outlined text-[15px] shrink-0">{bp.icon}</span>
                          <span className="truncate">{bp.label}</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isSuperAdmin && activeRole === 'admin' && (
            <Link
              href="/admin/roles"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 text-xs font-medium transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-emerald-700" />
              <span>{t('nav.roles')}</span>
            </Link>
          )}

          <LanguageSwitcher variant="header" />

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => {
                setShowNotifPanel((prev) => !prev);
                setShowRoleDropdown(false);
              }}
              aria-label={t('notifications.title')}
              className={`w-8 h-8 sm:w-9 sm:h-9 relative flex items-center justify-center rounded-lg border transition-colors ${
                showNotifPanel
                  ? 'bg-slate-100 border-slate-300 text-slate-900'
                  : 'bg-white border-slate-200/90 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-600 ring-2 ring-white" />
              )}
            </button>

            {showNotifPanel && (
              <div className="fixed left-3 right-3 top-[3.75rem] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-3 z-50 animate-dropdown">
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs text-slate-900">{t('notifications.title')}</span>
                    {unreadCount > 0 ? (
                      <span className="px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-700 text-[10px] font-semibold tabular-nums">
                        {t('nav.newNotificationsCount', { count: unreadCount })}
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium">
                        {t('nav.allCaughtUp')}
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-medium text-emerald-700 hover:text-emerald-900 transition-colors"
                    >
                      {t('common.markAllRead')}
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-1 max-h-80 overflow-y-auto py-2 no-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      {t('nav.noNotifications')}
                    </div>
                  ) : (
                    notifications.slice(0, 8).map((n) => {
                      const isUnread = !n.is_read && !n.read_at;
                      return (
                        <div
                          key={n.id}
                          onClick={() => handleNotificationClick(n)}
                          className={`p-2.5 rounded-xl text-left transition-colors cursor-pointer flex items-start gap-2.5 ${
                            isUnread
                              ? 'bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100/80'
                              : 'hover:bg-slate-50 border border-transparent'
                          }`}
                        >
                          <div className="p-1.5 rounded-lg bg-white border border-slate-200/70 shrink-0 mt-0.5">
                            {getCategoryIcon(n.category)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-xs font-semibold text-slate-900 truncate">
                                {n.title}
                              </span>
                              {n.priority === 'urgent' && (
                                <span className="px-1.5 py-0.2 rounded bg-rose-100 text-rose-700 text-[9px] font-semibold shrink-0">
                                  {t('common.urgent')}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-600 line-clamp-2 mt-0.5 leading-relaxed">
                              {n.description || n.body}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-400">
                              <span className="capitalize">{n.category?.replace('_', ' ') || 'Update'}</span>
                              <span>·</span>
                              <span>
                                {n.created_at
                                  ? new Date(n.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })
                                  : t('time.now')}
                              </span>
                            </div>
                          </div>
                          {isUnread && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-2" />
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <Link
                    href="/notifications"
                    onClick={() => setShowNotifPanel(false)}
                    className="w-full text-center py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>{t('nav.viewAllNotifications')}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* User Avatar */}
          <Link href="/profile" className="relative shrink-0 group">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-slate-200 overflow-hidden ring-2 ring-transparent group-hover:ring-emerald-600/30 transition-all">
              <img
                src={getSafeAvatar(user?.avatar_path)}
                alt={user?.full_name || t('nav.memberProfile')}
                className="w-full h-full object-cover"
              />
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
