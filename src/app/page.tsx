'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import { getSafeAvatar } from '@/lib/constants/avatars';
import { getRankLevel, RANK_LEVELS, Task } from '@/types/database.types';
import {
  CheckCircle,
  Clock,
  ArrowRight,
  Plus,
  Pin,
  QrCode,
  Award,
  Trophy,
  CheckCircle2,
  MapPin,
  X,
  Bell,
  Check,
  Calendar,
} from 'lucide-react';
import { canUserVerifyTask, canUserViewTask, isAssignedToUser } from '@/lib/permissions/task-workflow';
import { resolveBaseBureauPosition } from '@/lib/permissions/roles';
import MemberQRCard from '@/components/attendance/MemberQRCard';
import CreateSessionModal from '@/components/attendance/CreateSessionModal';
import Modal from '@/components/ui/Modal';
import {
  BureauPositionSelector,
  PresidentCockpit,
  VicePresidentCockpit,
  TreasurerCockpit,
  TrainingInnovationCockpit,
  HrManagerCockpit,
  MarketingCockpit,
  SustainableCampusCockpit,
  PartnershipsCockpit,
  SecretaryGeneralCockpit,
  EventsManagerCockpit,
  ProjectManagerCockpit,
  CommsEngagementCockpit,
} from '@/components/dashboard/BureauWorkspaces';

