'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import {
  Shield,
  ShieldAlert,
  Users,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Edit3,
  UserCheck,
  Award,
  Sparkles,
  Search,
  Check,
  X,
  UserPlus,
  Briefcase,
  GraduationCap,
  Plus,
  Trash2,
} from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { isSuperAdminEmail } from '@/lib/constants/auth';
import { getSafeAvatar } from '@/lib/constants/avatars';
import { useCurrentMandate } from '@/lib/constants/mandate';

export default function AdminRolesPage() {
  const { user, bureauMembers, assignBureauPosition, setUserRole, members, approveMembership, isAdmin, activeRole, userBureauPositions, refreshXpData } = useAuth();
  const currentMandate = useCurrentMandate();
  const [activeTab, setActiveTab] = useState<'bureau' | 'users'>('bureau');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Add Assistant Role modal state
  const [showAddAssistantModal, setShowAddAssistantModal] = useState(false);
  const [assistantParentKey, setAssistantParentKey] = useState('treasurer');
  const [assistantDisplayName, setAssistantDisplayName] = useState('Assistant Treasurer');
  const [assistantMemberId, setAssistantMemberId] = useState('');
  const [isCreatingAssistant, setIsCreatingAssistant] = useState(false);

  const isPresident = (userBureauPositions || []).includes('president') && activeRole !== 'member';
  const isAdminAccess = activeRole === 'admin' && (isAdmin || isSuperAdminEmail(user?.email) || user?.student_id?.toUpperCase().startsWith('ISIMS-ADMIN'));
  const isAuthorized = isAdminAccess || isPresident;

  if (!isAuthorized) {
    return (
      <AppShell>
        <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-base font-extrabold text-slate-900">Access Restricted</h2>
          <p className="text-xs text-slate-500 max-w-sm">
            Managing executive bureau positions and assigning roles is exclusively reserved for the Club President and Administrators.
          </p>
          <div className="mt-2 text-[11px] font-mono text-slate-400">
            Current account: {user?.email || 'Guest / Unverified'}
          </div>
        </div>
      </AppShell>
    );
  }

  const handleAssignBureau = async (positionKey: string) => {
    if (!selectedUserId) return;
    setStatusMessage(null);

    const targetUser = members.find((m) => m.id === selectedUserId);
    const memberName = targetUser?.full_name || 'Unassigned';

    const res = await assignBureauPosition(positionKey, selectedUserId, memberName);
    if (res.success) {
      setStatusMessage({ text: `Successfully updated ${positionKey.replace(/_/g, ' ')} assignment.`, type: 'success' });
      setEditingKey(null);
      setSelectedUserId('');
    } else {
      setStatusMessage({ text: res.error || 'Failed to update assignment.', type: 'error' });
    }
  };

  const handleUnassignBureau = async (positionKey: string) => {
    setStatusMessage(null);
    const res = await assignBureauPosition(positionKey, 'unassigned', 'Unassigned');
    if (res.success) {
      setStatusMessage({ text: `Position vacated.`, type: 'success' });
      setEditingKey(null);
    }
  };

  const handleChangeUserRole = async (userId: string, newRole: 'admin' | 'bureau' | 'member', userName: string) => {
    setStatusMessage(null);
    const res = await setUserRole(userId, newRole);
    if (res.success) {
      setStatusMessage({ text: `Updated ${userName}'s system role to ${newRole.toUpperCase()}.`, type: 'success' });
    } else {
      setStatusMessage({ text: res.error || 'Failed to update role.', type: 'error' });
    }
  };

  const baseBureauRoles = bureauMembers.filter((b) => !b.position_key.startsWith('assistant_'));

  const handleCreateAssistantRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assistantParentKey || !assistantDisplayName.trim()) return;
    setIsCreatingAssistant(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/admin/roles/positions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parentPositionKey: assistantParentKey,
          displayName: assistantDisplayName.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setStatusMessage({ text: data.error || 'Failed to add assistant role.', type: 'error' });
        return;
      }

      if (assistantMemberId && data.position?.key) {
        const target = members.find((m) => m.id === assistantMemberId);
        await assignBureauPosition(data.position.key, assistantMemberId, target?.full_name);
      } else {
        await refreshXpData();
      }

      setStatusMessage({
        text: `Added "${assistantDisplayName.trim()}" — inherits full permissions & cockpit from its parent Bureau role!`,
        type: 'success',
      });
      setShowAddAssistantModal(false);
      setAssistantMemberId('');
    } catch (err: any) {
      setStatusMessage({ text: err?.message || 'Error creating assistant role.', type: 'error' });
    } finally {
      setIsCreatingAssistant(false);
    }
  };

  const handleDeleteAssistantRole = async (positionKey: string, positionName: string) => {
    if (!confirm(`Remove custom assistant role "${positionName}"?`)) return;
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/admin/roles/positions?positionKey=${encodeURIComponent(positionKey)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await refreshXpData();
        setStatusMessage({ text: `Removed assistant role "${positionName}".`, type: 'success' });
      } else {
        setStatusMessage({ text: data.error || 'Failed to remove assistant role.', type: 'error' });
      }
    } catch (err: any) {
      setStatusMessage({ text: err?.message || 'Error deleting assistant role.', type: 'error' });
    }
  };

  const handleApproveMember = async (userId: string, userName: string) => {
    setStatusMessage(null);
    const res = await approveMembership(userId);
    if (res.success) {
      setStatusMessage({ text: `Approved and activated ${userName}'s membership!`, type: 'success' });
    } else {
      setStatusMessage({ text: res.error || 'Failed to approve member.', type: 'error' });
    }
  };

  const filteredMembers = members.filter((m) => {
    const query = searchQuery.toLowerCase();
    return (
      m.full_name.toLowerCase().includes(query) ||
      (m.student_id && m.student_id.toLowerCase().includes(query)) ||
      (m.study_field && m.study_field.toLowerCase().includes(query)) ||
      (m.skills && m.skills.some((sk) => sk.toLowerCase().includes(query)))
    );
  });

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 flex flex-col gap-5 max-w-5xl mx-auto w-full stagger-children">
        {/* Navigation Back */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Link
            href={isAdminAccess ? '/admin' : '/'}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isAdminAccess ? 'Back to Admin' : 'Back to Dashboard'}</span>
          </Link>
          <span className="text-[11px] font-medium bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-md">
            {currentMandate} Mandate
          </span>
        </div>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-[-0.02em]">
              Bureau Mandates & Member Roles
            </h1>
            <p className="text-xs text-slate-500">
              Assign students to official bureau positions, add Bureau Assistants, and manage workspace permissions.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center flex-wrap">
            <button
              type="button"
              onClick={() => {
                const firstParent = baseBureauRoles[0];
                if (firstParent) {
                  setAssistantParentKey(firstParent.position_key);
                  setAssistantDisplayName(`Assistant ${firstParent.position_name}`);
                }
                setAssistantMemberId('');
                setShowAddAssistantModal(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Assistant Role</span>
            </button>
            {isAdminAccess && (
              <Link
                href="/admin/audit-logs"
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 border border-slate-200 shadow-2xs"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                <span>Audit Logs & Undo</span>
              </Link>
            )}
          </div>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center justify-between border animate-dropdown ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="font-semibold">{statusMessage.text}</span>
            </div>
            <button onClick={() => setStatusMessage(null)} className="p-1 text-slate-400 hover:text-slate-600">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 gap-4 sm:gap-6 text-xs font-semibold overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('bureau')}
            className={`pb-2.5 flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'bureau'
                ? 'border-[#0b6b4d] text-[#0b6b4d]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Bureau Mandates ({bureauMembers.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-2.5 flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'users'
                ? 'border-[#0b6b4d] text-[#0b6b4d]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>All Members ({members.length})</span>
          </button>
        </div>

        {/* =====================================================================
            TAB 1: BUREAU MANDATE ASSIGNMENTS
        ===================================================================== */}
        {activeTab === 'bureau' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {bureauMembers.map((bm) => {
              const isEditing = editingKey === bm.position_key;
              const isVacant = !bm.member_name || bm.member_name === 'Unassigned';

              return (
                <div
                  key={bm.position_key}
                  className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between gap-3 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          {bm.department}
                        </span>
                        {bm.position_key.startsWith('assistant_') && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                            Assistant • Full Role Access
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setEditingKey(isEditing ? null : bm.position_key);
                            setSelectedUserId('');
                          }}
                          className="px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded-md flex items-center gap-1 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{isVacant ? 'Assign Officer' : 'Reassign'}</span>
                        </button>
                        {bm.position_key.startsWith('assistant_') && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAssistantRole(bm.position_key, bm.position_name)}
                            title="Remove assistant role"
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="font-semibold text-sm text-slate-900 mt-2">{bm.position_name}</h3>

                    {isEditing ? (
                      <div className="mt-2.5 flex flex-col gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200 animate-in fade-in">
                        <label className="text-[11px] font-semibold text-slate-700">
                          Select Registered Member to Assign:
                        </label>
                        <select
                          value={selectedUserId}
                          onChange={(e) => setSelectedUserId(e.target.value)}
                          className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-emerald-600"
                        >
                          <option value="">-- Choose registered student --</option>
                          {members.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.full_name} ({m.student_id || 'ID Pending'}) • {m.study_field || 'Student'}
                            </option>
                          ))}
                        </select>

                        <div className="flex justify-between items-center mt-1">
                          {!isVacant ? (
                            <button
                              type="button"
                              onClick={() => handleUnassignBureau(bm.position_key)}
                              className="text-[11px] text-rose-700 hover:underline font-semibold"
                            >
                              Vacate Position
                            </button>
                          ) : (
                            <div />
                          )}

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingKey(null)}
                              className="px-3 py-1 text-xs font-medium text-slate-500 hover:bg-slate-200 rounded-lg"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={!selectedUserId}
                              onClick={() => handleAssignBureau(bm.position_key)}
                              className="px-3 py-1 text-xs font-semibold bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 disabled:opacity-50"
                            >
                              Confirm
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 mt-3">
                        <div className="w-9 h-9 rounded-full border border-slate-200 overflow-hidden bg-slate-100 shrink-0">
                          <img src={bm.avatar} alt={bm.member_name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-900 truncate">
                              {isVacant ? 'Unassigned' : bm.member_name}
                            </span>
                            <span
                              className={`text-[9px] font-semibold px-1.5 py-0.2 rounded-md ${
                                isVacant
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              }`}
                            >
                              {isVacant ? 'Vacant' : 'Assigned'}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono truncate">{bm.email}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Executive Mandate</span>
                    <span className="text-emerald-700 font-medium">Operational Cockpit Enabled</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* =====================================================================
            TAB 2: REGISTERED USERS & SYSTEM ROLE MANAGEMENT
        ===================================================================== */}
        {activeTab === 'users' && (
          <div className="flex flex-col gap-4">
            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search registered members by name, student matricule, study field, or skills..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-emerald-600 shadow-xs"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>

            {/* Members Cards List */}
            <div className="flex flex-col gap-3">
              {filteredMembers.map((member) => {
                const currentRole = member.roles?.[0]?.key || 'member';

                return (
                  <div
                    key={member.id}
                    className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-slate-300 transition-colors"
                  >
                    {/* User Info */}
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full border border-slate-200 overflow-hidden bg-slate-100 shrink-0">
                        <img
                          src={getSafeAvatar(member.avatar_path)}
                          alt={member.full_name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-slate-900">{member.full_name}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-medium uppercase tracking-wider ${
                              currentRole === 'admin'
                                ? 'bg-rose-50 text-rose-800 border border-rose-200'
                                : currentRole === 'bureau'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-blue-50 text-blue-800 border border-blue-200'
                            }`}
                          >
                            {currentRole}
                          </span>
                          {member.membership?.membership_status === 'pending' && !isSuperAdminEmail(member.email) ? (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                              Pending Approval
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                              Active
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 flex-wrap">
                          <span className="font-mono bg-slate-100 px-1 py-0.2 rounded text-[11px]">
                            {member.student_id || 'ID Pending'}
                          </span>
                          <span>•</span>
                          <span className="font-medium text-slate-700">{member.study_field || 'Computer Science'}</span>
                        </div>

                        {/* Skills Chips */}
                        {member.skills && member.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {member.skills.map((sk) => (
                              <span
                                key={sk}
                                className="px-1.5 py-0.2 bg-slate-50 text-slate-700 text-[10px] rounded-md border border-slate-200 font-medium"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Role Change Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                      {member.membership?.membership_status === 'pending' && !isSuperAdminEmail(member.email) && (
                        <button
                          onClick={() => handleApproveMember(member.id, member.full_name)}
                          className="px-3 py-1 text-xs rounded-lg font-semibold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                      )}

                      <span className="text-[11px] font-medium text-slate-400 mr-1 hidden sm:inline">Role:</span>

                      <button
                        onClick={() => handleChangeUserRole(member.id, 'member', member.full_name)}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                          currentRole === 'member'
                            ? 'bg-blue-700 text-white shadow-xs font-semibold'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        Member
                      </button>

                      <button
                        onClick={() => handleChangeUserRole(member.id, 'bureau', member.full_name)}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                          currentRole === 'bureau'
                            ? 'bg-emerald-700 text-white shadow-xs font-semibold'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        Bureau
                      </button>

                      {isAdminAccess && (
                        <button
                          onClick={() => handleChangeUserRole(member.id, 'admin', member.full_name)}
                          className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                            currentRole === 'admin'
                              ? 'bg-rose-700 text-white shadow-xs font-semibold'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          Admin
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredMembers.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-400 bg-white rounded-xl border border-dashed border-slate-200">
                  No members found matching &quot;{searchQuery}&quot;.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Modal: Add Assistant Bureau Role */}
        <Modal
          isOpen={showAddAssistantModal}
          onClose={() => setShowAddAssistantModal(false)}
          maxWidth="md"
          icon={<Plus className="w-4 h-4" />}
          title="Add Bureau Assistant Role"
          subtitle="Assistants inherit the exact same cockpit & permissions as their lead officer"
          footer={
            <>
              <button
                type="button"
                onClick={() => setShowAddAssistantModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="add-assistant-role-form"
                disabled={isCreatingAssistant || !assistantDisplayName.trim()}
                className="px-4 py-2 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold disabled:opacity-50"
              >
                {isCreatingAssistant ? 'Creating...' : 'Create Assistant Role'}
              </button>
            </>
          }
        >
          <form id="add-assistant-role-form" onSubmit={handleCreateAssistantRole} className="flex flex-col gap-3.5">
            <div>
              <label className="text-xs font-semibold text-slate-700">Parent Bureau Role *</label>
              <select
                value={assistantParentKey}
                onChange={(e) => {
                  const key = e.target.value;
                  setAssistantParentKey(key);
                  const found = baseBureauRoles.find((b) => b.position_key === key);
                  if (found) {
                    setAssistantDisplayName(`Assistant ${found.position_name}`);
                  }
                }}
                className="w-full mt-1.5 px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0b6b4d]"
              >
                {baseBureauRoles.map((b) => (
                  <option key={b.position_key} value={b.position_key}>
                    {b.position_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Assistant Role Title *</label>
              <input
                type="text"
                required
                value={assistantDisplayName}
                onChange={(e) => setAssistantDisplayName(e.target.value)}
                placeholder="e.g. Assistant Treasurer"
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Assign Member Now (Optional)</label>
              <select
                value={assistantMemberId}
                onChange={(e) => setAssistantMemberId(e.target.value)}
                className="w-full mt-1.5 px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0b6b4d]"
              >
                <option value="">-- Leave vacant for now --</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name} ({m.student_id || 'ID Pending'})
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-[11px] text-emerald-900 leading-relaxed">
              This assistant will automatically receive the <strong>Bureau</strong> system role and the exact same cockpit tools and permissions as the selected lead officer.
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
