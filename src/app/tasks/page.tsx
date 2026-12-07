'use client';

import React, { useEffect, useMemo, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import { Profile, Task, TaskPriority, TaskStatus } from '@/types/database.types';
import {
  CheckCircle,
  Search,
  List,
  Kanban,
  Clock,
  Flame,
  Plus,
  CheckCircle2,
  Pencil,
  Trash2,
  AlertTriangle,
  X,
  MessageSquare,
  ShieldCheck,
  Users,
  UserCheck,
  Play,
  Send,
  Calendar,
  Sparkles,
  Bell,
  Mail,
  Award,
} from 'lucide-react';
import { canEditTask, canDeleteTask } from '@/lib/permissions/permission-checks';
import {
  canUserSubmitTask,
  canUserVerifyTask,
  canUserViewTask,
  isAssignedToUser,
  isBureauAssignedTask,
  isPresidentOrAdmin,
} from '@/lib/permissions/task-workflow';
import Modal from '@/components/ui/Modal';
import DiscussionModal from '@/components/shared/DiscussionModal';

type AssignMode = 'member' | 'all_members' | 'bureau_member' | 'entire_bureau';
type ScopeTab = 'all' | 'mine' | 'review' | 'bureau' | 'created';

export default function TasksPage() {
  const { t } = useTranslation();
  const {
    user,
    activeRole,
    userBureauPositions,
    bureauMembers,
    isAdmin,
    tasks,
    members,
    startTask,
    submitTaskForVerification,
    verifyTask,
    addTask,
    editTask,
    deleteTask,
  } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [scopeTab, setScopeTab] = useState<ScopeTab>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'urgent'>('all');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin' || isAdmin;
  const isPresOrAdmin = isPresidentOrAdmin(activeRole, isAdmin, userBureauPositions || []);

  // Map Bureau user IDs -> position names
  const { bureauUserIds, bureauPositionByUserId, bureauProfiles, regularMembers } = useMemo(() => {
    const idSet = new Set<string>();
    const posMap = new Map<string, string[]>();

    for (const bm of bureauMembers || []) {
      if (bm.user_id) {
        idSet.add(bm.user_id);
        const existing = posMap.get(bm.user_id) || [];
        if (!existing.includes(bm.position_name)) existing.push(bm.position_name);
        posMap.set(bm.user_id, existing);
      }
    }

    // Fallback match by email if user_id missing in mock data
    for (const m of members) {
      const matched = (bureauMembers || []).filter(
        (bm) => bm.user_id === m.id || (bm.email && m.email && bm.email.toLowerCase() === m.email.toLowerCase())
      );
      if (matched.length > 0) {
        idSet.add(m.id);
        const names = matched.map((bm) => bm.position_name);
        posMap.set(m.id, Array.from(new Set([...(posMap.get(m.id) || []), ...names])));
      }
    }

    const bProfiles = members.filter((m) => idSet.has(m.id));
    const rMembers = members.filter((m) => !idSet.has(m.id));

    return {
      bureauUserIds: idSet,
      bureauPositionByUserId: posMap,
      bureauProfiles: bProfiles,
      regularMembers: rMembers,
    };
  }, [bureauMembers, members]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  // Create Task Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [assignMode, setAssignMode] = useState<AssignMode>('member');
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState<string[]>([]);
  const [assigneeSearch, setAssigneeSearch] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');
  const [newDueAt, setNewDueAt] = useState('');
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const now = Date.now();
    setNowMs(now);
    setNewDueAt(new Date(now + 86400000 * 3).toISOString().slice(0, 10));
  }, []);

  // Review / Revision Modal state
  const [rejectModalTask, setRejectModalTask] = useState<Task | null>(null);
  const [rejectionNote, setRejectionNote] = useState('');
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);

  // Edit / Delete / Discussion Modals
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState<TaskPriority>('medium');
  const [editStatus, setEditStatus] = useState<TaskStatus>('todo');
  const [editDueAt, setEditDueAt] = useState('');
  const [editReason, setEditReason] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [isDeletingTask, setIsDeletingTask] = useState(false);
  const [discussingTask, setDiscussingTask] = useState<Task | null>(null);

  const permCtx = {
    userId: user?.id,
    email: user?.email,
    role: activeRole,
    bureauPositions: userBureauPositions || [],
    departmentId: (user as any)?.department_id,
  };

  // Strict visibility: user only ever sees tasks they are authorized to see
  const visibleTasks = useMemo(() => {
    return tasks.filter((tk) =>
      canUserViewTask(tk, user?.id, activeRole, isAdmin, userBureauPositions || [], bureauUserIds)
    );
  }, [tasks, user?.id, activeRole, isAdmin, userBureauPositions, bureauUserIds]);

  // Counts on visible tasks
  const myAssignedTasks = useMemo(
    () => visibleTasks.filter((tk) => isAssignedToUser(tk, user?.id, activeRole, bureauUserIds)),
    [visibleTasks, user?.id, activeRole, bureauUserIds]
  );
  const needsMyReviewTasks = useMemo(
    () =>
      visibleTasks.filter((tk) =>
        canUserVerifyTask(tk, user?.id, activeRole, isAdmin, userBureauPositions || [], bureauUserIds)
      ),
    [visibleTasks, user?.id, activeRole, isAdmin, userBureauPositions, bureauUserIds]
  );
  const bureauAssignedTasks = useMemo(
    () => visibleTasks.filter((tk) => isBureauAssignedTask(tk, bureauUserIds)),
    [visibleTasks, bureauUserIds]
  );
  const createdByMeTasks = useMemo(
    () => visibleTasks.filter((tk) => tk.creator_id === user?.id),
    [visibleTasks, user?.id]
  );

  // Apply scope tab + search + priority + status filters
  const scopedTasks = useMemo(() => {
    switch (scopeTab) {
      case 'mine':
        return myAssignedTasks;
      case 'review':
        return needsMyReviewTasks;
      case 'bureau':
        return bureauAssignedTasks;
      case 'created':
        return createdByMeTasks;
      default:
        return visibleTasks;
    }
  }, [scopeTab, visibleTasks, myAssignedTasks, needsMyReviewTasks, bureauAssignedTasks, createdByMeTasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedTasks.filter((tk) => {
      if (q) {
        const assigneeNames = (tk.assignees || []).map((a) => a.full_name?.toLowerCase() || '').join(' ');
        const match =
          tk.title.toLowerCase().includes(q) ||
          (tk.description || '').toLowerCase().includes(q) ||
          assigneeNames.includes(q);
        if (!match) return false;
      }
      if (priorityFilter === 'urgent' && tk.priority !== 'urgent') return false;
      if (statusFilter !== 'all' && tk.status !== statusFilter) return false;
      return true;
    });
  }, [scopedTasks, searchQuery, priorityFilter, statusFilter]);

  const todoTasks = filteredTasks.filter((tk) => tk.status === 'todo');
  const inProgressTasks = filteredTasks.filter((tk) => tk.status === 'in_progress');
  const waitingTasks = filteredTasks.filter((tk) => tk.status === 'waiting_verification');
  const completedTasks = filteredTasks.filter((tk) => tk.status === 'done');

  const activeCount = visibleTasks.filter((tk) => tk.status !== 'done').length;
  const urgentCount = visibleTasks.filter((tk) => tk.priority === 'urgent' && tk.status !== 'done').length;
  const totalCompletedCount = visibleTasks.filter((tk) => tk.status === 'done').length;

  const memberById = useMemo(() => {
    const map = new Map<string, Profile>();
    for (const m of members) map.set(m.id, m);
    if (user) map.set(user.id, user);
    return map;
  }, [members, user]);

  // Actions
  const handleStartTask = async (taskId: string) => {
    setBusyTaskId(taskId);
    try {
      const res = await startTask(taskId);
      if (res.success) {
        showToast('success', 'Task moved to In Progress.');
      } else {
        showToast('error', res.error || 'Could not start task.');
      }
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleSubmitTask = async (taskId: string) => {
    setBusyTaskId(taskId);
    try {
      const res = await submitTaskForVerification(taskId);
      if (res.success) {
        showToast('success', 'Submitted for verification! Reviewer notified in-app.');
      } else {
        showToast('error', res.error || 'Could not submit task.');
      }
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleApproveTask = async (taskId: string) => {
    setBusyTaskId(taskId);
    try {
      const res = await verifyTask(taskId, true);
      if (res.success) {
        showToast('success', `Task approved! +${res.points || 10} XP awarded.`);
      } else {
        showToast('error', res.error || 'You are not authorized to approve this task.');
      }
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleRejectTask = async () => {
    if (!rejectModalTask || !rejectionNote.trim()) return;
    setBusyTaskId(rejectModalTask.id);
    try {
      const res = await verifyTask(rejectModalTask.id, false, rejectionNote.trim());
      if (res.success) {
        showToast('success', 'Revision note sent to assignee.');
        setRejectModalTask(null);
        setRejectionNote('');
      } else {
        showToast('error', res.error || 'Failed to send revision note.');
      }
    } finally {
      setBusyTaskId(null);
    }
  };

  const toggleAssigneeSelection = (id: string) => {
    setSelectedAssigneeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBureauOrAdmin || !newTitle.trim()) return;

    let targetAudience: 'specific' | 'all_members' | 'all_bureau' = 'specific';
    let finalAssignees: Profile[] = [];

    if (assignMode === 'entire_bureau' && isPresOrAdmin) {
      targetAudience = 'all_bureau';
      finalAssignees = [];
    } else if (assignMode === 'all_members') {
      targetAudience = 'all_members';
      finalAssignees = [];
    } else {
      targetAudience = 'specific';
      finalAssignees = members.filter((m) => selectedAssigneeIds.includes(m.id) && m.id !== user?.id);
      if (finalAssignees.length === 0) {
        showToast('error', 'You cannot assign a task to yourself. Please select another member or Bureau officer.');
        return;
      }
    }

    addTask({
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      status: 'todo',
      priority: newPriority,
      creator_id: user?.id || 'usr-default',
      target_audience: targetAudience,
      assignees: finalAssignees,
      requires_verification: true,
      due_at: newDueAt ? new Date(`${newDueAt}T23:59:00`).toISOString() : new Date(Date.now() + 86400000 * 3).toISOString(),
    });

    const audienceLabel =
      targetAudience === 'all_members'
        ? 'All Club Members (including future members)'
        : targetAudience === 'all_bureau'
        ? 'Entire Executive Bureau (including future officers)'
        : `${finalAssignees.length} recipient(s)`;

    showToast(
      'success',
      newPriority === 'urgent'
        ? `Urgent task assigned to ${audienceLabel} — in-app + urgent email alert sent.`
        : `Task assigned to ${audienceLabel} — in-app notification sent.`
    );

    setNewTitle('');
    setNewDesc('');
    setNewPriority('medium');
    setSelectedAssigneeIds([]);
    setAssigneeSearch('');
    setAssignMode('member');
    setShowCreateModal(false);
  };

  const openEditModal = (tk: Task) => {
    setEditingTask(tk);
    setEditTitle(tk.title || '');
    setEditDesc(tk.description || '');
    setEditPriority(tk.priority || 'medium');
    setEditStatus(tk.status || 'todo');
    setEditDueAt(tk.due_at ? tk.due_at.slice(0, 10) : '');
    setEditReason('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim() || !editReason.trim()) return;

    setIsSavingEdit(true);
    try {
      const updates = {
        title: editTitle.trim(),
        description: editDesc.trim(),
        priority: editPriority,
        status: editStatus,
        due_at: editDueAt ? new Date(`${editDueAt}T23:59:00`).toISOString() : editingTask.due_at,
      };
      const res = await editTask(editingTask.id, updates, editReason.trim());
      if (res.success) {
        showToast('success', 'Task updated.');
        setEditingTask(null);
      } else {
        showToast('error', res.error || 'Failed to update task.');
      }
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask || !deleteReason.trim()) return;
    setIsDeletingTask(true);
    try {
      const res = await deleteTask(deletingTask.id, deleteReason.trim());
      if (res.success) {
        showToast('success', 'Task moved to Recycle Bin.');
        setDeletingTask(null);
      } else {
        showToast('error', res.error || 'Failed to delete task.');
      }
    } finally {
      setIsDeletingTask(false);
    }
  };

  // Candidate list for assignee picker inside Create Modal (never include the creator themselves)
  const candidateList = useMemo(() => {
    const base = assignMode === 'bureau_member' ? bureauProfiles : regularMembers.length > 0 ? regularMembers : members;
    const q = assigneeSearch.trim().toLowerCase();
    return base.filter((m) => {
      if (m.id === user?.id) return false;
      if (!q) return true;
      const pos = (bureauPositionByUserId.get(m.id) || []).join(' ').toLowerCase();
      return (
        (m.full_name || '').toLowerCase().includes(q) ||
        (m.student_id || '').toLowerCase().includes(q) ||
        pos.includes(q)
      );
    });
  }, [assignMode, bureauProfiles, regularMembers, members, assigneeSearch, user?.id, bureauPositionByUserId]);

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 flex flex-col gap-4 max-w-6xl mx-auto w-full pb-12">
        {/* Toast feedback */}
        {toast && (
          <div
            className={`px-4 py-3 rounded-2xl border text-xs font-semibold flex items-center justify-between gap-2 shadow-sm animate-card-rise ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
            <button onClick={() => setToast(null)} className="opacity-60 hover:opacity-100">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Executive Header & Clickable KPI Strip */}
        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-[-0.02em]">
                  {t('tasks.title')}
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#0b6b4d] border border-emerald-200/80">
                  <ShieldCheck className="w-3 h-3" />
                  {isPresOrAdmin ? 'Executive Oversight' : isBureauOrAdmin ? 'Bureau Workspace' : 'Personal Workspace'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {isPresOrAdmin
                  ? 'Assign tasks to members or Bureau officers, review submissions, and award verified XP.'
                  : isBureauOrAdmin
                  ? 'Manage your assigned tasks, delegate to members, and verify member deliverables.'
                  : 'Complete your assigned deliverables and submit them for Bureau verification to earn XP.'}
              </p>
            </div>

            {isBureauOrAdmin && (
              <button
                onClick={() => {
                  setAssignMode(isPresOrAdmin ? 'bureau_member' : 'member');
                  setSelectedAssigneeIds([]);
                  setShowCreateModal(true);
                }}
                className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-[#0b6b4d] text-white font-semibold text-xs flex items-center gap-2 hover:bg-[#08543c] transition-all shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{isPresOrAdmin ? 'Assign Task (Member / Bureau)' : 'Assign Member Task'}</span>
              </button>
            )}
          </div>

          {/* Clickable KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
            <button
              type="button"
              onClick={() => {
                setScopeTab('all');
                setStatusFilter('all');
                setPriorityFilter('all');
              }}
              className="text-left p-3.5 rounded-2xl bg-slate-50/80 hover:bg-slate-100/80 border border-slate-200/70 transition-all"
            >
              <span className="text-[11px] font-semibold text-slate-500">{t('common.active')}</span>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-2xl font-extrabold text-slate-900">{activeCount}</span>
                <span className="text-[10px] font-medium text-slate-400">Open tasks</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setScopeTab('all');
                setStatusFilter('all');
                setPriorityFilter((prev) => (prev === 'urgent' ? 'all' : 'urgent'));
              }}
              className={`text-left p-3.5 rounded-2xl border transition-all ${
                priorityFilter === 'urgent'
                  ? 'bg-rose-100/70 border-rose-300 ring-2 ring-rose-500/20'
                  : 'bg-rose-50/60 hover:bg-rose-50 border-rose-200/70'
              }`}
            >
              <span className="text-[11px] font-semibold text-rose-700 inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-rose-600" />
                {t('common.urgent')}
              </span>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-2xl font-extrabold text-rose-700">{urgentCount}</span>
                <span className="text-[10px] font-medium text-rose-600/80">Email alert</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isBureauOrAdmin && needsMyReviewTasks.length > 0) {
                  setScopeTab('review');
                  setStatusFilter('all');
                } else {
                  setScopeTab('all');
                  setStatusFilter('waiting_verification');
                }
                setPriorityFilter('all');
              }}
              className={`text-left p-3.5 rounded-2xl border transition-all ${
                scopeTab === 'review' || statusFilter === 'waiting_verification'
                  ? 'bg-amber-100/70 border-amber-300 ring-2 ring-amber-500/20'
                  : 'bg-amber-50/60 hover:bg-amber-50 border-amber-200/70'
              }`}
            >
              <span className="text-[11px] font-semibold text-amber-800 inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                {isBureauOrAdmin ? 'Waiting My Review' : t('tasks.statusInReview')}
              </span>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-2xl font-extrabold text-amber-900">
                  {isBureauOrAdmin ? needsMyReviewTasks.length : visibleTasks.filter((tk) => tk.status === 'waiting_verification').length}
                </span>
                <span className="text-[10px] font-medium text-amber-700/80">Verification</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setScopeTab('all');
                setStatusFilter('done');
                setPriorityFilter('all');
              }}
              className={`text-left p-3.5 rounded-2xl border transition-all ${
                statusFilter === 'done'
                  ? 'bg-emerald-100/70 border-emerald-300 ring-2 ring-emerald-500/20'
                  : 'bg-emerald-50/60 hover:bg-emerald-50 border-emerald-200/70'
              }`}
            >
              <span className="text-[11px] font-semibold text-emerald-800 inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#0b6b4d]" />
                {t('tasks.statusCompleted')}
              </span>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-2xl font-extrabold text-[#0b6b4d]">{totalCompletedCount}</span>
                <span className="text-[10px] font-medium text-emerald-700/80">Verified</span>
              </div>
            </button>
          </div>
        </section>

        {/* Pending Verification Spotlight Banner (when reviewer has items to verify) */}
        {isBureauOrAdmin && needsMyReviewTasks.length > 0 && scopeTab !== 'review' && (
          <div className="rounded-2xl bg-amber-50/80 border border-amber-200/90 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-amber-950">
                  {needsMyReviewTasks.length} submitted {needsMyReviewTasks.length === 1 ? 'task needs' : 'tasks need'} your verification
                </p>
                <p className="text-[11px] text-amber-800/90">
                  Review deliverables to approve completion and credit member XP.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setScopeTab('review');
                setStatusFilter('all');
                setPriorityFilter('all');
              }}
              className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors shrink-0"
            >
              Review now
            </button>
          </div>
        )}

        {/* Scope Tabs + Search + View Switcher + Status Pills */}
        <section className="flex flex-col gap-3">
          {/* Scope Tabs */}
          {isBureauOrAdmin && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  { key: 'all', label: 'All Visible', count: visibleTasks.length },
                  { key: 'mine', label: 'Assigned to Me', count: myAssignedTasks.length },
                  { key: 'review', label: 'Needs My Review', count: needsMyReviewTasks.length, highlight: needsMyReviewTasks.length > 0 },
                  ...(isPresOrAdmin || bureauAssignedTasks.length > 0
                    ? [{ key: 'bureau' as ScopeTab, label: 'Bureau Tasks', count: bureauAssignedTasks.length }]
                    : []),
                  { key: 'created', label: 'Assigned by Me', count: createdByMeTasks.length },
                ] as { key: ScopeTab; label: string; count: number; highlight?: boolean }[]
              ).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => {
                    setScopeTab(tab.key);
                    setStatusFilter('all');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 border ${
                    scopeTab === tab.key
                      ? 'bg-[#0b6b4d] text-white border-[#0b6b4d] shadow-2xs'
                      : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                      scopeTab === tab.key
                        ? 'bg-white/20 text-white'
                        : tab.highlight
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Search + View Toggle */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex-1 flex items-center bg-white px-3.5 py-2.5 rounded-xl border border-slate-200/90 shadow-2xs focus-within:border-[#0b6b4d] focus-within:ring-2 focus-within:ring-emerald-600/15 transition-all">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by task title, description, or assignee..."
                className="w-full bg-transparent border-0 p-0 pl-2.5 focus:outline-none focus:ring-0 text-slate-900 placeholder:text-slate-400 text-xs"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center bg-slate-200/70 p-1 rounded-xl self-start sm:self-auto shrink-0">
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'list' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
              <button
                onClick={() => setViewMode('board')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'board' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Kanban className="w-3.5 h-3.5" />
                <span>Board</span>
              </button>
            </div>
          </div>

          {/* Status Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 tabular-nums">
            {(
              [
                { key: 'all', label: `All (${scopedTasks.length})` },
                { key: 'todo', label: `To do (${scopedTasks.filter((x) => x.status === 'todo').length})` },
                { key: 'in_progress', label: `In progress (${scopedTasks.filter((x) => x.status === 'in_progress').length})` },
                { key: 'waiting_verification', label: `In review (${scopedTasks.filter((x) => x.status === 'waiting_verification').length})` },
                { key: 'done', label: `Completed (${scopedTasks.filter((x) => x.status === 'done').length})` },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 border ${
                  statusFilter === f.key
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}

            {priorityFilter === 'urgent' && (
              <button
                onClick={() => setPriorityFilter('all')}
                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1 shrink-0"
              >
                <Flame className="w-3 h-3" />
                <span>Urgent only</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </section>

        {/* Tasks List vs Kanban Board */}
        {viewMode === 'list' ? (
          <div className="flex flex-col gap-2.5">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => {
                const isBureauTask = isBureauAssignedTask(task, bureauUserIds);
                const canSubmit = canUserSubmitTask(task, user?.id, isAdmin, activeRole, bureauUserIds);
                const canVerify = canUserVerifyTask(
                  task,
                  user?.id,
                  activeRole,
                  isAdmin,
                  userBureauPositions || [],
                  bureauUserIds
                );
                const creatorProfile = task.creator_id ? memberById.get(task.creator_id) : undefined;
                const creatorName = creatorProfile?.full_name || (task.creator as any)?.full_name;

                return (
                  <TaskListItem
                    key={task.id}
                    task={task}
                    nowMs={nowMs}
                    isBureauTask={isBureauTask}
                    creatorName={creatorName}
                    bureauPositionByUserId={bureauPositionByUserId}
                    canStart={canSubmit && task.status === 'todo'}
                    canSubmit={canSubmit}
                    canVerify={canVerify}
                    canEdit={canEditTask(permCtx, task)}
                    canDelete={canDeleteTask(permCtx, task)}
                    isBusy={busyTaskId === task.id}
                    onStart={() => handleStartTask(task.id)}
                    onSubmit={() => handleSubmitTask(task.id)}
                    onApprove={() => handleApproveTask(task.id)}
                    onReject={() => setRejectModalTask(task)}
                    onEdit={() => openEditModal(task)}
                    onDelete={() => {
                      setDeletingTask(task);
                      setDeleteReason('');
                    }}
                    onDiscuss={() => setDiscussingTask(task)}
                  />
                );
              })
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center flex flex-col items-center gap-2">
                <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold text-slate-800">No tasks in this view</p>
                <p className="text-xs text-slate-500 max-w-xs">
                  {scopeTab === 'review'
                    ? 'All submitted tasks have been verified. Nothing waiting on you right now.'
                    : 'No tasks match your current filters.'}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex lg:grid lg:grid-cols-4 gap-3 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-3 no-scrollbar -mx-1 px-1">
            {[
              { title: 'To do', items: todoTasks, dot: 'bg-slate-400' },
              { title: 'In progress', items: inProgressTasks, dot: 'bg-blue-500' },
              { title: 'In review', items: waitingTasks, dot: 'bg-amber-500' },
              { title: 'Completed', items: completedTasks, dot: 'bg-emerald-600' },
            ].map((col) => (
              <div
                key={col.title}
                className="min-w-[272px] sm:min-w-[285px] lg:min-w-0 snap-start bg-slate-100/80 border border-slate-200/70 rounded-2xl p-3 flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                    <span className="text-xs font-bold text-slate-800">{col.title}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 tabular-nums">{col.items.length}</span>
                </div>

                {col.items.length === 0 ? (
                  <div className="py-8 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-xl">
                    Empty
                  </div>
                ) : (
                  col.items.map((task) => {
                    const isBureauTask = isBureauAssignedTask(task, bureauUserIds);
                    const canSubmit = canUserSubmitTask(task, user?.id, isAdmin, activeRole, bureauUserIds);
                    const canVerify = canUserVerifyTask(
                      task,
                      user?.id,
                      activeRole,
                      isAdmin,
                      userBureauPositions || [],
                      bureauUserIds
                    );
                    return (
                      <TaskBoardCard
                        key={task.id}
                        task={task}
                        isBureauTask={isBureauTask}
                        canStart={canSubmit && task.status === 'todo'}
                        canSubmit={canSubmit}
                        canVerify={canVerify}
                        canEdit={canEditTask(permCtx, task)}
                        canDelete={canDeleteTask(permCtx, task)}
                        isBusy={busyTaskId === task.id}
                        onStart={() => handleStartTask(task.id)}
                        onSubmit={() => handleSubmitTask(task.id)}
                        onApprove={() => handleApproveTask(task.id)}
                        onReject={() => setRejectModalTask(task)}
                        onEdit={() => openEditModal(task)}
                        onDelete={() => {
                          setDeletingTask(task);
                          setDeleteReason('');
                        }}
                        onDiscuss={() => setDiscussingTask(task)}
                      />
                    );
                  })
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Request Changes / Revision Modal */}
      <Modal
        isOpen={Boolean(rejectModalTask)}
        onClose={() => setRejectModalTask(null)}
        maxWidth="sm"
        title="Request changes"
        subtitle="Send clear revision feedback back to the assignee"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRejectModalTask(null)}
              className="px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!rejectionNote.trim() || busyTaskId === rejectModalTask?.id}
              onClick={handleRejectTask}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
            >
              Send feedback
            </button>
          </>
        }
      >
        {rejectModalTask && (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              Explain what needs to be updated on <strong className="text-slate-900">{rejectModalTask.title}</strong>. The task will return to <em>To do</em> and the assignee will receive an in-app notification.
            </p>
            <textarea
              rows={3}
              required
              value={rejectionNote}
              onChange={(e) => setRejectionNote(e.target.value)}
              placeholder="e.g. Please include the final budget breakdown before approval."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
            />
          </div>
        )}
      </Modal>

      {/* Create Task Modal (Members / Specific Bureau Officer / Entire Bureau) */}
      <Modal
        isOpen={Boolean(showCreateModal && isBureauOrAdmin)}
        onClose={() => setShowCreateModal(false)}
        maxWidth="lg"
        icon={<Plus className="w-4 h-4" />}
        title="Assign New Task"
        subtitle={
          isPresOrAdmin
            ? 'Delegate to club members, a specific Bureau officer, or the entire Bureau'
            : 'Delegate an operational deliverable to club members'
        }
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-task-modal-form"
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0b6b4d] text-white hover:bg-[#08543c] shadow-xs"
            >
              Assign task
            </button>
          </>
        }
      >
        <form id="create-task-modal-form" onSubmit={handleCreateTask} className="flex flex-col gap-4">
          {/* Target Audience Mode */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1.5">Assign To</label>
            <div className={`grid gap-2 ${isPresOrAdmin ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2'}`}>
              {(
                [
                  { key: 'member', label: 'Club Member(s)', icon: UserCheck },
                  { key: 'all_members', label: 'All Members', icon: Users },
                  ...(isPresOrAdmin
                    ? [
                        { key: 'bureau_member' as AssignMode, label: 'Bureau Officer(s)', icon: ShieldCheck },
                        { key: 'entire_bureau' as AssignMode, label: 'Entire Bureau', icon: Users },
                      ]
                    : []),
                ] as { key: AssignMode; label: string; icon: any }[]
              ).map((opt) => {
                const Icon = opt.icon;
                const active = assignMode === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setAssignMode(opt.key);
                      setSelectedAssigneeIds([]);
                      setAssigneeSearch('');
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all flex flex-col gap-1 ${
                      active
                        ? 'bg-emerald-50 border-[#0b6b4d] text-[#0b6b4d] ring-1 ring-[#0b6b4d]/20'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[11px] font-bold leading-tight">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Task Title *</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Prepare Q2 partnership pitch deck"
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Description & Deliverables</label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Expected outcome, links, or guidelines..."
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
            />
          </div>

          {/* Priority + Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Priority</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              >
                <option value="low">Low — 10 XP (In-app notification)</option>
                <option value="medium">Medium — 10 XP (In-app notification)</option>
                <option value="high">High — 20 XP (In-app notification)</option>
                <option value="urgent">Urgent — 20 XP (In-app + Email alert)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Due Date</label>
              <input
                type="date"
                value={newDueAt}
                onChange={(e) => setNewDueAt(e.target.value)}
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>

          {/* Assignee Selector */}
          {assignMode === 'all_members' ? (
            <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#0b6b4d]" />
                  All Club Members (Dynamic)
                </span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-white px-2 py-0.5 rounded-full border border-emerald-200">
                  Bureau Verification Required
                </span>
              </div>
              <p className="text-[11px] text-emerald-900/80 leading-relaxed">
                Automatically visible to every active club member — including any new members who join later. No individual names are locked in.
              </p>
            </div>
          ) : assignMode === 'entire_bureau' && isPresOrAdmin ? (
            <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-700" />
                  Entire Executive Bureau (Dynamic)
                </span>
                <span className="text-[10px] font-semibold text-indigo-700 bg-white px-2 py-0.5 rounded-full border border-indigo-200">
                  President Verification Required
                </span>
              </div>
              <p className="text-[11px] text-indigo-900/80 leading-relaxed">
                Automatically visible to every Executive Bureau officer — including any officers appointed later. No individual names are locked in.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  {assignMode === 'bureau_member' ? 'Select Bureau Officer(s) *' : 'Select Member(s) *'}
                </label>
                {selectedAssigneeIds.length > 0 && (
                  <span className="text-[11px] font-semibold text-[#0b6b4d]">
                    {selectedAssigneeIds.length} selected
                  </span>
                )}
              </div>

              <div className="flex items-center bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={assigneeSearch}
                  onChange={(e) => setAssigneeSearch(e.target.value)}
                  placeholder={assignMode === 'bureau_member' ? 'Search officer or position...' : 'Search member name or ID...'}
                  className="w-full bg-transparent border-0 p-0 pl-2 text-xs focus:outline-none text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100 bg-white">
                {candidateList.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">No matching profiles found.</div>
                ) : (
                  candidateList.map((m) => {
                    const checked = selectedAssigneeIds.includes(m.id);
                    const posLabel = bureauPositionByUserId.get(m.id)?.join(', ');
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleAssigneeSelection(m.id)}
                        className={`w-full px-3 py-2.5 text-left flex items-center justify-between gap-2 transition-colors ${
                          checked ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">{m.full_name}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {posLabel ? posLabel : m.student_id || m.email}
                          </p>
                        </div>
                        <div
                          className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 ${
                            checked ? 'bg-[#0b6b4d] border-[#0b6b4d] text-white' : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <CheckCircle className="w-3 h-3" />}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Notification & Verification Policy Pill */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col gap-1.5 text-[11px] text-slate-600">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0b6b4d]" />
              <span>
                {assignMode === 'member' || assignMode === 'all_members'
                  ? 'Verification required: A Bureau officer must approve before completion & XP.'
                  : 'Verification required: President / Creator must approve Bureau work before completion.'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500">
              {newPriority === 'urgent' ? (
                <>
                  <Mail className="w-3.5 h-3.5 text-rose-600" />
                  <span className="text-rose-700 font-medium">
                    Urgent priority: sends an immediate email + in-app notification.
                  </span>
                </>
              ) : (
                <>
                  <Bell className="w-3.5 h-3.5 text-emerald-600" />
                  <span>In-app notification only (no email spam for non-urgent tasks).</span>
                </>
              )}
            </div>
          </div>
        </form>
      </Modal>

      {/* Edit Task Modal */}
      <Modal
        isOpen={Boolean(editingTask)}
        onClose={() => setEditingTask(null)}
        maxWidth="lg"
        icon={<Pencil className="w-4 h-4" />}
        title="Edit Task"
        subtitle="Changes are logged in the activity audit trail"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingTask(null)}
              className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-task-modal-form"
              disabled={isSavingEdit || !editReason.trim()}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white disabled:opacity-50"
            >
              {isSavingEdit ? 'Saving...' : 'Save changes'}
            </button>
          </>
        }
      >
        <form id="edit-task-modal-form" onSubmit={handleSaveEdit} className="flex flex-col gap-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700">Title *</label>
            <input
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Description</label>
            <textarea
              rows={2}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Priority</label>
              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
                className="w-full mt-1.5 px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Status</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as TaskStatus)}
                className="w-full mt-1.5 px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="waiting_verification">In review</option>
                {isPresOrAdmin && <option value="done">Completed</option>}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Due date</label>
              <input
                type="date"
                value={editDueAt}
                onChange={(e) => setEditDueAt(e.target.value)}
                className="w-full mt-1.5 px-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <label className="text-xs font-semibold text-slate-800 flex items-center justify-between">
              <span>Reason for edit *</span>
              <span className="text-[10px] text-amber-800 font-medium bg-amber-50 px-1.5 py-0.5 rounded">Audit note</span>
            </label>
            <textarea
              rows={2}
              required
              value={editReason}
              onChange={(e) => setEditReason(e.target.value)}
              placeholder="e.g. Updated deadline after bureau meeting"
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d]"
            />
          </div>
        </form>
      </Modal>

      {/* Delete Task Modal */}
      <Modal
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        maxWidth="md"
        icon={<Trash2 className="w-4 h-4 text-rose-600" />}
        title="Move task to Recycle Bin"
        subtitle="Can be restored anytime by an administrator"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeletingTask(null)}
              className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeletingTask || !deleteReason.trim()}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50"
            >
              {isDeletingTask ? 'Moving...' : 'Move to Recycle Bin'}
            </button>
          </>
        }
      >
        {deletingTask && (
          <div className="flex flex-col gap-3.5">
            <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/80 text-rose-950 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="text-[11.5px] leading-relaxed text-rose-900">
                <strong>{deletingTask.title}</strong> will be archived in the Recycle Bin. Awarded XP and history remain intact.
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-800">Reason *</label>
              <textarea
                rows={2}
                required
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="e.g. Merged into another deliverable"
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>
        )}
      </Modal>

      {/* Task Discussion Modal */}
      <DiscussionModal
        isOpen={Boolean(discussingTask)}
        onClose={() => setDiscussingTask(null)}
        entityType="task"
        entityId={discussingTask?.id || ''}
        entityTitle={discussingTask?.title || ''}
      />
    </AppShell>
  );
}

function StatusBadge({ status }: { status: TaskStatus }) {
  switch (status) {
    case 'done':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/70">
          <CheckCircle2 className="w-3 h-3" />
          Verified
        </span>
      );
    case 'waiting_verification':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/80">
          <Clock className="w-3 h-3" />
          In Review
        </span>
      );
    case 'in_progress':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/70">
          <Sparkles className="w-3 h-3" />
          In Progress
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600">
          To Do
        </span>
      );
  }
}

function TaskListItem({
  task,
  nowMs,
  isBureauTask,
  creatorName,
  bureauPositionByUserId,
  canStart,
  canSubmit,
  canVerify,
  canEdit,
  canDelete,
  isBusy,
  onStart,
  onSubmit,
  onApprove,
  onReject,
  onEdit,
  onDelete,
  onDiscuss,
}: {
  task: Task;
  nowMs: number | null;
  isBureauTask: boolean;
  creatorName?: string;
  bureauPositionByUserId: Map<string, string[]>;
  canStart: boolean;
  canSubmit: boolean;
  canVerify: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  isBusy?: boolean;
  onStart: () => void;
  onSubmit: () => void;
  onApprove: () => void;
  onReject: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onDiscuss?: () => void;
}) {
  const isDone = task.status === 'done';
  const isWaiting = task.status === 'waiting_verification';
  const isOverdue = Boolean(nowMs !== null && task.due_at && !isDone && new Date(task.due_at).getTime() < nowMs);

  const accentBar = isDone
    ? 'bg-emerald-500'
    : task.priority === 'urgent'
    ? 'bg-rose-500'
    : task.priority === 'high'
    ? 'bg-amber-500'
    : 'bg-slate-300';

  return (
    <div className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/85 hover:border-slate-300 shadow-2xs transition-all p-4 pl-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${accentBar}`} />

      <div className="flex flex-col min-w-0 flex-1 gap-1.5">
        {/* Top badges row */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <StatusBadge status={task.status} />
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold capitalize inline-flex items-center gap-1 ${
              task.priority === 'urgent'
                ? 'bg-rose-50 text-rose-700 border border-rose-200/70'
                : task.priority === 'high'
                ? 'bg-amber-50 text-amber-800 border border-amber-200/70'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {task.priority === 'urgent' && <Flame className="w-2.5 h-2.5" />}
            {task.priority}
          </span>
          {isBureauTask && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
              <ShieldCheck className="w-2.5 h-2.5" />
              Bureau Task
            </span>
          )}
          {task.xp_awarded && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/60 text-[10px] font-bold">
              +{task.priority === 'urgent' || task.priority === 'high' ? 20 : 10} XP
            </span>
          )}
        </div>

        {/* Title & Description */}
        <h3 className={`text-sm font-bold leading-snug ${isDone ? 'line-through text-slate-400' : 'text-slate-900'}`}>
          {task.title}
        </h3>
        {task.description && (
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{task.description}</p>
        )}

        {/* Rejection Note */}
        {task.rejection_reason && (
          <div className="mt-1 p-2.5 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-800 text-[11px] flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Changes requested:</span> {task.rejection_reason}
            </div>
          </div>
        )}

        {/* Meta row: Assignees / Dynamic Audience, Creator, Due date */}
        <div className="flex items-center gap-3 mt-1 flex-wrap text-[11px] text-slate-500">
          {task.target_audience === 'all_members' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0b6b4d] border border-emerald-200/80 font-bold text-[10.5px]">
              <Users className="w-3 h-3" />
              All Members
            </span>
          ) : task.target_audience === 'all_bureau' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80 font-bold text-[10.5px]">
              <ShieldCheck className="w-3 h-3" />
              Entire Bureau
            </span>
          ) : task.assignees && task.assignees.length > 0 ? (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-slate-400 font-medium">Assigned to:</span>
              {task.assignees.slice(0, 3).map((a) => {
                const pos = bureauPositionByUserId.get(a.id)?.[0];
                return (
                  <span
                    key={a.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[10.5px]"
                  >
                    <span>{a.full_name}</span>
                    {pos && <span className="text-[#0b6b4d] font-bold">({pos})</span>}
                  </span>
                );
              })}
              {task.assignees.length > 3 && (
                <span className="text-[10.5px] font-semibold text-slate-500">
                  +{task.assignees.length - 3} more
                </span>
              )}
            </div>
          ) : null}

          {creatorName && (
            <span className="text-[11px] text-slate-400">
              By <strong className="text-slate-600 font-semibold">{creatorName}</strong>
            </span>
          )}

          {task.due_at && (
            <span
              className={`tabular-nums inline-flex items-center gap-1 font-medium ${
                isOverdue ? 'text-rose-600 font-bold' : 'text-slate-500'
              }`}
            >
              <Calendar className="w-3 h-3" />
              {isOverdue ? 'Overdue · ' : ''}
              {new Date(task.due_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="shrink-0 flex items-center justify-end gap-1.5 pt-2.5 lg:pt-0 border-t lg:border-t-0 border-slate-100 flex-wrap">
        {onDiscuss && (
          <button
            type="button"
            onClick={onDiscuss}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/60 bg-white text-slate-600 hover:text-[#0b6b4d] text-xs font-medium flex items-center gap-1 transition-colors"
            title="Task discussion"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Discuss</span>
          </button>
        )}
        {canEdit && onEdit && (
          <button
            onClick={onEdit}
            className="p-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-slate-500 hover:text-slate-900 transition-colors"
            title="Edit task"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
        {canDelete && onDelete && (
          <button
            onClick={onDelete}
            className="p-1.5 rounded-xl border border-slate-200 hover:border-rose-200 hover:bg-rose-50 bg-white text-slate-500 hover:text-rose-600 transition-colors"
            title="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Primary Workflow CTA */}
        {isWaiting ? (
          canVerify ? (
            <div className="flex items-center gap-1.5">
              <button
                disabled={isBusy}
                onClick={onReject}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors disabled:opacity-50"
              >
                Revise
              </button>
              <button
                disabled={isBusy}
                onClick={onApprove}
                className="px-3.5 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve</span>
              </button>
            </div>
          ) : (
            <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200/80 text-[11px] font-semibold">
              {isBureauTask ? 'Awaiting President Review' : 'Awaiting Bureau Review'}
            </span>
          )
        ) : isDone ? (
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[11px] font-semibold inline-flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" />
            Approved
          </span>
        ) : canSubmit ? (
          <div className="flex items-center gap-1.5">
            {canStart && (
              <button
                disabled={isBusy}
                onClick={onStart}
                className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-50"
              >
                <Play className="w-3 h-3" />
                <span>Start</span>
              </button>
            )}
            <button
              disabled={isBusy}
              onClick={onSubmit}
              className="px-3.5 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors disabled:opacity-50"
            >
              <Send className="w-3 h-3" />
              <span>Submit for Review</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function TaskBoardCard({
  task,
  isBureauTask,
  canStart,
  canSubmit,
  canVerify,
  canEdit,
  canDelete,
  isBusy,
  onStart,
  onSubmit,
  onApprove,
  onReject,
  onEdit,
  onDelete,
  onDiscuss,
}: {
  task: Task;
  isBureauTask: boolean;
  canStart: boolean;
  canSubmit: boolean;
  canVerify: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  isBusy?: boolean;
  onStart: () => void;
  onSubmit: () => void;
  onApprove: () => void;
  onReject: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onDiscuss?: () => void;
}) {
  const isDone = task.status === 'done';
  const isWaiting = task.status === 'waiting_verification';

  return (
    <div className="p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between gap-2.5 card-hover">
      <div>
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 flex-wrap">
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold capitalize ${
                task.priority === 'urgent'
                  ? 'bg-rose-50 text-rose-700'
                  : task.priority === 'high'
                  ? 'bg-amber-50 text-amber-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {task.priority}
            </span>
            {isBureauTask && (
              <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-bold bg-indigo-50 text-indigo-700">
                Bureau
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {onDiscuss && (
              <button type="button" onClick={onDiscuss} className="p-1 text-slate-400 hover:text-[#0b6b4d]" title="Discussion">
                <MessageSquare className="w-3 h-3" />
              </button>
            )}
            {canEdit && onEdit && (
              <button onClick={onEdit} className="p-1 text-slate-400 hover:text-slate-700" title="Edit">
                <Pencil className="w-3 h-3" />
              </button>
            )}
            {canDelete && onDelete && (
              <button onClick={onDelete} className="p-1 text-slate-400 hover:text-rose-600" title="Delete">
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        <h4 className={`font-bold text-xs text-slate-900 mt-2 leading-snug ${isDone ? 'line-through text-slate-400' : ''}`}>
          {task.title}
        </h4>
        {task.description && (
          <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{task.description}</p>
        )}

        {task.target_audience === 'all_members' ? (
          <div className="mt-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[#0b6b4d] border border-emerald-200/70 text-[10px] font-bold">
              <Users className="w-2.5 h-2.5" />
              All Members
            </span>
          </div>
        ) : task.target_audience === 'all_bureau' ? (
          <div className="mt-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[10px] font-bold">
              <ShieldCheck className="w-2.5 h-2.5" />
              Entire Bureau
            </span>
          </div>
        ) : task.assignees && task.assignees.length > 0 ? (
          <div className="mt-2 flex items-center gap-1 flex-wrap">
            {task.assignees.slice(0, 2).map((a) => (
              <span key={a.id} className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-600">
                {a.full_name}
              </span>
            ))}
            {task.assignees.length > 2 && (
              <span className="text-[10px] text-slate-400">+{task.assignees.length - 2}</span>
            )}
          </div>
        ) : null}
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] gap-2">
        <span className="text-slate-400 tabular-nums">
          {task.due_at
            ? new Date(task.due_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
            : task.status.replace('_', ' ')}
        </span>

        {isWaiting ? (
          canVerify ? (
            <div className="flex gap-2">
              <button disabled={isBusy} onClick={onReject} className="font-semibold text-slate-500 hover:text-slate-800">
                Revise
              </button>
              <button disabled={isBusy} onClick={onApprove} className="font-bold text-[#0b6b4d] hover:underline">
                Approve
              </button>
            </div>
          ) : (
            <span className="text-[10px] font-semibold text-amber-700">In review</span>
          )
        ) : !isDone && canSubmit ? (
          <div className="flex items-center gap-2">
            {canStart && (
              <button disabled={isBusy} onClick={onStart} className="font-semibold text-blue-600 hover:underline">
                Start
              </button>
            )}
            <button disabled={isBusy} onClick={onSubmit} className="font-bold text-[#0b6b4d] hover:underline">
              Submit
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
