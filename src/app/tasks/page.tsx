'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import { Task, TaskPriority, TaskStatus } from '@/types/database.types';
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
} from 'lucide-react';
import { canEditTask, canDeleteTask } from '@/lib/permissions/permission-checks';

export default function TasksPage() {
  const { t } = useTranslation();
  const {
    user,
    activeRole,
    userBureauPositions,
    isAdmin,
    tasks,
    members,
    submitTaskForVerification,
    verifyTask,
    addTask,
    editTask,
    deleteTask,
  } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'todo' | 'in_progress' | 'waiting_verification' | 'done'>('all');
  const [priorityFilter] = useState<'all' | 'urgent' | 'high'>('all');

  const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin' || isAdmin;
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');
  const [newAssigneeId, setNewAssigneeId] = useState('');
  const [newReqVerification, setNewReqVerification] = useState(true);

  const [rejectModalTask, setRejectModalTask] = useState<Task | null>(null);
  const [rejectionNote, setRejectionNote] = useState('');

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

  const permCtx = {
    userId: user?.id,
    email: user?.email,
    role: activeRole,
    bureauPositions: userBureauPositions || [],
    departmentId: (user as any)?.department_id,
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
        due_at: editDueAt ? new Date(editDueAt).toISOString() : editingTask.due_at,
      };

      const res = await editTask(editingTask.id, updates, editReason.trim());
      if (res.success) {
        setEditingTask(null);
      } else {
        alert(res.error || 'Failed to update task');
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
        setDeletingTask(null);
      } else {
        alert(res.error || 'Failed to delete task');
      }
    } finally {
      setIsDeletingTask(false);
    }
  };

  const currentUserId = user?.id || 'usr-admin-001';
  const isMyTask = (tk: Task) =>
    tk.assignees?.some((a) => a.id === user?.id || a.id === currentUserId) ||
    tk.creator_id === user?.id ||
    tk.creator_id === currentUserId;

  const filteredTasks = tasks.filter((tk) => {
    if (activeRole === 'member' && !isAdmin) {
      if (!isMyTask(tk)) return false;
    }

    const matchesSearch =
      tk.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tk.description && tk.description.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (priorityFilter === 'urgent' && tk.priority !== 'urgent') return false;
    if (priorityFilter === 'high' && tk.priority !== 'high' && tk.priority !== 'urgent') return false;

    if (selectedFilter !== 'all' && tk.status !== selectedFilter) return false;

    return true;
  });

  const todoTasks = filteredTasks.filter((tk) => tk.status === 'todo');
  const inProgressTasks = filteredTasks.filter((tk) => tk.status === 'in_progress');
  const waitingTasks = filteredTasks.filter((tk) => tk.status === 'waiting_verification');
  const completedTasks = filteredTasks.filter((tk) => tk.status === 'done');
  const urgentCount = filteredTasks.filter((tk) => tk.priority === 'urgent' && tk.status !== 'done').length;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBureauOrAdmin || !newTitle.trim()) return;

    const assignedMember = members.find((m) => m.id === newAssigneeId);

    addTask({
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      status: 'todo',
      priority: newPriority,
      creator_id: user?.id || 'usr-default',
      assignees: assignedMember ? [assignedMember] : user ? [user] : [],
      requires_verification: newReqVerification,
      due_at: new Date(Date.now() + 86400000 * 3).toISOString(),
    });

    setNewTitle('');
    setNewDesc('');
    setNewAssigneeId('');
    setShowCreateModal(false);
  };

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 flex flex-col gap-4 max-w-5xl mx-auto w-full stagger-children">
        {/* Page Header + Overview Metrics */}
        <section className="surface-card p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-bold text-lg sm:text-xl text-slate-900 tracking-[-0.02em]">{t('tasks.title')}</h1>
              <p className="text-xs text-slate-500 mt-0.5">Track deliverables, team assignments, and review status</p>
            </div>
            {isBureauOrAdmin && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[#0b6b4d] text-white font-semibold text-xs flex items-center gap-1.5 hover:bg-[#08543c] transition-colors shadow-2xs"
              >
                <Plus className="w-4 h-4" />
                <span>Assign new task</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
            <div className="p-3 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
              <span className="text-[11px] font-medium text-slate-500">{t('common.active')}</span>
              <span className="text-xl font-bold text-slate-900 mt-0.5">
                {filteredTasks.filter((tk) => tk.status !== 'done').length}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-rose-50/50 border border-rose-200/60 flex flex-col">
              <span className="text-[11px] font-medium text-rose-700 inline-flex items-center gap-1">
                {t('common.urgent')}
                {urgentCount > 0 && <Flame className="w-3 h-3 text-rose-600" />}
              </span>
              <span className="text-xl font-bold text-rose-700 mt-0.5">{urgentCount}</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/60 flex flex-col">
              <span className="text-[11px] font-medium text-amber-800">{t('tasks.statusInReview')}</span>
              <span className="text-xl font-bold text-amber-900 mt-0.5">{waitingTasks.length}</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/60 flex flex-col">
              <span className="text-[11px] font-medium text-emerald-800">{t('tasks.statusCompleted')}</span>
              <span className="text-xl font-bold text-[#0b6b4d] mt-0.5">{completedTasks.length}</span>
            </div>
          </div>
        </section>

        {/* Search, View Switcher & Status Filters */}
        <section className="flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex-1 flex items-center bg-white px-3.5 py-2 rounded-xl border border-slate-200/90 shadow-2xs focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/15 transition-all">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks by title or topic..."
                className="w-full bg-transparent border-0 p-0 pl-2.5 focus:outline-none focus:ring-0 text-slate-900 placeholder:text-slate-400 text-xs"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center bg-slate-200/60 p-1 rounded-xl self-start sm:self-auto shrink-0">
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

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 tabular-nums">
            {(
              [
                { key: 'all', label: `All (${tasks.length})` },
                { key: 'todo', label: `To do (${todoTasks.length})` },
                { key: 'in_progress', label: `In progress (${inProgressTasks.length})` },
                { key: 'waiting_verification', label: `In review (${waitingTasks.length})` },
                { key: 'done', label: `Completed (${completedTasks.length})` },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                onClick={() => setSelectedFilter(f.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 border ${
                  selectedFilter === f.key
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </section>

        {/* Tasks List vs Mobile-Swipeable Kanban Board */}
        {viewMode === 'list' ? (
          <div className="flex flex-col gap-2.5 stagger-children">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <TaskListItem
                  key={task.id}
                  task={task}
                  isBureauOrAdmin={isBureauOrAdmin}
                  currentUserId={user?.id}
                  canEdit={canEditTask(permCtx, task)}
                  canDelete={canDeleteTask(permCtx, task)}
                  onEdit={() => openEditModal(task)}
                  onDelete={() => {
                    setDeletingTask(task);
                    setDeleteReason('');
                  }}
                  onSubmit={() => submitTaskForVerification(task.id)}
                  onApprove={() => verifyTask(task.id, true)}
                  onReject={() => setRejectModalTask(task)}
                />
              ))
            ) : (
              <div className="surface-card p-10 text-center text-slate-400 text-xs">
                No tasks match your current filters.
              </div>
            )}
          </div>
        ) : (
          /* Horizontal snap scroll on mobile/tablet, 4-column grid on desktop */
          <div className="flex lg:grid lg:grid-cols-4 gap-3 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-3 no-scrollbar -mx-1 px-1">
            {[
              { title: 'To do', items: todoTasks, dot: 'bg-slate-400' },
              { title: 'In progress', items: inProgressTasks, dot: 'bg-blue-500' },
              { title: 'In review', items: waitingTasks, dot: 'bg-amber-500' },
              { title: 'Completed', items: completedTasks, dot: 'bg-emerald-600' },
            ].map((col) => (
              <div
                key={col.title}
                className="min-w-[268px] sm:min-w-[280px] lg:min-w-0 snap-start bg-slate-100/80 border border-slate-200/70 rounded-2xl p-3 flex flex-col gap-2.5"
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
                  col.items.map((task) => (
                    <TaskBoardCard
                      key={task.id}
                      task={task}
                      isBureauOrAdmin={isBureauOrAdmin}
                      canEdit={canEditTask(permCtx, task)}
                      canDelete={canDeleteTask(permCtx, task)}
                      onEdit={() => openEditModal(task)}
                      onDelete={() => {
                        setDeletingTask(task);
                        setDeleteReason('');
                      }}
                      onSubmit={col.title === 'To do' || col.title === 'In progress' ? () => submitTaskForVerification(task.id) : undefined}
                      onApprove={col.title === 'In review' ? () => verifyTask(task.id, true) : undefined}
                      onReject={col.title === 'In review' ? () => setRejectModalTask(task) : undefined}
                    />
                  ))
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Revision Modal */}
      {rejectModalTask && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/40 backdrop-blur-[2px] animate-backdrop">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl p-5 max-w-sm w-full shadow-2xl border border-slate-200 flex flex-col gap-3.5 animate-sheet-up sm:animate-modal-pop pb-safe">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Request changes</h3>
              <button onClick={() => setRejectModalTask(null)} className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Share what needs to be updated on <strong className="text-slate-800">{rejectModalTask.title}</strong>.
            </p>
            <textarea
              rows={3}
              required
              value={rejectionNote}
              onChange={(e) => setRejectionNote(e.target.value)}
              placeholder="e.g. Please format the slides with the chapter template."
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-600"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setRejectModalTask(null)}
                className="px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await verifyTask(rejectModalTask.id, false, rejectionNote);
                  setRejectModalTask(null);
                  setRejectionNote('');
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 text-white hover:bg-rose-700"
              >
                Send note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateModal && isBureauOrAdmin && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/40 backdrop-blur-[2px] animate-backdrop">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl p-5 max-w-md w-full shadow-2xl border border-slate-200 flex flex-col gap-4 animate-sheet-up sm:animate-modal-pop pb-safe">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Assign New Task</h3>
              <button onClick={() => setShowCreateModal(false)} className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="flex flex-col gap-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700">Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Prepare workshop mentor briefing"
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Instructions and expected deliverables..."
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="low">Low (10 XP)</option>
                    <option value="medium">Medium (10 XP)</option>
                    <option value="high">High (20 XP)</option>
                    <option value="urgent">Urgent (20 XP)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Assignee</label>
                  <select
                    value={newAssigneeId}
                    onChange={(e) => setNewAssigneeId(e.target.value)}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="">Assign to yourself...</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.full_name} ({m.student_id})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 font-medium cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={newReqVerification}
                  onChange={(e) => setNewReqVerification(e.target.checked)}
                  className="rounded text-[#0b6b4d]"
                />
                <span>Require bureau review before awarding XP</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0b6b4d] text-white hover:bg-[#08543c]"
                >
                  Create task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/40 backdrop-blur-[2px] animate-backdrop">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-md w-full shadow-2xl border border-slate-200 flex flex-col gap-4 animate-sheet-up sm:animate-modal-pop max-h-[90vh] overflow-y-auto pb-safe">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#0b6b4d] flex items-center justify-center">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Edit Task</h3>
                  <p className="text-[11px] text-slate-500">Changes are saved to the activity log</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="flex flex-col gap-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700">Title *</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Priority</label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as any)}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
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
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="todo">To do</option>
                    <option value="in_progress">In progress</option>
                    <option value="waiting_verification">In review</option>
                    <option value="done">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">Due date</label>
                <input
                  type="date"
                  value={editDueAt}
                  onChange={(e) => setEditDueAt(e.target.value)}
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="pt-2 border-t border-slate-100">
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
                  className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit || !editReason.trim()}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white disabled:opacity-50"
                >
                  {isSavingEdit ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Task Modal */}
      {deletingTask && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/40 backdrop-blur-[2px] animate-backdrop">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 max-w-md w-full shadow-2xl border border-slate-200 flex flex-col gap-4 animate-sheet-up sm:animate-modal-pop pb-safe">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Move task to Recycle Bin</h3>
                <p className="text-[11px] text-slate-500">Can be restored anytime by an administrator</p>
              </div>
            </div>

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
                placeholder="e.g. Merged into another task"
                className="w-full mt-1.5 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeletingTask(null)}
                className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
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
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function TaskListItem({
  task,
  isBureauOrAdmin,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  onSubmit,
  onApprove,
  onReject,
}: {
  task: Task;
  isBureauOrAdmin: boolean;
  currentUserId?: string;
  canEdit?: boolean;
  canDelete?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onSubmit: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const isDone = task.status === 'done';
  const isWaiting = task.status === 'waiting_verification';

  return (
    <div className="surface-interactive p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <button
          onClick={() => {
            if (!isDone && !isWaiting) onSubmit();
          }}
          disabled={isWaiting || isDone}
          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-all shrink-0 ${
            isDone
              ? 'bg-[#0b6b4d] border-[#0b6b4d] text-white animate-check-pop'
              : isWaiting
              ? 'bg-amber-50 border-amber-300 text-amber-700'
              : 'border-slate-300 hover:border-[#0b6b4d] bg-white text-transparent hover:text-emerald-600/50'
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
            {task.title}
          </span>

          {task.description && (
            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2 sm:line-clamp-1">{task.description}</p>
          )}

          {task.rejection_reason && (
            <div className="mt-2 p-2 rounded-lg bg-rose-50 border border-rose-200/70 text-rose-800 text-[11px]">
              <span className="font-semibold">Changes requested:</span> {task.rejection_reason}
            </div>
          )}

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold capitalize ${
                task.priority === 'urgent'
                  ? 'bg-rose-50 text-rose-700 border border-rose-200/60'
                  : task.priority === 'high'
                  ? 'bg-amber-50 text-amber-800 border border-amber-200/60'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {task.priority}
            </span>

            {task.due_at && (
              <span className="tabular-nums text-[11px] text-slate-500 inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" />
                {new Date(task.due_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            )}

            {task.xp_awarded && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-semibold">
                +XP credited
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Responsive Action Bar */}
      <div className="shrink-0 flex items-center justify-end gap-1.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
        {canEdit && onEdit && (
          <button
            onClick={onEdit}
            className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white text-slate-500 hover:text-slate-900 transition-colors"
            title="Edit task"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
        {canDelete && onDelete && (
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg border border-slate-200 hover:border-rose-200 hover:bg-rose-50 bg-white text-slate-500 hover:text-rose-600 transition-colors"
            title="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
        {isWaiting ? (
          isBureauOrAdmin ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={onReject}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
              >
                Revise
              </button>
              <button
                onClick={onApprove}
                className="px-3 py-1.5 rounded-lg bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve</span>
              </button>
            </div>
          ) : (
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/70 text-[11px] font-medium">
              In review
            </span>
          )
        ) : isDone ? (
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-medium">
            Done
          </span>
        ) : (
          <button
            onClick={onSubmit}
            className="px-3 py-1.5 rounded-lg bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold transition-colors"
          >
            Mark done
          </button>
        )}
      </div>
    </div>
  );
}

function TaskBoardCard({
  task,
  isBureauOrAdmin,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  onSubmit,
  onApprove,
  onReject,
}: {
  task: Task;
  isBureauOrAdmin: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onSubmit?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
}) {
  const isDone = task.status === 'done';
  const isWaiting = task.status === 'waiting_verification';

  return (
    <div className="p-3.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between gap-2.5 card-hover">
      <div>
        <div className="flex items-center justify-between gap-1">
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold capitalize ${
              task.priority === 'urgent'
                ? 'bg-rose-50 text-rose-700'
                : task.priority === 'high'
                ? 'bg-amber-50 text-amber-800'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {task.priority}
          </span>
          <div className="flex items-center gap-1">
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

        <h4 className={`font-semibold text-xs text-slate-900 mt-2 leading-snug ${isDone ? 'line-through text-slate-400' : ''}`}>
          {task.title}
        </h4>
        {task.description && (
          <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{task.description}</p>
        )}
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
        <span className="text-slate-400 tabular-nums">
          {task.due_at
            ? new Date(task.due_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
            : task.status.replace('_', ' ')}
        </span>

        {isWaiting && isBureauOrAdmin && onApprove ? (
          <div className="flex gap-2">
            {onReject && (
              <button onClick={onReject} className="font-medium text-slate-500 hover:text-slate-800">
                Revise
              </button>
            )}
            <button onClick={onApprove} className="font-semibold text-[#0b6b4d] hover:underline">
              Approve
            </button>
          </div>
        ) : !isDone && !isWaiting && onSubmit ? (
          <button onClick={onSubmit} className="font-semibold text-[#0b6b4d] hover:underline">
            Mark done
          </button>
        ) : null}
      </div>
    </div>
  );
}
