'use client';

import React from 'react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import {
  ShieldCheck,
  UserCheck,
  History,
  Lock,
  ChevronRight,
  FileSpreadsheet,
  Activity,
  QrCode,
  Undo2,
} from 'lucide-react';
import { isSuperAdminEmail } from '@/lib/constants/auth';

export default function AdminGovernancePage() {
  const { user, auditLogs, members, bureauMembers, activeRole, isAdmin } = useAuth();

  const isAuthorized = activeRole === 'admin' && (isAdmin || isSuperAdminEmail(user?.email));

  const pendingMembers = members.filter(
    (m) => m.membership?.membership_status === 'pending' && !isSuperAdminEmail(m.email)
  );

  const handleExportAuditLedger = () => {
    if (!auditLogs || auditLogs.length === 0) {
      alert('No audit logs available to export.');
      return;
    }
    const headers = ['ID', 'Timestamp', 'Actor', 'Action', 'Entity Type', 'Entity ID', 'Metadata'];
    const rows = auditLogs.map((log) => [
      log.id,
      log.created_at,
      log.actor?.full_name || 'System',
      log.action,
      log.entity_type,
      log.entity_id || '',
      JSON.stringify(log.metadata || log.details || {}).replace(/"/g, '""'),
    ]);
    const csvContent = [headers.map((h) => `"${h}"`).join(','), ...rows.map((r) => r.map((f) => `"${f}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `3ZERO_ISIMS_Audit_Log_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isAuthorized) {
    return (
      <AppShell>
        <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Administrator access required</h2>
          <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
            This console is reserved for the club administrator.
          </p>
          <div className="mt-1 text-[11px] font-mono text-slate-400">
            Signed in as: {user?.email || 'Guest'}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 flex flex-col gap-4 sm:gap-5 max-w-4xl mx-auto w-full stagger-children">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-0.5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-bold text-lg sm:text-xl text-slate-900 tracking-[-0.02em]">
                Admin & Governance
              </h1>
              <p className="text-xs text-slate-500">Manage roles, member approvals, attendance, and activity history</p>
            </div>
          </div>
          <button
            onClick={handleExportAuditLedger}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors shadow-2xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#0b6b4d]" />
            <span>Export CSV log</span>
          </button>
        </div>

        {/* Admin Modules Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Link
            href="/admin/roles"
            className="surface-interactive p-4 flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/70 text-indigo-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-sm text-slate-900 group-hover:text-[#0b6b4d] transition-colors truncate">
                  Bureau Mandates
                </h2>
                <p className="text-xs text-slate-500 truncate">{bureauMembers.length || 12} executive positions</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 shrink-0 transition-colors" />
          </Link>

          <Link
            href="/admin/members"
            className="surface-interactive p-4 flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[#0b6b4d] flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-sm text-slate-900 group-hover:text-[#0b6b4d] transition-colors truncate">
                  Member Approvals
                </h2>
                <p className="text-xs text-slate-500 truncate">
                  {pendingMembers.length > 0 ? `${pendingMembers.length} pending review` : 'All applications reviewed'}
                </p>
              </div>
            </div>
            {pendingMembers.length > 0 ? (
              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10.5px] font-bold tabular-nums shrink-0">
                {pendingMembers.length}
              </span>
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 shrink-0 transition-colors" />
            )}
          </Link>

          <Link
            href="/admin/attendance"
            className="surface-interactive p-4 flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200/70 text-teal-800 flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-sm text-slate-900 group-hover:text-[#0b6b4d] transition-colors truncate">
                  Bureau Attendance
                </h2>
                <p className="text-xs text-slate-500 truncate">Role check-ins & rates</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 shrink-0 transition-colors" />
          </Link>

          <Link
            href="/admin/audit-logs"
            className="surface-interactive p-4 flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                <Undo2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-sm text-slate-900 group-hover:text-[#0b6b4d] transition-colors truncate">
                  Audit Logs & Undo
                </h2>
                <p className="text-xs text-slate-500 truncate">History & 1-click rollback</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 shrink-0 transition-colors" />
          </Link>

          <Link
            href="/admin/health"
            className="surface-interactive p-4 flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[#0b6b4d] flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-sm text-slate-900 group-hover:text-[#0b6b4d] transition-colors truncate">
                  System Health
                </h2>
                <p className="text-xs text-slate-500 truncate">Database, storage & email status</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 shrink-0 transition-colors" />
          </Link>

          <Link
            href="/admin/recycle-bin"
            className="surface-interactive p-4 flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200/70 text-rose-700 flex items-center justify-center shrink-0">
                <History className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-sm text-slate-900 group-hover:text-[#0b6b4d] transition-colors truncate">
                  Recycle Bin
                </h2>
                <p className="text-xs text-slate-500 truncate">Restore archived records</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 shrink-0 transition-colors" />
          </Link>
        </div>

        {/* Recent Activity Feed */}
        <section className="surface-card p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#0b6b4d]" />
              <h2 className="font-bold text-sm text-slate-900">Recent Activity</h2>
            </div>
            <Link href="/admin/audit-logs" className="text-xs font-semibold text-[#0b6b4d] hover:underline">
              Full log →
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            {auditLogs.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">No recent actions logged.</div>
            ) : (
              auditLogs.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-mono text-[10px] font-semibold shrink-0">
                      {log.action}
                    </span>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="font-semibold text-slate-900 truncate">
                        {log.actor?.full_name || 'System'} · {log.entity_type}
                      </span>
                      {log.metadata && (
                        <span className="text-[11px] text-slate-500 font-mono truncate">
                          {JSON.stringify(log.metadata)}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="text-[11px] tabular-nums text-slate-400 shrink-0">
                    {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
