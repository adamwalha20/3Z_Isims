'use client';

import React, { useState, useMemo } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import { getRankLevel, RANK_LEVELS } from '@/types/database.types';
import { getSafeAvatar } from '@/lib/constants/avatars';
import {
  Trophy,
  Medal,
  Sliders,
  ShieldCheck,
  Plus,
  Edit2,
  Info,
  X,
} from 'lucide-react';

export default function RankingPage() {
  const { t } = useTranslation();
  const {
    user,
    isAdmin,
    members,
    memberXpList,
    xpTransactions,
    xpRules,
    adminAdjustXp,
    updateXpRule,
  } = useAuth();

  const [periodFilter, setPeriodFilter] = useState<'all' | 'month' | 'semester'>('all');
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);

  const [adjUserId, setAdjUserId] = useState('');
  const [adjPoints, setAdjPoints] = useState('10');
  const [adjReason, setAdjReason] = useState('');
  const [adjStatus, setAdjStatus] = useState<string | null>(null);

  const rankedMembers = useMemo(() => {
    let currentMonthStart = '';
    let semesterStart = '';
    if (periodFilter !== 'all') {
      const now = new Date();
      currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      semesterStart =
        now.getMonth() >= 8 || now.getMonth() <= 0
          ? new Date(now.getFullYear(), 8, 1).toISOString()
          : new Date(now.getFullYear(), 1, 1).toISOString();
    }

    const scoresMap = new Map<
      string,
      {
        userId: string;
        fullName: string;
        avatar: string;
        studyField: string;
        studentId: string;
        totalXp: number;
        completedTasks: number;
        lastEarnedAt: string;
        role: string;
      }
    >();

    members.forEach((m) => {
      const liveXp = memberXpList.find((x) => x.user_id === m.id);
      scoresMap.set(m.id, {
        userId: m.id,
        fullName: m.full_name,
        avatar: getSafeAvatar(m.avatar_path),
        studyField: m.study_field || 'ISIMS Student',
        studentId: m.student_id || 'ISIMS',
        totalXp: periodFilter === 'all' ? liveXp?.total_xp || 0 : 0,
        completedTasks: periodFilter === 'all' ? liveXp?.completed_tasks_count || 0 : 0,
        lastEarnedAt: liveXp?.updated_at || m.created_at,
        role: m.roles?.[0]?.display_name || 'Member',
      });
    });

    if (periodFilter !== 'all') {
      const filterBoundary = periodFilter === 'month' ? currentMonthStart : semesterStart;
      xpTransactions.forEach((tx) => {
        if (tx.created_at >= filterBoundary) {
          const existing = scoresMap.get(tx.user_id);
          if (existing) {
            existing.totalXp += tx.points;
            if (tx.source_type === 'task') {
              existing.completedTasks += 1;
            }
            if (tx.created_at > existing.lastEarnedAt) {
              existing.lastEarnedAt = tx.created_at;
            }
          }
        }
      });
    }

    const list = Array.from(scoresMap.values());
    list.sort((a, b) => {
      if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
      if (b.completedTasks !== a.completedTasks) return b.completedTasks - a.completedTasks;
      return a.fullName.localeCompare(b.fullName);
    });

    return list;
  }, [members, memberXpList, xpTransactions, periodFilter]);

  const topThree = rankedMembers.slice(0, 3);
  const myRankIndex = rankedMembers.findIndex((m) => m.userId === user?.id);
  const myRankData = myRankIndex !== -1 ? rankedMembers[myRankIndex] : null;
  const myRankLevel = myRankData ? getRankLevel(myRankData.totalXp) : RANK_LEVELS[0];

  const handleManualAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjUserId || !adjPoints || !adjReason) return;
    setAdjStatus('Saving adjustment...');
    const res = await adminAdjustXp(adjUserId, parseInt(adjPoints, 10), adjReason);
    if (res.success) {
      setAdjStatus('Adjustment saved!');
      setTimeout(() => {
        setAdjStatus(null);
        setShowAdminModal(false);
        setAdjReason('');
      }, 1200);
    } else {
      setAdjStatus(`Error: ${res.error || 'Failed'}`);
    }
  };

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 flex flex-col gap-5 max-w-4xl mx-auto w-full stagger-children">
        {/* Header & Period Switcher */}
        <section className="surface-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-700 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg sm:text-xl text-slate-900 tracking-[-0.02em]">{t('ranking.title')}</h1>
              <p className="text-xs text-slate-500 mt-0.5">{t('ranking.subtitle')}</p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap">
            <div className="flex items-center bg-slate-200/60 p-1 rounded-xl text-xs font-medium">
              {(
                [
                  { key: 'all', label: 'All time' },
                  { key: 'month', label: 'This month' },
                  { key: 'semester', label: 'Semester' },
                ] as const
              ).map((p) => (
                <button
                  key={p.key}
                  onClick={() => setPeriodFilter(p.key)}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    periodFilter === p.key
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {isAdmin && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowAdminModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-[#0b6b4d] text-white text-xs font-semibold hover:bg-[#08543c] transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adjust XP</span>
                </button>
                <button
                  onClick={() => setShowRulesModal(true)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  title="XP point rules"
                >
                  <Sliders className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Personal Standing Banner */}
        {myRankData && (
          <section className="rounded-2xl bg-[#0b6b4d] p-4 sm:p-5 text-white shadow-sm flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center font-bold text-lg tabular-nums shrink-0">
                #{myRankIndex + 1}
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-emerald-100/90 font-medium">Your current standing</div>
                <div className="font-bold text-base sm:text-lg leading-tight truncate">{myRankData.fullName}</div>
                <div className="flex items-center gap-2 mt-1 text-xs text-emerald-100/90">
                  <span className="px-2 py-0.5 rounded-md bg-white/15 text-white text-[10.5px] font-semibold">
                    {myRankLevel.name}
                  </span>
                  <span>·</span>
                  <span className="tabular-nums">{myRankData.completedTasks} tasks completed</span>
                </div>
              </div>
            </div>

            <div className="px-4 py-2.5 rounded-xl bg-black/15 border border-white/15 text-right tabular-nums ml-auto">
              <div className="text-[10.5px] text-emerald-100/80 font-medium">Total XP</div>
              <div className="text-xl sm:text-2xl font-bold leading-none mt-0.5">{myRankData.totalXp}</div>
            </div>
          </section>
        )}

        {/* Top 3 Podium */}
        {topThree.length > 0 && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {topThree.map((member, idx) => {
              const isFirst = idx === 0;
              const isSecond = idx === 1;
              const level = getRankLevel(member.totalXp);

              const cardStyle = isFirst
                ? 'border-amber-300/90 bg-gradient-to-b from-amber-50/40 to-white'
                : isSecond
                ? 'border-slate-300/80 bg-white'
                : 'border-orange-200/90 bg-white';

              const medalStyle = isFirst
                ? 'bg-amber-100 text-amber-900'
                : isSecond
                ? 'bg-slate-200 text-slate-800'
                : 'bg-orange-100 text-orange-900';

              return (
                <div
                  key={member.userId}
                  className={`p-4 sm:p-5 rounded-2xl border ${cardStyle} shadow-2xs flex flex-col justify-between gap-3 card-hover`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-1 rounded-lg ${medalStyle} font-bold text-xs inline-flex items-center gap-1 tabular-nums`}>
                      <Medal className="w-3.5 h-3.5" />
                      <span>#{idx + 1}</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold border ${level.badgeColor}`}>
                      {level.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatar}
                      alt={member.fullName}
                      className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-sm text-slate-900 truncate">{member.fullName}</h3>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{member.studyField}</p>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs tabular-nums">
                    <span className="text-slate-500">{member.completedTasks} tasks</span>
                    <span className="font-bold text-base text-slate-900">
                      {member.totalXp} <span className="text-[11px] font-medium text-slate-400">XP</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Full Leaderboard */}
        <section className="surface-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-sm text-slate-900">Chapter Standings</h2>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold tabular-nums">
                {rankedMembers.length}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 hidden sm:inline">Sorted by XP & completed tasks</span>
          </div>

          <div className="divide-y divide-slate-100">
            {rankedMembers.map((member, idx) => {
              const isMe = member.userId === user?.id;
              const level = getRankLevel(member.totalXp);

              return (
                <div
                  key={member.userId}
                  className={`p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-colors ${
                    isMe ? 'bg-emerald-50/50' : 'hover:bg-slate-50/80'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 text-center font-bold text-xs text-slate-400 tabular-nums shrink-0">
                      {idx + 1}
                    </span>

                    <img
                      src={member.avatar}
                      alt={member.fullName}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover shrink-0 border border-slate-200"
                    />

                    <div className="min-w-0 flex flex-col">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-xs sm:text-sm text-slate-900 truncate">
                          {member.fullName}
                        </span>
                        {isMe && (
                          <span className="px-1.5 py-0.2 rounded bg-[#0b6b4d] text-white text-[9.5px] font-semibold">
                            You
                          </span>
                        )}
                        <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-medium border hidden xs:inline-block sm:inline-block ${level.badgeColor}`}>
                          {level.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5 truncate tabular-nums">
                        <span className="truncate">{member.studyField}</span>
                        <span>·</span>
                        <span className="shrink-0">{member.completedTasks} tasks</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                    <div className="text-right">
                      <span className="text-sm sm:text-base font-bold text-slate-900">{member.totalXp}</span>
                      <span className="text-[10px] font-medium text-slate-400 ml-1">XP</span>
                    </div>

                    {isAdmin && (
                      <button
                        onClick={() => {
                          setAdjUserId(member.userId);
                          setShowAdminModal(true);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                        title="Adjust XP"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tier Guide */}
        <section className="surface-card p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-[#0b6b4d]" />
            <span className="font-bold text-xs text-slate-800">Contribution Tiers</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 tabular-nums">
            {RANK_LEVELS.map((lvl) => (
              <div key={lvl.name} className="p-3 bg-[#f7f8f6] rounded-xl border border-slate-200/70 text-center">
                <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold border ${lvl.badgeColor}`}>
                  {lvl.name}
                </span>
                <div className="text-xs font-semibold text-slate-700 mt-1.5">
                  {lvl.minXp}
                  {lvl.maxXp ? `–${lvl.maxXp}` : '+'} XP
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Admin XP Adjustment Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/40 backdrop-blur-[2px] animate-backdrop">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-md w-full shadow-2xl border border-slate-200 flex flex-col gap-4 animate-sheet-up sm:animate-modal-pop pb-safe">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0b6b4d]" />
                <h3 className="font-bold text-sm text-slate-900">Adjust Member XP</h3>
              </div>
              <button onClick={() => setShowAdminModal(false)} className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleManualAdjustment} className="flex flex-col gap-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700">Member</label>
                <select
                  value={adjUserId}
                  onChange={(e) => setAdjUserId(e.target.value)}
                  required
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                >
                  <option value="">Choose member...</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name} ({m.student_id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Points (+/-)</label>
                <input
                  type="number"
                  required
                  value={adjPoints}
                  onChange={(e) => setAdjPoints(e.target.value)}
                  placeholder="15 or -10"
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Reason</label>
                <textarea
                  required
                  rows={2}
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value)}
                  placeholder="e.g. Helped set up amphitheater AV equipment"
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>

              {adjStatus && (
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-900 text-xs font-medium">{adjStatus}</div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0b6b4d] text-white hover:bg-[#08543c]"
                >
                  Save adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* XP Rules Modal */}
      {showRulesModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/40 backdrop-blur-[2px] animate-backdrop">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-lg w-full shadow-2xl border border-slate-200 flex flex-col gap-4 max-h-[85vh] overflow-y-auto no-scrollbar animate-sheet-up sm:animate-modal-pop pb-safe">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#0b6b4d]" />
                <h3 className="font-bold text-sm text-slate-900">XP Point Rules</h3>
              </div>
              <button onClick={() => setShowRulesModal(false)} className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {xpRules.map((rule) => (
                <div key={rule.id} className="p-3.5 bg-[#f7f8f6] rounded-xl border border-slate-200/80 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-slate-900">{rule.action_type}</span>
                    <span className="text-xs font-bold text-[#0b6b4d] tabular-nums">{rule.points} XP</span>
                  </div>
                  <p className="text-[11px] text-slate-500">{rule.description}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-[11px]">
                    <span className="text-slate-500">
                      Verification required: <strong className="text-slate-700">{rule.requires_verification ? 'Yes' : 'No'}</strong>
                    </span>
                    <button
                      onClick={() => {
                        const newPts = prompt(`Enter new points for ${rule.action_type}:`, String(rule.points));
                        if (newPts && !isNaN(parseInt(newPts, 10))) {
                          updateXpRule(rule.id, parseInt(newPts, 10), rule.is_active, rule.requires_verification);
                        }
                      }}
                      className="text-[#0b6b4d] font-semibold hover:underline"
                    >
                      Edit points
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowRulesModal(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
