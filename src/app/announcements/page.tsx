'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import {
  Megaphone,
  Pin,
  Clock,
  Plus,
  Send,
} from 'lucide-react';
import Modal from '@/components/ui/Modal';

export default function AnnouncementsPage() {
  const { user, activeRole, announcements, addAnnouncement } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [audience, setAudience] = useState<'club' | 'department'>('club');

  const canPublish = activeRole === 'bureau' || activeRole === 'admin' || activeRole === 'lead';

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    addAnnouncement({
      title: title.trim(),
      body: body.trim(),
      author_id: user?.id || 'usr-yassine-001',
      audience_type: audience,
      status: 'published',
      is_pinned: isPinned,
      published_at: new Date().toISOString(),
    });

    setTitle('');
    setBody('');
    setIsPinned(false);
    setShowCreateModal(false);
  };

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 flex flex-col gap-4 sm:gap-5 max-w-4xl mx-auto w-full stagger-children">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-0.5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-800 flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-bold text-lg sm:text-xl text-slate-900 tracking-[-0.02em]">
                Announcements
              </h1>
              <p className="text-xs text-slate-500">Club updates, meeting calls, and chapter notices</p>
            </div>
          </div>

          {canPublish && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b6b4d] text-white font-semibold text-xs shadow-2xs hover:bg-[#08543c] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Post announcement</span>
            </button>
          )}
        </div>

        {/* Announcements Feed */}
        <div className="flex flex-col gap-3 stagger-children">
          {announcements.length === 0 ? (
            <div className="surface-card p-10 text-center text-xs text-slate-400">
              No announcements posted yet.
            </div>
          ) : (
            announcements.map((ann) => (
              <article
                key={ann.id}
                className={`surface-interactive p-4 sm:p-5 flex flex-col gap-3 relative overflow-hidden ${
                  ann.is_pinned ? 'border-emerald-300/70 bg-gradient-to-b from-emerald-50/25 to-white' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    {ann.is_pinned && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200/70 text-[10.5px] font-semibold">
                        <Pin className="w-3 h-3 text-amber-600" />
                        Pinned
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10.5px] font-medium">
                      {ann.audience_type === 'club' ? 'All members' : 'Department'}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 tabular-nums inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(ann.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <div>
                  <h2 className="font-bold text-base text-slate-900 leading-snug tracking-[-0.01em]">
                    {ann.title}
                  </h2>
                  <p className="text-xs sm:text-[13.5px] text-slate-600 leading-relaxed mt-1.5 whitespace-pre-line">
                    {ann.body}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 rounded-full bg-[#0b6b4d] text-white font-semibold text-[10px] flex items-center justify-center shrink-0">
                      {ann.author?.full_name ? ann.author.full_name.slice(0, 2).toUpperCase() : '3Z'}
                    </div>
                    <span className="font-medium text-slate-800 truncate">
                      {ann.author?.full_name || '3ZERO Bureau'}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">ISIMS Sfax</span>
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {/* Post Announcement Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        maxWidth="lg"
        icon={<Megaphone className="w-4 h-4" />}
        title="Post Club Announcement"
        subtitle="Broadcast an update to members in-app and via email"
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
              form="post-announcement-form"
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0b6b4d] text-white hover:bg-[#08543c] flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Publish notice</span>
            </button>
          </>
        }
      >
        <form id="post-announcement-form" onSubmit={handlePublish} className="flex flex-col gap-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700">Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Friday General Assembly in Amphi B"
              className="w-full mt-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Message *</label>
            <textarea
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share the details, schedule, or next steps for members..."
              className="w-full mt-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 items-center">
            <div>
              <label className="text-xs font-semibold text-slate-700">Audience</label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as any)}
                className="w-full mt-1 text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0b6b4d]"
              >
                <option value="club">All club members</option>
                <option value="department">Department only</option>
              </select>
            </div>

            <div className="sm:mt-5 p-2.5 rounded-xl bg-[#f7f8f6] border border-slate-200/80">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 select-none">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="rounded text-[#0b6b4d] w-4 h-4 accent-[#0b6b4d]"
                />
                <span>Pin notice to top of feed</span>
              </label>
            </div>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
