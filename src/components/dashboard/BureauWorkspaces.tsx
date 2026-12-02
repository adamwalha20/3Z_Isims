'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth, ActiveBureauPosition } from '@/lib/auth-context';
import Modal from '@/components/ui/Modal';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  AlertCircle,
  Plus,
  ArrowRight,
  X,
} from 'lucide-react';

// ==============================================================================
// 1. POSITION SELECTION TABS
// ==============================================================================

export function BureauPositionSelector() {
  const { activeBureauPosition, setActiveBureauPosition, bureauMembers } = useAuth();

  const positions: { key: ActiveBureauPosition; label: string; icon: string }[] = [
    { key: 'all', label: 'Overview', icon: 'dashboard' },
    { key: 'president', label: 'President', icon: 'shield_person' },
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
  ];

  return (
    <div className="w-full flex flex-col gap-2">
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 no-scrollbar">
        {positions.map((pos) => {
          const isSelected = activeBureauPosition === pos.key;
          const assignedMember = bureauMembers.find((bm) => bm.position_key === pos.key)?.member_name;
          const isVacant = !assignedMember || assignedMember === 'Unassigned';

          return (
            <button
              key={pos.key}
              onClick={() => setActiveBureauPosition(pos.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 border ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                  : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-slate-200/90'
              }`}
            >
              <span
                className="material-symbols-outlined text-[15px]"
                style={isSelected ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {pos.icon}
              </span>
              <span>{pos.label}</span>
              {pos.key !== 'all' && !isVacant && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-md font-medium ${
                    isSelected ? 'bg-white/15 text-slate-200' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {assignedMember.split(' ')[0]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ==============================================================================
// 2. VICE PRESIDENT COCKPIT
// ==============================================================================

export function VicePresidentCockpit() {
  const { tasks, decisions, addDecision, updateDecisionStatus, bureauMembers } = useAuth();
  const [showCoordModal, setShowCoordModal] = useState(false);
  const [decTitle, setDecTitle] = useState('');
  const [decDetails, setDecDetails] = useState('');

  const vpMember = bureauMembers.find((bm) => bm.position_key === 'vice_president')?.member_name || 'Unassigned';
  const isVacant = vpMember === 'Unassigned';

  const overdue = tasks.filter((t) => t.priority === 'urgent' && t.status !== 'done');
  const unresolvedDecisions = decisions.filter((d) => d.status === 'under_execution');

  const handleCreateFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decTitle.trim()) return;
    if (addDecision) {
      addDecision({
        title: decTitle.trim(),
        details: decDetails.trim() || 'Follow-up logged from Vice President workspace.',
        status: 'under_execution',
        date: new Date().toISOString().split('T')[0],
      } as any);
    }
    setDecTitle('');
    setDecDetails('');
    setShowCoordModal(false);
  };

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[#0b6b4d] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">shield_with_heart</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Vice President Coordination</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-800'
                }`}
              >
                {vpMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Cross-team follow-ups, urgent blockers & meeting resolutions</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/attendance/scanner"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
          >
            QR Scanner
          </Link>
          <button
            onClick={() => setShowCoordModal(true)}
            className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add follow-up</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Urgent tasks open</span>
          <div className="flex items-baseline gap-2 mt-1 tabular-nums">
            <span className="text-2xl font-bold text-slate-900">{overdue.length}</span>
            {overdue.length > 0 && <span className="text-[11px] font-medium text-rose-600">Needs attention</span>}
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5">Across active departments</span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Decisions in progress</span>
          <div className="flex items-baseline gap-2 mt-1 tabular-nums">
            <span className="text-2xl font-bold text-slate-900">{unresolvedDecisions.length}</span>
            <span className="text-[11px] font-medium text-emerald-700">Active</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5">From bureau assemblies</span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Departments</span>
          <div className="flex items-baseline gap-2 mt-1 tabular-nums">
            <span className="text-2xl font-bold text-slate-900">5 / 5</span>
            <span className="text-[11px] font-medium text-slate-600">On track</span>
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5">All chapter teams active</span>
        </div>
      </div>

      {decisions.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-slate-700">Recent Bureau Decisions</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {decisions.map((dec) => (
              <div
                key={dec.id}
                className="p-3 bg-white rounded-xl border border-slate-200/80 flex items-start justify-between gap-2"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-xs font-semibold text-slate-900 truncate">{dec.title}</span>
                  <span className="text-[11px] text-slate-500 line-clamp-1">{dec.details}</span>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium capitalize shrink-0 ${
                      dec.status === 'adopted' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {dec.status.replace('_', ' ')}
                  </span>
                  {dec.status !== 'adopted' && (
                    <button
                      type="button"
                      onClick={() => updateDecisionStatus(dec.id, 'adopted')}
                      className="text-[10.5px] font-semibold text-[#0b6b4d] hover:underline"
                    >
                      Mark adopted
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        isOpen={showCoordModal}
        onClose={() => setShowCoordModal(false)}
        maxWidth="md"
        icon={<Plus className="w-4 h-4" />}
        title="Log Executive Follow-up"
        subtitle="Track assembly resolutions and department deliverables"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowCoordModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="vp-followup-form"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0b6b4d] text-white hover:bg-[#08543c]"
            >
              Save follow-up
            </button>
          </>
        }
      >
        <form id="vp-followup-form" onSubmit={handleCreateFollowUp} className="flex flex-col gap-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700">Resolution or action title *</label>
            <input
              type="text"
              required
              value={decTitle}
              onChange={(e) => setDecTitle(e.target.value)}
              placeholder="e.g. Finalize amphitheater booking with administration"
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Notes</label>
            <textarea
              rows={3}
              value={decDetails}
              onChange={(e) => setDecDetails(e.target.value)}
              placeholder="Context and responsible leads..."
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 outline-none"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ==============================================================================
// 3. TREASURER WORKSPACE
// ==============================================================================

export function TreasurerCockpit() {
  const { transactions, addTransaction, approveTransaction, bureauMembers } = useAuth();
  const [showAddTxModal, setShowAddTxModal] = useState(false);
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<any>('logistics');
  const [desc, setDesc] = useState('');

  const treasurerMember = bureauMembers.find((bm) => bm.position_key === 'treasurer')?.member_name || 'Unassigned';
  const isVacant = treasurerMember === 'Unassigned';

  const totalIncome = transactions
    .filter((t) => t.transaction_type === 'income' && t.approval_status === 'approved')
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.transaction_type === 'expense' && t.approval_status === 'approved')
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const netBalance = totalIncome - totalExpense;
  const pendingApprovals = transactions.filter((t) => t.approval_status === 'pending');

  const handleRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !desc) return;
    addTransaction({
      amount: parseFloat(amount),
      currency: 'TND',
      transaction_type: txType,
      category,
      description: desc,
      date: new Date().toISOString().split('T')[0],
      approval_status: 'approved',
    });
    setAmount('');
    setDesc('');
    setShowAddTxModal(false);
  };

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-800 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">payments</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Club Treasury</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-amber-50 text-amber-900'
                }`}
              >
                {treasurerMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Budget tracking, sponsorships & expense receipts</p>
          </div>
        </div>

        <button
          onClick={() => setShowAddTxModal(true)}
          className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Log entry (TND)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-medium">Total income</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-xl sm:text-2xl font-bold text-emerald-700 mt-1">
            +{totalIncome.toFixed(2)} <span className="text-xs font-medium text-slate-500">TND</span>
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-medium">Total expenses</span>
            <TrendingDown className="w-4 h-4 text-rose-600" />
          </div>
          <span className="text-xl sm:text-2xl font-bold text-rose-600 mt-1">
            -{totalExpense.toFixed(2)} <span className="text-xs font-medium text-slate-500">TND</span>
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/80 flex flex-col">
          <div className="flex items-center justify-between text-emerald-900">
            <span className="text-[11px] font-medium">Available balance</span>
            <span className="material-symbols-outlined text-[17px]">account_balance_wallet</span>
          </div>
          <span className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            {netBalance.toFixed(2)} <span className="text-xs font-semibold text-emerald-800">TND</span>
          </span>
        </div>
      </div>

      {pendingApprovals.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-950">
            <div className="flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-700" />
              <span>Pending expenses ({pendingApprovals.length})</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {pendingApprovals.map((tx) => (
              <div
                key={tx.id}
                className="p-2.5 bg-white rounded-lg border border-amber-200/70 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-slate-900 block truncate">{tx.description}</span>
                  <div className="text-[11px] text-slate-500 capitalize">{tx.category} · {tx.date}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-rose-600 tabular-nums">{tx.amount} TND</span>
                  <button
                    onClick={() => approveTransaction(tx.id, 'approved')}
                    className="px-2.5 py-1 rounded-md bg-[#0b6b4d] text-white font-semibold text-[11px] hover:bg-[#08543c]"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => approveTransaction(tx.id, 'rejected')}
                    className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px] hover:bg-slate-200"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {transactions.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-slate-700">Recent Entries</span>
          <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden divide-y divide-slate-100">
            {transactions.slice(0, 4).map((tx) => (
              <div key={tx.id} className="p-3 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      tx.transaction_type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      {tx.transaction_type === 'income' ? 'south_west' : 'north_east'}
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-semibold text-slate-900 truncate">{tx.description}</span>
                    <span className="text-[11px] text-slate-400 capitalize">
                      {tx.category.replace('_', ' ')} · {tx.date}
                    </span>
                  </div>
                </div>
                <span
                  className={`font-bold tabular-nums shrink-0 ${
                    tx.transaction_type === 'income' ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {tx.transaction_type === 'income' ? '+' : '-'}
                  {Number(tx.amount).toFixed(2)} TND
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        isOpen={showAddTxModal}
        onClose={() => setShowAddTxModal(false)}
        maxWidth="md"
        icon={<Plus className="w-4 h-4" />}
        title="Record Treasury Entry"
        subtitle="Log an income or expense in the chapter ledger"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowAddTxModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="treasury-entry-form"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0b6b4d] text-white hover:bg-[#08543c]"
            >
              Save entry
            </button>
          </>
        }
      >
        <form id="treasury-entry-form" onSubmit={handleRecord} className="flex flex-col gap-3.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTxType('expense')}
              className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                txType === 'expense'
                  ? 'bg-rose-50 text-rose-800 border-rose-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Expense (-)
            </button>
            <button
              type="button"
              onClick={() => setTxType('income')}
              className={`py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                txType === 'income'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Income (+)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Amount (TND) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="250.00"
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600/20 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-emerald-600/20 outline-none"
              >
                <option value="sponsorship">Sponsorship</option>
                <option value="university_subsidy">University Grant</option>
                <option value="logistics">Logistics & Printing</option>
                <option value="catering">Refreshments & Catering</option>
                <option value="equipment">Equipment & Sensors</option>
                <option value="misc">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Description *</label>
            <input
              type="text"
              required
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="e.g. Workshop banners & badges"
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-600/20 outline-none"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}

// ==============================================================================
// 4. HUMAN RESOURCES MANAGER
// ==============================================================================

export function HrManagerCockpit() {
  const { recruitmentApps, updateApplicationStatus, members, approveMembership, bureauMembers } = useAuth();
  const hrMember = bureauMembers.find((bm) => bm.position_key === 'hr_manager')?.member_name || 'Unassigned';
  const isVacant = hrMember === 'Unassigned';
  const pendingMembers = members.filter((m) => m.membership?.membership_status === 'pending');
  const pendingCount = pendingMembers.length;

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-700 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">badge</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Human Resources & Membership</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-rose-50 text-rose-800'
                }`}
              >
                {hrMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Member approvals, onboarding & department placement</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/admin/members"
            className="px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <span>Approvals ({pendingCount})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/members"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
          >
            Directory ({members.length})
          </Link>
        </div>
      </div>

      {pendingMembers.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-slate-700">Pending Member Verifications ({pendingMembers.length})</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {pendingMembers.slice(0, 4).map((m) => (
              <div
                key={m.id}
                className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/80 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-xs text-slate-900 block truncate">{m.full_name}</span>
                  <span className="text-[11px] text-slate-500 block truncate">
                    {m.student_id || 'Pending ID'} · {m.study_field || 'ISIMS'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => approveMembership(m.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#0b6b4d] hover:bg-[#08543c] text-white font-semibold text-[11px] shrink-0"
                >
                  Approve
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {recruitmentApps.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-slate-700">Recent Student Applications</span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {recruitmentApps.map((app) => (
              <div
                key={app.id}
                className="p-3.5 bg-[#f7f8f6] rounded-xl border border-slate-200/80 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-xs text-slate-900 truncate">{app.full_name}</span>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-md capitalize shrink-0 ${
                        app.status === 'accepted' ? 'bg-emerald-50 text-emerald-800' : 'bg-blue-50 text-blue-800'
                      }`}
                    >
                      {app.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {app.student_id} · {app.study_field}
                  </div>
                  <div className="text-[11px] text-emerald-800 font-medium mt-1">
                    Unit: {app.department_preference}
                  </div>
                </div>

                {app.status !== 'accepted' && (
                  <div className="flex gap-1.5 pt-2 border-t border-slate-200/60">
                    <button
                      onClick={() => updateApplicationStatus(app.id, 'accepted')}
                      className="flex-1 py-1.5 rounded-lg bg-[#0b6b4d] text-white font-semibold text-[11px] hover:bg-[#08543c]"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => updateApplicationStatus(app.id, 'interview_scheduled')}
                      className="flex-1 py-1.5 rounded-lg bg-white text-slate-700 border border-slate-200 font-medium text-[11px] hover:bg-slate-50"
                    >
                      Interview
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ==============================================================================
// 5. MARKETING & DESIGN MANAGER
// ==============================================================================

export function MarketingCockpit() {
  const { campaigns, addCampaign, updateCampaignStatus, bureauMembers } = useAuth();
  const [showNewCamp, setShowNewCamp] = useState(false);
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<any>('instagram');
  const [captionDraft, setCaptionDraft] = useState('');
  const [plannedDate, setPlannedDate] = useState('');

  const mktgMember = bureauMembers.find((bm) => bm.position_key === 'marketing_design_manager')?.member_name || 'Unassigned';
  const isVacant = mktgMember === 'Unassigned';

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addCampaign({
      title: title.trim(),
      platform,
      caption_draft: captionDraft.trim() || undefined,
      status: 'in_production',
      planned_date: plannedDate || new Date().toISOString().split('T')[0],
    });
    setTitle('');
    setCaptionDraft('');
    setShowNewCamp(false);
  };

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/70 text-indigo-700 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">palette</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Marketing & Design</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-indigo-50 text-indigo-800'
                }`}
              >
                {mktgMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Visual assets, social media posts & campus posters</p>
          </div>
        </div>

        <button
          onClick={() => setShowNewCamp(!showNewCamp)}
          className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New campaign</span>
        </button>
      </div>

      {showNewCamp && (
        <form onSubmit={handleAdd} className="p-3.5 bg-[#f7f8f6] rounded-xl border border-slate-200 flex flex-col gap-2.5 animate-dropdown">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Campaign title (e.g. Green Tech Workshop Poster)"
              className="sm:col-span-2 px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            >
              <option value="instagram">Instagram</option>
              <option value="facebook">Facebook</option>
              <option value="linkedin">LinkedIn</option>
              <option value="tiktok">TikTok</option>
              <option value="campus_poster">Campus Poster</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={captionDraft}
              onChange={(e) => setCaptionDraft(e.target.value)}
              placeholder="Caption draft / design brief (optional)"
              className="sm:col-span-2 px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
            <input
              type="date"
              value={plannedDate}
              onChange={(e) => setPlannedDate(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div className="flex items-center gap-2 justify-end">
            <button type="button" onClick={() => setShowNewCamp(false)} className="px-3 py-1.5 text-xs text-slate-500">
              Cancel
            </button>
            <button type="submit" className="px-3.5 py-1.5 bg-[#0b6b4d] text-white text-xs font-semibold rounded-lg">
              Save campaign
            </button>
          </div>
        </form>
      )}

      {campaigns.length === 0 ? (
        <div className="p-6 rounded-xl bg-[#f7f8f6] border border-dashed border-slate-200 text-center text-xs text-slate-500">
          No active campaigns yet. Click <strong>New campaign</strong> to plan your next post or campus poster.
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {campaigns.map((camp) => (
          <div
            key={camp.id}
            className="p-3.5 bg-[#f7f8f6] rounded-xl border border-slate-200/80 flex flex-col justify-between gap-2.5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                  {camp.platform}
                </span>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-md capitalize ${
                    camp.status === 'published' ? 'bg-emerald-50 text-emerald-800' : 'bg-white text-slate-600'
                  }`}
                >
                  {camp.status.replace('_', ' ')}
                </span>
              </div>
              <h3 className="font-semibold text-xs text-slate-900 mt-2">{camp.title}</h3>
              {camp.caption_draft && (
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{camp.caption_draft}</p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-[11px] text-slate-500">
              <span>{camp.planned_date || 'Unscheduled'}</span>
              {camp.status !== 'published' && (
                <button
                  onClick={() => updateCampaignStatus(camp.id, 'published')}
                  className="text-[#0b6b4d] font-semibold hover:underline"
                >
                  Mark published
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}

// ==============================================================================
// 6. SUSTAINABLE CAMPUS MANAGER
// ==============================================================================

export function SustainableCampusCockpit() {
  const { initiatives, addInitiative, updateInitiativeProgress, bureauMembers } = useAuth();
  const [showNewInit, setShowNewInit] = useState(false);
  const [initTitle, setInitTitle] = useState('');
  const [initCategory, setInitCategory] = useState<any>('recycling');
  const [initTarget, setInitTarget] = useState('100');
  const [initUnit, setInitUnit] = useState('kg');

  const sustMember = bureauMembers.find((bm) => bm.position_key === 'sustainable_campus_manager')?.member_name || 'Unassigned';
  const isVacant = sustMember === 'Unassigned';

  const handleCreateInitiative = (e: React.FormEvent) => {
    e.preventDefault();
    if (!initTitle.trim()) return;
    addInitiative({
      title: initTitle.trim(),
      category: initCategory,
      status: 'active',
      target_metric: Math.max(1, parseFloat(initTarget) || 100),
      current_metric: 0,
      metric_unit: initUnit.trim() || 'units',
    });
    setInitTitle('');
    setInitTarget('100');
    setShowNewInit(false);
  };

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[#0b6b4d] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">eco</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Sustainable Campus Initiatives</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-800'
                }`}
              >
                {sustMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Campus recycling, tree planting & energy tracking</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowNewInit(!showNewInit)}
          className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New initiative</span>
        </button>
      </div>

      {showNewInit && (
        <form onSubmit={handleCreateInitiative} className="p-3.5 bg-[#f7f8f6] rounded-xl border border-slate-200 flex flex-col gap-2.5 animate-dropdown">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={initTitle}
              onChange={(e) => setInitTitle(e.target.value)}
              placeholder="Initiative title (e.g. ISIMS Plastic Recycling Drive)"
              className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
            <select
              value={initCategory}
              onChange={(e) => setInitCategory(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            >
              <option value="recycling">Recycling & Waste</option>
              <option value="tree_planting">Tree Planting</option>
              <option value="energy_saving">Energy Saving</option>
              <option value="water_conservation">Water Conservation</option>
              <option value="awareness">Eco Awareness</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="1"
              required
              value={initTarget}
              onChange={(e) => setInitTarget(e.target.value)}
              placeholder="Target goal (e.g. 100)"
              className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
            <input
              type="text"
              required
              value={initUnit}
              onChange={(e) => setInitUnit(e.target.value)}
              placeholder="Unit (kg, trees, kWh...)"
              className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowNewInit(false)} className="px-3 py-1.5 text-xs text-slate-500">
              Cancel
            </button>
            <button type="submit" className="px-3.5 py-1.5 bg-[#0b6b4d] text-white text-xs font-semibold rounded-lg">
              Launch initiative
            </button>
          </div>
        </form>
      )}

      {initiatives.length === 0 ? (
        <div className="p-6 rounded-xl bg-[#f7f8f6] border border-dashed border-slate-200 text-center text-xs text-slate-500">
          No sustainability initiatives tracked yet. Click <strong>New initiative</strong> to start measuring campus eco impact.
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {initiatives.map((init) => {
          const pct = Math.min(100, Math.round((init.current_metric / init.target_metric) * 100));
          return (
            <div
              key={init.id}
              className="p-3.5 bg-[#f7f8f6] rounded-xl border border-slate-200/80 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between tabular-nums">
                  <span className="text-[10.5px] font-semibold capitalize text-emerald-800">
                    {init.category.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-bold text-slate-700">{pct}%</span>
                </div>
                <h3 className="font-semibold text-xs text-slate-900 mt-1">{init.title}</h3>

                <div className="w-full bg-slate-200/70 h-1.5 rounded-full overflow-hidden mt-3">
                  <div className="bg-[#0b6b4d] h-full rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>

                <div className="flex justify-between items-baseline mt-1.5 text-xs tabular-nums">
                  <span className="font-bold text-slate-900">{init.current_metric}</span>
                  <span className="text-[11px] text-slate-500">
                    Goal: {init.target_metric} {init.metric_unit}
                  </span>
                </div>
              </div>

              <button
                onClick={() => updateInitiativeProgress(init.id, init.current_metric + 10)}
                className="w-full py-1.5 rounded-lg bg-white hover:bg-emerald-50 text-emerald-800 font-semibold text-[11px] border border-slate-200 transition-colors"
              >
                + Record progress (+10)
              </button>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}

// ==============================================================================
// 7. PARTNERSHIPS & SPONSORSHIPS MANAGER
// ==============================================================================

export function PartnershipsCockpit() {
  const { partners, addPartner, updatePartnerStage, bureauMembers } = useAuth();
  const [showAddPartner, setShowAddPartner] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [pledgedAmount, setPledgedAmount] = useState('');
  const [stage, setStage] = useState<any>('lead');

  const partMember =
    bureauMembers.find((bm) => bm.position_key === 'partnerships_sponsorship_manager')?.member_name || 'Unassigned';
  const isVacant = partMember === 'Unassigned';

  const totalCommitted = partners
    .filter((p) => p.pipeline_stage === 'confirmed')
    .reduce((acc, p) => acc + Number(p.sponsorship_amount_tnd), 0);

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim()) return;
    addPartner({
      organization_name: orgName.trim(),
      contact_name: contactName.trim() || 'Partner Contact',
      contact_phone: contactPhone.trim() || undefined,
      pipeline_stage: stage,
      sponsorship_amount_tnd: parseFloat(pledgedAmount) || 0,
      deliverables: [],
    });
    setOrgName('');
    setContactName('');
    setContactPhone('');
    setPledgedAmount('');
    setShowAddPartner(false);
  };

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200/70 text-teal-800 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">handshake</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Partnerships & Sponsors</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-teal-50 text-teal-800'
                }`}
              >
                {partMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">External partners, institutional agreements & grants</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-3 py-1.5 bg-emerald-50/70 rounded-xl border border-emerald-200/70 text-xs font-medium text-slate-700 tabular-nums">
            Confirmed: <span className="font-bold text-emerald-800">{totalCommitted.toFixed(2)} TND</span>
          </div>
          <button
            type="button"
            onClick={() => setShowAddPartner(!showAddPartner)}
            className="px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add partner</span>
          </button>
        </div>
      </div>

      {showAddPartner && (
        <form onSubmit={handleAddPartner} className="p-3.5 bg-[#f7f8f6] rounded-xl border border-slate-200 flex flex-col gap-2.5 animate-dropdown">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Organization / Sponsor name *"
              className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Contact person name"
              className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="Phone (+216...)"
              className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600 font-mono"
            />
            <input
              type="number"
              min="0"
              step="10"
              value={pledgedAmount}
              onChange={(e) => setPledgedAmount(e.target.value)}
              placeholder="Pledged amount (TND)"
              className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
            >
              <option value="lead">Lead</option>
              <option value="contacted">Contacted</option>
              <option value="negotiation">Negotiation</option>
              <option value="confirmed">Confirmed</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAddPartner(false)} className="px-3 py-1.5 text-xs text-slate-500">
              Cancel
            </button>
            <button type="submit" className="px-3.5 py-1.5 bg-[#0b6b4d] text-white text-xs font-semibold rounded-lg">
              Save partner
            </button>
          </div>
        </form>
      )}

      {partners.length === 0 ? (
        <div className="p-6 rounded-xl bg-[#f7f8f6] border border-dashed border-slate-200 text-center text-xs text-slate-500">
          No sponsors or partners in pipeline yet. Click <strong>Add partner</strong> to log a new sponsorship lead.
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {partners.map((partner) => (
          <div
            key={partner.id}
            className="p-3.5 bg-[#f7f8f6] rounded-xl border border-slate-200/80 flex flex-col justify-between gap-2.5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-xs text-slate-900 truncate">{partner.organization_name}</span>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-md capitalize shrink-0 ${
                    partner.pipeline_stage === 'confirmed' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {partner.pipeline_stage.replace('_', ' ')}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {partner.contact_name} {partner.contact_phone ? `· ${partner.contact_phone}` : ''}
              </div>
              <div className="text-xs font-bold text-slate-900 mt-2 tabular-nums">
                {partner.sponsorship_amount_tnd} TND pledged
              </div>
            </div>

            {partner.pipeline_stage !== 'confirmed' && (
              <button
                onClick={() => updatePartnerStage(partner.id, 'confirmed')}
                className="w-full py-1.5 rounded-lg bg-white hover:bg-teal-50 text-teal-900 font-semibold text-[11px] border border-slate-200 transition-colors"
              >
                Mark confirmed
              </button>
            )}
          </div>
        ))}
      </div>
      )}
    </div>
  );
}

// ==============================================================================
// 8. SECRETARY GENERAL WORKSPACE
// ==============================================================================

export function SecretaryGeneralCockpit() {
  const { meetings, decisions, documents, bureauMembers, addDecision, updateDecisionStatus } = useAuth();
  const [showDecForm, setShowDecForm] = useState(false);
  const [decTitle, setDecTitle] = useState('');
  const [decDetails, setDecDetails] = useState('');

  const secMember = bureauMembers.find((bm) => bm.position_key === 'secretary_general')?.member_name || 'Unassigned';
  const isVacant = secMember === 'Unassigned';

  const upcomingMeetings = meetings.filter((m) => new Date(m.starts_at) >= new Date());
  const pendingActions = decisions.filter((d) => d.status === 'under_execution');

  const handleLogDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decTitle.trim()) return;
    addDecision({
      title: decTitle.trim(),
      details: decDetails.trim() || 'Recorded by Secretary General.',
      status: 'under_execution',
    } as any);
    setDecTitle('');
    setDecDetails('');
    setShowDecForm(false);
  };

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/70 text-blue-800 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">history_edu</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Secretary General Records</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-blue-50 text-blue-800'
                }`}
              >
                {secMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Meeting minutes (PV), attendance scanner, charters & resolutions</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/attendance/scanner"
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            QR Scanner
          </Link>
          <Link
            href="/documents"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
          >
            Vault ({documents.length})
          </Link>
          <button
            type="button"
            onClick={() => setShowDecForm(!showDecForm)}
            className="px-3 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log decision</span>
          </button>
          <Link
            href="/meetings"
            className="px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule meeting</span>
          </Link>
        </div>
      </div>

      {showDecForm && (
        <form onSubmit={handleLogDecision} className="p-3.5 bg-[#f7f8f6] rounded-xl border border-slate-200 flex flex-col gap-2 animate-dropdown">
          <input
            type="text"
            required
            value={decTitle}
            onChange={(e) => setDecTitle(e.target.value)}
            placeholder="Resolution / PV Decision title *"
            className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
          />
          <input
            type="text"
            value={decDetails}
            onChange={(e) => setDecDetails(e.target.value)}
            placeholder="Details or assigned owner (optional)"
            className="px-3 py-2 text-xs rounded-lg bg-white border border-slate-200 focus:outline-none focus:border-emerald-600"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowDecForm(false)} className="px-3 py-1.5 text-xs text-slate-500">
              Cancel
            </button>
            <button type="submit" className="px-3.5 py-1.5 bg-[#0b6b4d] text-white text-xs font-semibold rounded-lg">
              Record decision
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Meetings logged</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{meetings.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">{upcomingMeetings.length} upcoming</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Recorded decisions</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{decisions.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">{pendingActions.length} in progress</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Vault files</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{documents.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">Minutes & handover docs</span>
        </div>
      </div>

      {decisions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {decisions.slice(0, 4).map((dec) => (
            <div key={dec.id} className="p-3 bg-white rounded-xl border border-slate-200/80 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-slate-900 block truncate">{dec.title}</span>
                <span className="text-[11px] text-slate-500 line-clamp-1">{dec.details}</span>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium capitalize ${dec.status === 'adopted' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                  {dec.status.replace('_', ' ')}
                </span>
                {dec.status !== 'adopted' && (
                  <button
                    type="button"
                    onClick={() => updateDecisionStatus(dec.id, 'adopted')}
                    className="text-[10.5px] font-semibold text-[#0b6b4d] hover:underline"
                  >
                    Mark adopted
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==============================================================================
// 9. EVENTS MANAGER WORKSPACE
// ==============================================================================

export function EventsManagerCockpit() {
  const { events, bureauMembers } = useAuth();
  const evtMember = bureauMembers.find((bm) => bm.position_key === 'events_manager')?.member_name || 'Unassigned';
  const isVacant = evtMember === 'Unassigned';

  const upcoming = events.filter((e) => new Date(e.starts_at) >= new Date());
  const totalRegistrations = events.reduce((acc, e) => acc + (e.registrations_count || 0), 0);

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-800 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">event</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Events & Campus Logistics</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-amber-50 text-amber-900'
                }`}
              >
                {evtMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Workshops, room bookings & attendee check-in</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/certificates"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
          >
            Certificates
          </Link>
          <Link
            href="/events"
            className="px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <span>Open calendar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Events listed</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{events.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">{upcoming.length} upcoming</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Registrations</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{totalRegistrations}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">Across club events</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Guest QR Tickets</span>
          <div className="text-xl font-bold text-emerald-700 mt-1">Active</div>
          <span className="text-[11px] text-slate-400 mt-0.5">Public registration links live</span>
        </div>
      </div>
    </div>
  );
}

// ==============================================================================
// 10. PROJECT MANAGER WORKSPACE
// ==============================================================================

export function ProjectManagerCockpit() {
  const { projects, tasks, bureauMembers } = useAuth();
  const pmMember = bureauMembers.find((bm) => bm.position_key === 'project_manager')?.member_name || 'Unassigned';
  const isVacant = pmMember === 'Unassigned';

  const activeProjects = projects.filter((p) => p.status === 'active');
  const blockedTasks = tasks.filter((t) => t.status === 'blocked');

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200/70 text-sky-800 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Project Delivery</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-sky-50 text-sky-800'
                }`}
              >
                {pmMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Student initiatives, milestones & sprint progress</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/tasks"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
          >
            Tasks ({tasks.length})
          </Link>
          <Link
            href="/projects"
            className="px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <span>View projects</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Projects</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{projects.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">{activeProjects.length} active</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Blocked tasks</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{blockedTasks.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">Needing support</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Completed tasks</span>
          <div className="text-2xl font-bold text-emerald-700 mt-1">
            {tasks.filter((t) => t.status === 'done').length}
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5">Out of {tasks.length} total</span>
        </div>
      </div>
    </div>
  );
}

// ==============================================================================
// 11. COMMUNICATION & ENGAGEMENT MANAGER
// ==============================================================================

export function CommsEngagementCockpit() {
  const { announcements, bureauMembers } = useAuth();
  const commsMember =
    bureauMembers.find((bm) => bm.position_key === 'communication_engagement_manager')?.member_name || 'Unassigned';
  const isVacant = commsMember === 'Unassigned';

  const published = announcements.filter((a) => a.status === 'published');
  const pinned = announcements.filter((a) => a.is_pinned);

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-800 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">campaign</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Communications & Member Updates</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-amber-50 text-amber-900'
                }`}
              >
                {commsMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Club announcements, email broadcasts & member notices</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/polls"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
          >
            Club Polls
          </Link>
          <Link
            href="/announcements"
            className="px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Post announcement</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Announcements</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{announcements.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">{published.length} published</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Pinned</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{pinned.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">Featured at top of feed</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Audience</span>
          <div className="text-xl font-bold text-emerald-800 mt-1">All Members</div>
          <span className="text-[11px] text-slate-400 mt-0.5">In-app & email opted-in</span>
        </div>
      </div>
    </div>
  );
}

// ==============================================================================
// 12. PRESIDENT COCKPIT
// ==============================================================================

export function PresidentCockpit() {
  const { members, bureauMembers, decisions, meetings } = useAuth();
  const presidentMember = bureauMembers.find((bm) => bm.position_key === 'president')?.member_name || 'Unassigned';
  const isVacant = presidentMember === 'Unassigned';

  const activeMembers = members.filter((m) => m.membership?.membership_status === 'active');
  const pendingMembers = members.filter((m) => m.membership?.membership_status === 'pending');
  const filledMandates = bureauMembers.filter((bm) => bm.member_name && bm.member_name !== 'Unassigned').length;

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">shield_person</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Chapter Presidency</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-slate-900 text-white'
                }`}
              >
                {presidentMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Chapter direction, university relations & bureau leadership</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/admin/members"
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Applications ({pendingMembers.length})</span>
          </Link>
          <Link
            href="/polls"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
          >
            Bureau Votes
          </Link>
          <Link
            href="/certificates"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
          >
            Certificates
          </Link>
          <Link
            href="/attendance/scanner"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
          >
            QR Scanner
          </Link>
          <Link
            href="/meetings"
            className="px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Schedule assembly</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 tabular-nums">
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Active members</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{activeMembers.length}</div>
          <span className="text-[11px] text-emerald-700 font-medium mt-0.5">{pendingMembers.length} awaiting review</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Bureau seats</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {filledMandates} / {bureauMembers.length || 12}
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5">Assigned officers</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Resolutions</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{decisions.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">Adopted this term</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Meetings</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{meetings.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">In chapter archive</span>
        </div>
      </div>
    </div>
  );
}

// ==============================================================================
// 13. TRAINING & INNOVATION COCKPIT
// ==============================================================================

export function TrainingInnovationCockpit() {
  const { bureauMembers, tasks, projects } = useAuth();
  const leadMember = bureauMembers.find((bm) => bm.position_key === 'training_innovation')?.member_name || 'Unassigned';
  const isVacant = leadMember === 'Unassigned';

  const techTasks = tasks.filter(
    (t) =>
      t.department?.slug?.includes('training') ||
      t.title.toLowerCase().includes('training') ||
      t.title.toLowerCase().includes('workshop')
  );
  const activeProjects = projects.filter((p) => p.status === 'active' || p.status === 'planning');

  return (
    <div className="surface-card p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[#0b6b4d] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">psychology</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-sm text-slate-900">Training & Innovation</h2>
              <span
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium ${
                  isVacant ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-800'
                }`}
              >
                {leadMember}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Technical workshops, peer mentoring & student prototypes</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            href="/attendance"
            className="px-3 py-1.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Plan workshop</span>
          </Link>
          <Link
            href="/certificates"
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
          >
            Issue certificates
          </Link>
          <Link
            href="/projects"
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New project</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Workshop tasks</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{techTasks.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">Web, IoT & sustainability tracks</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Student projects</span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{activeProjects.length}</div>
          <span className="text-[11px] text-slate-400 mt-0.5">In planning or active build</span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col">
          <span className="text-[11px] font-medium text-slate-500">Mentorship</span>
          <div className="text-xl font-bold text-emerald-700 mt-1">Open</div>
          <span className="text-[11px] text-slate-400 mt-0.5">Weekly lab sessions at ISIMS</span>
        </div>
      </div>
    </div>
  );
}
