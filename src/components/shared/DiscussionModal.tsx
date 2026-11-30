'use client';

import React, { useState, useEffect, useRef } from 'react';
import Modal from '@/components/ui/Modal';
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/supabase/client';
import { getSafeAvatar } from '@/lib/constants/avatars';
import { MessageSquare, Send, Trash2, Loader2 } from 'lucide-react';

export interface EntityComment {
  id: string;
  entity_type: 'task' | 'project';
  entity_id: string;
  author_id?: string | null;
  author_name: string;
  author_role?: string | null;
  author_avatar?: string | null;
  body: string;
  created_at: string;
}

interface DiscussionModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: 'task' | 'project';
  entityId: string;
  entityTitle: string;
}

export default function DiscussionModal({
  isOpen,
  onClose,
  entityType,
  entityId,
  entityTitle,
}: DiscussionModalProps) {
  const { user, activeRole, userBureauPositions } = useAuth();
  const [comments, setComments] = useState<EntityComment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen || !entityId) return;

    let cancelled = false;
    const supabase = createClient();
    if (!supabase) return;

    const loadComments = async () => {
      setIsLoading(true);
      try {
        const { data } = await supabase
          .from('entity_comments')
          .select('*')
          .eq('entity_type', entityType)
          .eq('entity_id', entityId)
          .order('created_at', { ascending: true });

        if (!cancelled && data) {
          setComments(data as EntityComment[]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadComments();

    const channel = supabase
      .channel(`comments-${entityType}-${entityId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'entity_comments',
          filter: `entity_id=eq.${entityId}`,
        },
        () => {
          loadComments();
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [isOpen, entityType, entityId]);

  useEffect(() => {
    if (comments.length > 0) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [comments.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !user) return;

    setIsSending(true);
    try {
      const supabase = createClient();
      if (!supabase) return;
      const roleLabel =
        userBureauPositions && userBureauPositions.length > 0
          ? userBureauPositions[0].replace(/_/g, ' ')
          : activeRole;

      const { data, error } = await supabase
        .from('entity_comments')
        .insert({
          entity_type: entityType,
          entity_id: entityId,
          author_id: user.id,
          author_name: user.full_name || 'Member',
          author_role: roleLabel,
          author_avatar: user.avatar_path || null,
          body: trimmed,
        })
        .select('*')
        .single();

      if (!error && data) {
        setComments((prev) => (prev.some((c) => c.id === data.id) ? prev : [...prev, data as EntityComment]));
        setDraft('');
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.from('entity_comments').delete().eq('id', commentId);
    if (!error) {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="lg"
      icon={<MessageSquare className="w-4 h-4" />}
      title={entityTitle || 'Discussion'}
      subtitle={`${entityType === 'task' ? 'Task' : 'Project'} discussion · ${comments.length} ${
        comments.length === 1 ? 'message' : 'messages'
      }`}
      footer={
        <form onSubmit={handleSend} className="w-full flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write an update, question, or link..."
            className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
          />
          <button
            type="submit"
            disabled={isSending || !draft.trim()}
            className="px-4 py-2.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50 shrink-0"
          >
            {isSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      }
    >
      <div className="flex flex-col gap-3 min-h-[220px]">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-10 text-slate-400 text-xs gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#0b6b4d]" />
            <span>Loading discussion...</span>
          </div>
        ) : comments.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-10 text-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-700">No comments yet</p>
            <p className="text-[11px] text-slate-400 max-w-xs">
              Start the conversation here so deliverables, links, and decisions stay linked to this {entityType}.
            </p>
          </div>
        ) : (
          comments.map((c) => {
            const isOwn = c.author_id === user?.id;
            return (
              <div
                key={c.id}
                className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                  isOwn
                    ? 'bg-emerald-50/50 border-emerald-200/70'
                    : 'bg-[#f7f8f6] border-slate-200/70'
                }`}
              >
                <img
                  src={getSafeAvatar(c.author_avatar)}
                  alt={c.author_name}
                  className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0 mt-0.5"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                      <span className="text-xs font-bold text-slate-900 truncate">{c.author_name}</span>
                      {c.author_role && (
                        <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-white border border-slate-200 text-slate-500 capitalize">
                          {c.author_role}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] text-slate-400">
                        {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {isOwn && (
                        <button
                          type="button"
                          onClick={() => handleDelete(c.id)}
                          title="Delete comment"
                          className="text-slate-400 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 mt-1 whitespace-pre-wrap break-words leading-relaxed">
                    {c.body}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>
    </Modal>
  );
}
