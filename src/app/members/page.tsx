'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import {
  Users,
  Shield,
  Layers,
  FileText,
  Download,
  ChevronRight,
  LogOut,
  Search,
  Calendar,
  Rocket,
  QrCode,
  X,
} from 'lucide-react';
import { isSuperAdminEmail } from '@/lib/constants/auth';
import { getSafeAvatar } from '@/lib/constants/avatars';

export default function MembersDirectoryPage() {
  const { user, activeRole, members, departments, documents, signOut } = useAuth();
  const [searchMember, setSearchMember] = useState('');

  const activeCount = members.filter((m) => m.membership?.membership_status === 'active').length;
  const pendingCount = members.filter((m) => m.membership?.membership_status === 'pending').length;

  const filteredMembers = members.filter((m) => {
    const q = searchMember.toLowerCase();
    return (
      m.full_name.toLowerCase().includes(q) ||
      (m.student_id && m.student_id.toLowerCase().includes(q)) ||
      (m.study_field && m.study_field.toLowerCase().includes(q))
    );
  });

  const quickModules = [
    {
      title: 'Departments',
      sub: `${departments.length || 5} chapter units`,
      href: '/departments',
      icon: Layers,
      tone: 'bg-emerald-50 text-[#0b6b4d] border-emerald-200/70',
    },
    {
      title: 'Projects',
      sub: 'Student initiatives',
      href: '/projects',
      icon: Rocket,
      tone: 'bg-sky-50 text-sky-800 border-sky-200/70',
    },
    {
      title: 'Events',
      sub: 'Campus calendar',
      href: '/events',
      icon: Calendar,
      tone: 'bg-amber-50 text-amber-800 border-amber-200/70',
    },
    {
      title: 'Document Vault',
      sub: `${documents.length} shared files`,
      href: '/documents',
      icon: FileText,
      tone: 'bg-indigo-50 text-indigo-800 border-indigo-200/70',
    },
    {
      title: 'QR Pass',
      sub: 'Session check-in',
      href: '/attendance',
      icon: QrCode,
      tone: 'bg-teal-50 text-teal-800 border-teal-200/70',
    },
    {
      title: 'My Profile',
      sub: 'Account & alerts',
      href: '/profile',
      icon: Users,
      tone: 'bg-slate-100 text-slate-700 border-slate-200',
    },
  ];

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 flex flex-col gap-5 max-w-4xl mx-auto w-full stagger-children">
        {/* Page Header */}
        <section className="surface-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover border border-slate-200 shrink-0"
              src={getSafeAvatar(user?.avatar_path)}
              alt={user?.full_name || 'Profile'}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-bold text-lg sm:text-xl text-slate-900 tracking-[-0.02em] truncate">
                  Members & Directory
                </h1>
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[11px] font-semibold capitalize">
                  {activeRole}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {activeCount} active members{pendingCount > 0 ? ` · ${pendingCount} pending review` : ''} · ISIMS Sfax
              </p>
            </div>
          </div>

          <Link
            href="/profile"
            className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors shrink-0"
          >
            Edit my profile
          </Link>
        </section>

        {/* Quick Workspace Shortcuts */}
        <section className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="surface-interactive p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 group"
              >
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${mod.tone}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-xs sm:text-sm text-slate-900 block group-hover:text-[#0b6b4d] transition-colors">
                    {mod.title}
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-0.5 truncate">{mod.sub}</span>
                </div>
              </Link>
            );
          })}
        </section>

        {/* Searchable Student Directory */}
        <section id="member-directory" className="surface-card p-4 sm:p-5 flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-base text-slate-900 tracking-tight">Chapter Roster</h2>
              <p className="text-xs text-slate-500">Registered students at ISIMS Sfax</p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 tabular-nums text-xs font-semibold">
              {filteredMembers.length}
            </span>
          </div>

          <div className="flex items-center bg-[#f7f8f6] px-3.5 py-2 rounded-xl border border-slate-200/90 focus-within:bg-white focus-within:border-emerald-600 transition-colors">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchMember}
              onChange={(e) => setSearchMember(e.target.value)}
              placeholder="Search by name, field of study, or student ID..."
              className="w-full bg-transparent border-0 p-0 pl-2.5 focus:outline-none text-xs text-slate-900 placeholder:text-slate-400"
            />
            {searchMember && (
              <button onClick={() => setSearchMember('')} className="text-slate-400 hover:text-slate-600">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2">
            {filteredMembers.map((m) => (
              <div
                key={m.id}
                className="p-3 sm:p-3.5 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between gap-3 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={getSafeAvatar(m.avatar_path)}
                    alt={m.full_name}
                    className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">{m.full_name}</span>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate mt-0.5">
                      <span className="font-mono">{m.student_id}</span>
                      {m.study_field && (
                        <>
                          <span>·</span>
                          <span className="truncate">{m.study_field}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {m.skills?.slice(0, 2).map((s, idx) => (
                    <span
                      key={idx}
                      className="hidden md:inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10.5px] font-medium"
                    >
                      {s}
                    </span>
                  ))}
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10.5px] font-semibold border border-emerald-200/70">
                    Active
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Handover Files */}
        {documents.length > 0 && (
          <section className="surface-card p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-sm text-slate-900">Recent Club Documents</h2>
                <p className="text-xs text-slate-500">Charters, meeting minutes, and handover guides</p>
              </div>
              <Link href="/documents" className="text-xs text-[#0b6b4d] font-semibold hover:underline shrink-0">
                Open vault ({documents.length})
              </Link>
            </div>

            <div className="flex flex-col gap-2">
              {documents.slice(0, 3).map((doc) => (
                <div
                  key={doc.id}
                  className="bg-[#f7f8f6] rounded-xl p-3 flex items-center justify-between gap-3 border border-slate-200/70"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center text-[#0b6b4d] shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-semibold text-slate-900 truncate">{doc.title}</span>
                      <span className="text-[11px] text-slate-500 truncate">{doc.description}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => alert(`Downloading file: ${doc.title}`)}
                    aria-label="Download document"
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200/80 text-slate-600 hover:text-[#0b6b4d] flex items-center justify-center shrink-0 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Administration Shortcuts */}
        {(isSuperAdminEmail(user?.email) || activeRole === 'admin' || activeRole === 'bureau') && (
          <section className="surface-card p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-bold text-sm text-slate-900">Management & Governance</h2>
                <p className="text-xs text-slate-500">Approvals, role assignments, and audit history</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { href: '/admin/members', title: 'Member Approvals', desc: 'Approve, suspend, or review applications' },
                { href: '/admin/audit-logs', title: 'Activity & Audit Logs', desc: 'Review changes & undo actions' },
                { href: '/admin/recycle-bin', title: 'Recycle Bin', desc: 'Restore archived items' },
                { href: '/admin', title: 'Governance Console', desc: 'Bureau mandates & system health' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between p-3 bg-[#f7f8f6] hover:bg-slate-100/80 rounded-xl border border-slate-200/70 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-slate-900 block">{link.title}</span>
                    <span className="text-[11px] text-slate-500 block truncate">{link.desc}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Sign Out */}
        <div className="flex justify-center pt-1 pb-4">
          <button
            onClick={signOut}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 text-xs font-semibold flex items-center justify-center gap-2 border border-slate-200 hover:border-rose-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </AppShell>
  );
}