export default function DashboardPage() {
  const { t, locale } = useTranslation();
  const {
    user,
    activeRole,
    activeBureauPosition,
    setActiveBureauPosition,
    userBureauPositions,
    bureauMembers,
    members,
    isAdmin,
    tasks,
    events,
    announcements,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    memberXpList,
    userAchievements,
    submitTaskForVerification,
    verifyTask,
    addTask,
  } = useAuth();

  const [showQRModal, setShowQRModal] = useState(false);
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [showNewSessionModal, setShowNewSessionModal] = useState(false);
  const [taskFilter, setTaskFilter] = useState<'all' | 'todo' | 'in_progress' | 'waiting_verification' | 'done'>('all');
  const [greetingText, setGreetingText] = useState('');
  const [todayLabel, setTodayLabel] = useState('');

  // Task creation form state
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [newTaskReqVerify, setNewTaskReqVerify] = useState(true);

  // Review modal state
  const [reviewTask, setReviewTask] = useState<Task | null>(null);
  const [reviewReason, setReviewReason] = useState('');

  useEffect(() => {
    const now = new Date();
    const hour = now.getHours();
    if (locale === 'fr') {
      if (hour < 12) setGreetingText('Bonjour');
      else if (hour < 18) setGreetingText('Bon après-midi');
      else setGreetingText('Bonsoir');
    } else if (locale === 'ar-TN') {
      if (hour < 12) setGreetingText('صباح الخير');
      else setGreetingText('مساء الخير');
    } else {
      if (hour < 12) setGreetingText('Good morning');
      else if (hour < 18) setGreetingText('Good afternoon');
      else setGreetingText('Good evening');
    }

    const intlLocale = locale === 'ar-TN' ? 'ar-TN' : locale === 'fr' ? 'fr-FR' : 'en-US';
    setTodayLabel(
      now.toLocaleDateString(intlLocale, {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      })
    );
  }, [locale]);

  // Compute User XP & Rank
  const currentUserId = user?.id || 'usr-admin-001';
  const myXpData = memberXpList.find((mxp) => mxp.user_id === user?.id) ||
    memberXpList.find((mxp) => mxp.user_id === currentUserId) || {
      user_id: currentUserId,
      total_xp: 0,
      completed_tasks_count: 0,
      updated_at: '2026-01-01T00:00:00.000Z',
    };

  const myRankLevel = getRankLevel(myXpData.total_xp);
  const sortedLeaderboard = [...memberXpList].sort((a, b) => b.total_xp - a.total_xp);
  const myLeaderboardRank = sortedLeaderboard.findIndex((m) => m.user_id === (user?.id || currentUserId)) + 1 || 1;

  // Deduplicate and filter badges for current user
  const myAchievements = React.useMemo(() => {
    const userFiltered = userAchievements.filter(
      (ach) => !ach.user_id || ach.user_id === user?.id || (!user && ach.user_id === currentUserId)
    );
    const seen = new Set<string>();
    return userFiltered.filter((ach) => {
      if (seen.has(ach.achievement_key)) return false;
      seen.add(ach.achievement_key);
      return true;
    });
  }, [userAchievements, user, currentUserId]);

  // Calculate XP progress to next level
  const currentLevelIndex = RANK_LEVELS.findIndex((lvl) => lvl.name === myRankLevel.name);
  const nextLevel = currentLevelIndex < RANK_LEVELS.length - 1 ? RANK_LEVELS[currentLevelIndex + 1] : null;
  const progressPercent = nextLevel
    ? Math.min(100, Math.round(((myXpData.total_xp - myRankLevel.minXp) / (nextLevel.minXp - myRankLevel.minXp)) * 100))
    : 100;

  // Bureau user IDs for strict task visibility & verification rules
  const bureauUserIds = React.useMemo(() => {
    const set = new Set<string>();
    for (const bm of bureauMembers || []) {
      if (bm.user_id) set.add(bm.user_id);
    }
    for (const m of members || []) {
      if (
        (bureauMembers || []).some(
          (bm) => bm.user_id === m.id || (bm.email && m.email && bm.email.toLowerCase() === m.email.toLowerCase())
        )
      ) {
        set.add(m.id);
      }
    }
    return set;
  }, [bureauMembers, members]);

  // Filter "My Tasks" strictly to tasks actually assigned to this user (never tasks they launched for others)
  const memberTasks = tasks.filter((tk) => {
    const canSee = canUserViewTask(tk, user?.id, activeRole, isAdmin, userBureauPositions || [], bureauUserIds);
    if (!canSee) return false;
    if (!isAssignedToUser(tk, user?.id, activeRole, bureauUserIds)) return false;
    if (taskFilter === 'all') return true;
    return tk.status === taskFilter;
  });

  // Only tasks this user is strictly authorized to verify (never self; Bureau tasks require President/Creator)
  const pendingVerifications = tasks.filter((tk) =>
    canUserVerifyTask(tk, user?.id, activeRole, isAdmin, userBureauPositions || [], bureauUserIds)
  );

  // Unread in-app notifications surfaced directly in the Bureau workspace
  const unreadNotifications = React.useMemo(
    () => (notifications || []).filter((n) => !n.is_read && !n.read_at),
    [notifications]
  );

  const nextEvent = events[0];
  const pinnedAnnouncement = announcements.find((a) => a.is_pinned) || announcements[0];

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim() || undefined,
      status: 'todo',
      priority: newTaskPriority,
      creator_id: user?.id || 'usr-default',
      requires_verification: newTaskReqVerify,
      due_at: new Date(Date.now() + 86400000 * 3).toISOString(),
    });
    setNewTaskTitle('');
    setNewTaskDesc('');
    setShowNewTaskModal(false);
  };

  // Determine which bureau cockpit to display
  const currentBureauPos =
    activeBureauPosition !== 'all' ? activeBureauPosition : userBureauPositions[0] || 'vice_president';

  const renderBureauCockpit = (pos: string) => {
    const basePos = resolveBaseBureauPosition(pos);
    switch (basePos) {
      case 'president':
        return <PresidentCockpit />;
      case 'treasurer':
        return <TreasurerCockpit />;
      case 'training_innovation':
        return <TrainingInnovationCockpit />;
      case 'hr_manager':
        return <HrManagerCockpit />;
      case 'events_manager':
        return <EventsManagerCockpit />;
      case 'project_manager':
        return <ProjectManagerCockpit />;
      case 'secretary_general':
        return <SecretaryGeneralCockpit />;
      case 'marketing_design_manager':
        return <MarketingCockpit />;
      case 'sustainable_campus_manager':
        return <SustainableCampusCockpit />;
      case 'communication_engagement_manager':
        return <CommsEngagementCockpit />;
      case 'partnerships_sponsorship_manager':
        return <PartnershipsCockpit />;
      case 'coordinatrice_du_sud':
        return <PresidentCockpit />;
      case 'vice_president':
      default:
        return <VicePresidentCockpit />;
    }
  };

  const firstName = user?.full_name?.split(' ')[0] || 'there';

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 flex flex-col gap-4 sm:gap-5 max-w-4xl mx-auto w-full stagger-children">
        {/* =========================================================================
            1. PERSONAL GREETING & QUICK CREDENTIALS
        ========================================================================= */}
        <section className="surface-card p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <Link href="/profile" className="relative shrink-0 group">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 transition-transform duration-200 group-hover:scale-[1.03]">
                  <img
                    alt={user?.full_name || 'Member'}
                    className="w-full h-full object-cover"
                    src={getSafeAvatar(user?.avatar_path)}
                  />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
              </Link>

              <div className="min-w-0 flex-1">
                {todayLabel && (
                  <div className="text-[11px] font-medium text-slate-400 mb-0.5">{todayLabel}</div>
                )}
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-bold text-base sm:text-xl text-slate-900 tracking-[-0.02em] truncate">
                    {greetingText ? `${greetingText}, ${firstName}` : t('dashboard.welcome', { name: firstName })}
                  </h1>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[11px] font-semibold capitalize">
                    {activeRole === 'bureau' ? currentBureauPos.replace(/_/g, ' ') : activeRole}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 flex-wrap">
                  <span className="font-mono text-[11px] text-slate-600">{user?.student_id || 'ISIMS Student'}</span>
                  <span className="text-slate-300">·</span>
                  <span className="truncate max-w-[220px] sm:max-w-none">
                    {user?.study_field || 'Computer Science & Multimedia'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowQRModal(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold transition-colors shadow-2xs"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>{t('attendance.myQrTab')}</span>
              </button>
              <Link
                href="/ranking"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200/90 transition-colors tabular-nums"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-600" />
                <span>Rank #{myLeaderboardRank}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. CONTRIBUTION & XP PROGRESS
        ========================================================================= */}
        <section className="surface-card p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[#0b6b4d] flex items-center justify-center shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-medium text-slate-500">{t('ranking.tier')}</div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900">{myRankLevel.name}</span>
                  <span className="px-2 py-0.2 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 tabular-nums">
                    {myXpData.total_xp} XP
                  </span>
                </div>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-xs text-slate-600 font-medium tabular-nums">
                {nextLevel ? `${nextLevel.minXp - myXpData.total_xp} XP until ${nextLevel.name}` : 'Top tier reached'}
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums">
                #{myLeaderboardRank} on chapter leaderboard
              </div>
            </div>
          </div>

          {/* Smooth Progress Bar */}
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-[#0b6b4d] h-full rounded-full transition-all duration-700 ease-out"
              style={{ width: `${Math.max(progressPercent, myXpData.total_xp > 0 ? 6 : 0)}%` }}
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs flex-wrap gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-medium text-slate-500">Milestones:</span>
              {myAchievements.length > 0 ? (
                myAchievements.map((ach) => (
                  <span
                    key={ach.id || `${ach.user_id || 'usr'}-${ach.achievement_key}`}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50/70 text-amber-900 text-[11px] font-medium border border-amber-200/70"
                  >
                    <span>{ach.metadata?.title || ach.achievement_key.replace(/_/g, ' ')}</span>
                  </span>
                ))
              ) : (
                <span className="text-slate-400 text-[11px]">Complete assigned tasks & attend sessions to unlock</span>
              )}
            </div>
            <Link
              href="/ranking"
              className="text-[#0b6b4d] font-semibold hover:text-[#08543c] inline-flex items-center gap-1 group"
            >
              <span>{t('ranking.leaderboard')}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 rtl:rotate-180" />
            </Link>
          </div>
        </section>

        {/* =========================================================================
            2.5 BUREAU IN-APP NOTIFICATIONS (No Email Spam — Surfaced Directly in Bureau)
        ========================================================================= */}
        {(activeRole === 'bureau' || activeRole === 'admin') && unreadNotifications.length > 0 && (
          <section className="rounded-2xl p-4 bg-emerald-50/50 border border-emerald-200/80 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-emerald-100 text-[#0b6b4d] flex items-center justify-center shrink-0">
                  <Bell className="w-3.5 h-3.5" />
                </span>
                <div>
                  <h2 className="font-bold text-xs text-slate-900">
                    Bureau Notifications ({unreadNotifications.length} unread)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Live activity alerts — emails are reserved for urgent items only
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => markAllNotificationsRead()}
                  className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 px-2 py-1 rounded-lg hover:bg-white/80 transition-colors"
                >
                  Mark all read
                </button>
                <Link href="/notifications" className="text-[11px] font-semibold text-[#0b6b4d] hover:underline">
                  All
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {unreadNotifications.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  className="bg-white p-3 rounded-xl border border-emerald-200/60 flex items-start justify-between gap-2.5 shadow-2xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-xs text-slate-900 truncate">{n.title}</p>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{n.body}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {n.target_type === 'task' && (
                      <Link
                        href="/tasks"
                        onClick={() => markNotificationRead(n.id)}
                        className="px-2 py-1 rounded-lg bg-emerald-50 text-[#0b6b4d] hover:bg-emerald-100 text-[10px] font-semibold"
                      >
                        Open
                      </Link>
                    )}
                    <button
                      onClick={() => markNotificationRead(n.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                      title="Mark as read"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* =========================================================================
            3. PENDING TASK REVIEWS (Bureau & Admins Only)
        ========================================================================= */}
        {(activeRole === 'bureau' || activeRole === 'admin') && pendingVerifications.length > 0 && (
          <section className="rounded-2xl p-4 bg-amber-50/60 border border-amber-200/80 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <h2 className="font-semibold text-xs text-amber-950">
                  Tasks waiting for review ({pendingVerifications.length})
                </h2>
              </div>
              <Link href="/tasks" className="text-[11px] font-semibold text-amber-800 hover:underline">
                View all
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {pendingVerifications.slice(0, 3).map((tk) => (
                <div
                  key={tk.id}
                  className="bg-white p-3.5 rounded-xl border border-amber-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-xs sm:text-sm text-slate-900 block truncate">
                      {tk.title}
                    </span>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                      <span className="capitalize">{tk.priority} priority</span>
                      <span>·</span>
                      <span>Ready for sign-off</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setReviewTask(tk)}
                      className="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
                    >
                      Ask for changes
                    </button>
                    <button
                      onClick={() => verifyTask(tk.id, true)}
                      className="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* =========================================================================
            4. BUREAU / ADMIN WORKSPACE COCKPIT
        ========================================================================= */}
        {activeRole === 'admin' || (activeRole === 'bureau' && userBureauPositions.includes('coordinatrice_du_sud')) ? (
          <section className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
              <div>
                <h2 className="font-bold text-sm text-slate-900 tracking-tight">
                  {activeRole === 'admin' ? 'Bureau Workspaces' : 'Regional Supervisor Oversight'}
                </h2>
                <p className="text-[11px] text-slate-500">Inspect or coordinate any executive role</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowNewSessionModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-[#0b6b4d] border border-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>New Session</span>
                </button>
                <Link
                  href="/tasks"
                  className="px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New task</span>
                </Link>
              </div>
            </div>

            <BureauPositionSelector />
            <div key={activeBureauPosition} className="animate-card-rise">
              {renderBureauCockpit(activeBureauPosition !== 'all' ? activeBureauPosition : 'vice_president')}
            </div>
          </section>
        ) : activeRole === 'bureau' ? (
          <section className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
              <div>
                <h2 className="font-bold text-sm text-slate-900 tracking-tight">Role Workspace</h2>
                <p className="text-[11px] text-slate-500">Your executive tools and active follow-ups</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowNewSessionModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-[#0b6b4d] border border-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>New Session</span>
                </button>
                <Link
                  href="/tasks"
                  className="px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Assign task</span>
                </Link>
              </div>
            </div>

            {userBureauPositions.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {userBureauPositions.map((posKey) => {
                  const isSelected = currentBureauPos === posKey;
                  return (
                    <button
                      key={posKey}
                      onClick={() => setActiveBureauPosition(posKey as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all shrink-0 border ${
                        isSelected
                          ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                          : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
                      }`}
                    >
                      {posKey.replace(/_/g, ' ')}
                    </button>
                  );
                })}
              </div>
            )}

            <div key={currentBureauPos} className="animate-card-rise">
              {renderBureauCockpit(currentBureauPos)}
            </div>
          </section>
        ) : null}

        {/* =========================================================================
            5. MY TASKS LIST
        ========================================================================= */}
        <section className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">{t('tasks.title')}</h2>
              <span className="px-2 py-0.2 rounded-md bg-slate-200/70 text-slate-700 tabular-nums text-xs font-semibold">
                {memberTasks.length}
              </span>
            </div>

            {/* Scrollable Segmented Filter on Mobile */}
            <div className="flex items-center bg-slate-200/60 p-1 rounded-xl overflow-x-auto no-scrollbar text-xs font-medium max-w-full">
              {(
                [
                  { key: 'all', label: t('tasks.filterAll') },
                  { key: 'todo', label: t('tasks.statusToDo') },
                  { key: 'in_progress', label: t('tasks.statusInProgress') },
                  { key: 'waiting_verification', label: t('tasks.statusInReview') },
                  { key: 'done', label: t('tasks.statusCompleted') },
                ] as const
              ).map((f) => (
                <button
                  key={f.key}
                  onClick={() => setTaskFilter(f.key)}
                  className={`px-2.5 py-1 rounded-lg transition-all shrink-0 whitespace-nowrap ${
                    taskFilter === f.key
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {memberTasks.length > 0 ? (
              memberTasks.map((tk) => {
                const isDone = tk.status === 'done';
                const isWaiting = tk.status === 'waiting_verification';

                return (
                  <div
                    key={tk.id}
                    className="surface-interactive p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        onClick={() => {
                          if (!isDone && !isWaiting) {
                            submitTaskForVerification(tk.id);
                          }
                        }}
                        disabled={isWaiting}
                        aria-label="Mark task complete"
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-all shrink-0 ${
                          isDone
                            ? 'bg-[#0b6b4d] border-[#0b6b4d] text-white animate-check-pop'
                            : isWaiting
                            ? 'bg-amber-50 border-amber-300 text-amber-600'
                            : 'border-slate-300 hover:border-[#0b6b4d] bg-white text-transparent hover:text-emerald-600/40'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle className="w-3.5 h-3.5 text-white" />
                        ) : isWaiting ? (
                          <Clock className="w-3 h-3 text-amber-600" />
                        ) : (
                          <span className="text-[10px] font-bold">✓</span>
                        )}
                      </button>

                      <div className="flex flex-col min-w-0 flex-1">
                        <span
                          className={`text-xs sm:text-sm font-semibold leading-snug ${
                            isDone ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {tk.title}
                        </span>

                        {tk.description && (
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2 sm:line-clamp-1">{tk.description}</p>
                        )}

                        {tk.rejection_reason && (
                          <div className="mt-2 p-2 rounded-lg bg-rose-50 border border-rose-200/70 text-rose-800 text-[11px]">
                            <span className="font-semibold">Changes requested:</span> {tk.rejection_reason}
                          </div>
                        )}

                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold capitalize ${
                              tk.priority === 'urgent'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200/60'
                                : tk.priority === 'high'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200/60'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {tk.priority}
                          </span>

                          {tk.due_at && (
                            <span className="text-[11px] text-slate-500 tabular-nums inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" />
                              Due {new Date(tk.due_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          )}

                          {tk.xp_awarded && (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-semibold">
                              +XP credited
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center justify-end sm:flex-col sm:items-end gap-1 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      {isWaiting ? (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/70 text-[11px] font-medium">
                          In review
                        </span>
                      ) : isDone ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] font-medium">
                          Completed
                        </span>
                      ) : (
                        <button
                          onClick={() => submitTaskForVerification(tk.id)}
                          className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold transition-colors"
                        >
                          Mark done
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="surface-card p-8 text-center text-slate-400 text-xs">
                No tasks in this view right now.
              </div>
            )}
          </div>
        </section>

        {/* =========================================================================
            6. UPCOMING EVENT & LATEST CLUB NOTICE
        ========================================================================= */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {nextEvent && (
            <Link
              href="/events"
              className="surface-interactive p-4 sm:p-5 flex flex-col justify-between gap-3 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-md">
                  Next Event
                </span>
                <span className="text-xs text-slate-500 tabular-nums font-medium">
                  {new Date(nextEvent.starts_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 leading-snug group-hover:text-[#0b6b4d] transition-colors">
                  {nextEvent.title}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">{nextEvent.description}</p>
              </div>
              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium inline-flex items-center gap-1 truncate">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{nextEvent.location}</span>
                </span>
                <span className="text-[#0b6b4d] font-semibold shrink-0 inline-flex items-center gap-0.5">
                  Details
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          )}

          {pinnedAnnouncement && (
            <Link
              href="/announcements"
              className="surface-interactive p-4 sm:p-5 flex flex-col justify-between gap-3 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-semibold text-amber-900 bg-amber-50 border border-amber-200/70 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
                  <Pin className="w-3 h-3 text-amber-600" />
                  Pinned Notice
                </span>
                <span className="text-xs text-slate-400">Club Bulletin</span>
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 leading-snug group-hover:text-[#0b6b4d] transition-colors">
                  {pinnedAnnouncement.title}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">{pinnedAnnouncement.body}</p>
              </div>
              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">From the Bureau</span>
                <span className="text-[#0b6b4d] font-semibold inline-flex items-center gap-0.5">
                  Read notice
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          )}
        </section>
      </div>

      {/* =========================================================================
          REVISION / REJECTION FEEDBACK MODAL
      ========================================================================= */}
      <Modal
        isOpen={Boolean(reviewTask)}
        onClose={() => setReviewTask(null)}
        maxWidth="sm"
        title="Ask for changes"
        subtitle="Send clear revision notes to the assignee"
        footer={
          <>
            <button
              type="button"
              onClick={() => setReviewTask(null)}
              className="px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!reviewReason.trim()}
              onClick={async () => {
                if (!reviewTask) return;
                await verifyTask(reviewTask.id, false, reviewReason);
                setReviewTask(null);
                setReviewReason('');
              }}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
            >
              Send note
            </button>
          </>
        }
      >
        {reviewTask && (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-slate-500 leading-relaxed">
              Leave a quick note on <strong className="text-slate-800">{reviewTask.title}</strong> so the assignee knows what to update.
            </p>
            <textarea
              rows={3}
              required
              value={reviewReason}
              onChange={(e) => setReviewReason(e.target.value)}
              placeholder="e.g. Please attach the signed receipt before closing."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
            />
          </div>
        )}
      </Modal>

      {/* =========================================================================
          TASK CREATION MODAL (Bureau & Admin only)
      ========================================================================= */}
      <Modal
        isOpen={showNewTaskModal}
        onClose={() => setShowNewTaskModal(false)}
        maxWidth="lg"
        icon={<Plus className="w-4 h-4" />}
        title="New Chapter Task"
        subtitle="Create an actionable item and set XP priority"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowNewTaskModal(false)}
              className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="dashboard-create-task-form"
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0b6b4d] text-white hover:bg-[#08543c] shadow-xs"
            >
              Create task
            </button>
          </>
        }
      >
        <form id="dashboard-create-task-form" onSubmit={handleCreateTask} className="flex flex-col gap-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700">Title *</label>
            <input
              type="text"
              required
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="e.g. Coordinate tree saplings delivery with CRDA"
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Details (optional)</label>
            <textarea
              rows={3}
              value={newTaskDesc}
              onChange={(e) => setNewTaskDesc(e.target.value)}
              placeholder="Add context, links, or deliverables..."
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
            <div>
              <label className="text-xs font-semibold text-slate-700">Priority</label>
              <select
                value={newTaskPriority}
                onChange={(e) => setNewTaskPriority(e.target.value as any)}
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              >
                <option value="low">Low (10 XP)</option>
                <option value="medium">Medium (10 XP)</option>
                <option value="high">High (20 XP)</option>
                <option value="urgent">Urgent (20 XP)</option>
              </select>
            </div>

            <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={newTaskReqVerify}
                onChange={(e) => setNewTaskReqVerify(e.target.checked)}
                className="rounded text-[#0b6b4d] focus:ring-emerald-600"
              />
              <span className="font-medium">Require review before XP</span>
            </label>
          </div>
        </form>
      </Modal>

      {/* QR Pass Modal */}
      <Modal
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
        maxWidth="md"
        icon={<QrCode className="w-4 h-4" />}
        title="Member Attendance Pass"
        subtitle="Present at physical sessions for instant check-in"
      >
        <MemberQRCard user={user} bureauPositions={userBureauPositions} />
      </Modal>

      {/* New Physical Session Modal (Bureau & Admin) */}
      <CreateSessionModal
        isOpen={showNewSessionModal}
        onClose={() => setShowNewSessionModal(false)}
      />
    </AppShell>
  );
}
