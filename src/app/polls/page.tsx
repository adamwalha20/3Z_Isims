'use client';

import React, { useState, useEffect, useMemo } from 'react';
import AppShell from '@/components/layout/AppShell';
import Modal from '@/components/ui/Modal';
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/supabase/client';
import {
  Vote,
  Plus,
  CheckCircle2,
  Lock,
  Unlock,
  Trash2,
  Users,
  Shield,
  Clock,
  EyeOff,
  X,
} from 'lucide-react';

interface PollOption {
  id: string;
  poll_id: string;
  label: string;
  position: number;
}

interface PollVote {
  id: string;
  poll_id: string;
  option_id: string;
  user_id: string;
  voter_name?: string | null;
  created_at: string;
}

interface PollRecord {
  id: string;
  title: string;
  description?: string | null;
  poll_type: 'club_poll' | 'bureau_vote';
  is_anonymous: boolean;
  allow_multiple: boolean;
  quorum_required: number;
  status: 'open' | 'closed';
  closes_at?: string | null;
  created_by?: string | null;
  created_by_name: string;
  created_at: string;
  options: PollOption[];
  votes: PollVote[];
}

export default function PollsPage() {
  const { user, activeRole } = useAuth();
  const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin';

  const [polls, setPolls] = useState<PollRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterTab, setFilterTab] = useState<'all' | 'club_poll' | 'bureau_vote' | 'closed'>('all');
  const [votingPollId, setVotingPollId] = useState<string | null>(null);

  // Create Poll Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pollType, setPollType] = useState<'club_poll' | 'bureau_vote'>('club_poll');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [allowMultiple, setAllowMultiple] = useState(false);
  const [quorumRequired, setQuorumRequired] = useState(0);
  const [closesAt, setClosesAt] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [isCreating, setIsCreating] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchPolls = async () => {
    setIsLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) return;
      const [{ data: pollsData }, { data: optionsData }, { data: votesData }] = await Promise.all([
        supabase.from('polls').select('*').order('created_at', { ascending: false }),
        supabase.from('poll_options').select('*').order('position', { ascending: true }),
        supabase.from('poll_votes').select('*'),
      ]);

      if (pollsData) {
        const mapped: PollRecord[] = pollsData.map((p: any) => ({
          ...p,
          options: (optionsData || []).filter((o: any) => o.poll_id === p.id),
          votes: (votesData || []).filter((v: any) => v.poll_id === p.id),
        }));
        setPolls(mapped);
      }
    } catch (e) {
      console.error('Failed to load polls', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  const filteredPolls = useMemo(() => {
    return polls.filter((p) => {
      if (filterTab === 'closed') return p.status === 'closed';
      if (filterTab === 'club_poll') return p.poll_type === 'club_poll' && p.status === 'open';
      if (filterTab === 'bureau_vote') return p.poll_type === 'bureau_vote' && p.status === 'open';
      return true;
    });
  }, [polls, filterTab]);

  const handleCastVote = async (poll: PollRecord, optionId: string) => {
    if (!user?.id) return;
    if (poll.status !== 'open') return;
    if (poll.poll_type === 'bureau_vote' && !isBureauOrAdmin) return;
    if (poll.closes_at && new Date(poll.closes_at).getTime() < Date.now()) return;

    setVotingPollId(poll.id);
    try {
      const supabase = createClient();
      if (!supabase) return;
      const existingUserVotes = poll.votes.filter((v) => v.user_id === user.id);
      const alreadyVotedThisOption = existingUserVotes.some((v) => v.option_id === optionId);

      if (alreadyVotedThisOption) {
        // Toggle off vote
        await supabase
          .from('poll_votes')
          .delete()
          .eq('poll_id', poll.id)
          .eq('user_id', user.id)
          .eq('option_id', optionId);
      } else {
        if (!poll.allow_multiple && existingUserVotes.length > 0) {
          // Replace previous single-choice vote
          await supabase.from('poll_votes').delete().eq('poll_id', poll.id).eq('user_id', user.id);
        }
        await supabase.from('poll_votes').insert({
          poll_id: poll.id,
          option_id: optionId,
          user_id: user.id,
          voter_name: poll.is_anonymous ? null : user.full_name || 'Member',
        });
      }

      await fetchPolls();
    } catch (e) {
      console.error('Vote failed', e);
    } finally {
      setVotingPollId(null);
    }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const cleanOptions = options.map((o) => o.trim()).filter(Boolean);
    if (!title.trim()) {
      setFormError('Please enter a poll question.');
      return;
    }
    if (cleanOptions.length < 2) {
      setFormError('Please provide at least 2 voting options.');
      return;
    }

    setIsCreating(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        setFormError('Database connection unavailable.');
        return;
      }
      const { data: createdPoll, error } = await supabase
        .from('polls')
        .insert({
          title: title.trim(),
          description: description.trim() || null,
          poll_type: pollType,
          is_anonymous: isAnonymous,
          allow_multiple: allowMultiple,
          quorum_required: pollType === 'bureau_vote' ? Math.max(0, Number(quorumRequired) || 0) : 0,
          status: 'open',
          closes_at: closesAt ? new Date(closesAt).toISOString() : null,
          created_by: user?.id || null,
          created_by_name: user?.full_name || 'Bureau Officer',
        })
        .select('*')
        .single();

      if (error || !createdPoll) {
        setFormError(error?.message || 'Failed to create poll.');
        return;
      }

      const optionRows = cleanOptions.map((label, idx) => ({
        poll_id: createdPoll.id,
        label,
        position: idx,
      }));

      const { error: optError } = await supabase.from('poll_options').insert(optionRows);
      if (optError) {
        setFormError(optError.message);
        return;
      }

      setShowCreateModal(false);
      setTitle('');
      setDescription('');
      setOptions(['', '']);
      setClosesAt('');
      setQuorumRequired(0);
      setIsAnonymous(false);
      setAllowMultiple(false);
      await fetchPolls();
    } catch (err: any) {
      setFormError(err?.message || 'Unexpected error.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleTogglePollStatus = async (poll: PollRecord) => {
    const nextStatus = poll.status === 'open' ? 'closed' : 'open';
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from('polls').update({ status: nextStatus }).eq('id', poll.id);
    setPolls((prev) => prev.map((p) => (p.id === poll.id ? { ...p, status: nextStatus } : p)));
  };

  const handleDeletePoll = async (pollId: string) => {
    if (!confirm('Delete this poll and all its votes?')) return;
    const supabase = createClient();
    if (!supabase) return;
    await supabase.from('polls').delete().eq('id', pollId);
    setPolls((prev) => prev.filter((p) => p.id !== pollId));
  };

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 flex flex-col gap-5">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-[-0.02em] flex items-center gap-2">
              <Vote className="w-6 h-6 text-[#0b6b4d]" />
              <span>Polls & Bureau Voting</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Community workshop polls and official bureau resolutions with quorum tracking
            </p>
          </div>

          {isBureauOrAdmin && (
            <button
              type="button"
              onClick={() => {
                setFormError('');
                setShowCreateModal(true);
              }}
              className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>New Poll / Vote</span>
            </button>
          )}
        </header>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {[
            { id: 'all', label: `All (${polls.length})` },
            { id: 'club_poll', label: 'Club Polls' },
            { id: 'bureau_vote', label: 'Official Bureau Votes' },
            { id: 'closed', label: 'Archived / Closed' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterTab(t.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                filterTab === t.id
                  ? 'bg-[#0b6b4d] text-white shadow-2xs'
                  : 'bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Polls List */}
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="surface-card p-6 h-60 animate-pulse bg-slate-100/60" />
            ))}
          </div>
        ) : filteredPolls.length === 0 ? (
          <div className="surface-card p-10 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#0b6b4d] flex items-center justify-center border border-emerald-200/70">
              <Vote className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">No polls in this view</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Create a poll to let students choose workshop dates or run an official bureau vote with quorum tracking.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredPolls.map((poll) => {
              const uniqueVoters = new Set(poll.votes.map((v) => v.user_id)).size;
              const totalVotes = poll.votes.length;
              const userVotedOptionIds = new Set(
                poll.votes.filter((v) => v.user_id === user?.id).map((v) => v.option_id)
              );
              const isExpired = Boolean(poll.closes_at && new Date(poll.closes_at).getTime() < Date.now());
              const isOpen = poll.status === 'open' && !isExpired;
              const canVote = isOpen && (poll.poll_type === 'club_poll' || isBureauOrAdmin);
              const quorumMet = poll.quorum_required > 0 && uniqueVoters >= poll.quorum_required;

              return (
                <div key={poll.id} className="surface-card p-5 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-3">
                    {/* Top badges */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {poll.poll_type === 'bureau_vote' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200/80 text-[10.5px] font-semibold">
                            <Shield className="w-3 h-3" />
                            Bureau Vote
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[10.5px] font-semibold">
                            <Users className="w-3 h-3" />
                            Club Poll
                          </span>
                        )}

                        {poll.is_anonymous && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10.5px] font-medium">
                            <EyeOff className="w-3 h-3" />
                            Anonymous
                          </span>
                        )}

                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            isOpen ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {isOpen ? 'Open' : 'Closed'}
                        </span>
                      </div>

                      {isBureauOrAdmin && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleTogglePollStatus(poll)}
                            title={poll.status === 'open' ? 'Close voting' : 'Reopen voting'}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          >
                            {poll.status === 'open' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePoll(poll.id)}
                            title="Delete poll"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Question */}
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">{poll.title}</h3>
                      {poll.description && (
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{poll.description}</p>
                      )}
                    </div>

                    {/* Quorum Bar for Bureau Votes */}
                    {poll.poll_type === 'bureau_vote' && poll.quorum_required > 0 && (
                      <div className="p-3 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-slate-600">
                            Bureau Quorum: {uniqueVoters} / {poll.quorum_required} officers
                          </span>
                          <span className={quorumMet ? 'text-emerald-700' : 'text-amber-700'}>
                            {quorumMet ? 'Quorum Reached' : 'Pending Quorum'}
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              quorumMet ? 'bg-[#0b6b4d]' : 'bg-amber-500'
                            }`}
                            style={{ width: `${Math.min(100, Math.round((uniqueVoters / poll.quorum_required) * 100))}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Options */}
                    <div className="flex flex-col gap-2">
                      {poll.options.map((opt) => {
                        const optVotes = poll.votes.filter((v) => v.option_id === opt.id);
                        const pct = totalVotes > 0 ? Math.round((optVotes.length / totalVotes) * 100) : 0;
                        const isSelected = userVotedOptionIds.has(opt.id);

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={!canVote || votingPollId === poll.id}
                            onClick={() => handleCastVote(poll, opt.id)}
                            className={`relative w-full text-left p-3 rounded-xl border transition-all overflow-hidden ${
                              isSelected
                                ? 'border-[#0b6b4d] bg-emerald-50/40 ring-1 ring-[#0b6b4d]/20'
                                : canVote
                                  ? 'border-slate-200 hover:border-emerald-400 bg-white'
                                  : 'border-slate-200/70 bg-slate-50/60 cursor-default'
                            }`}
                          >
                            {/* Progress fill */}
                            <div
                              className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                                isSelected ? 'bg-emerald-500/15' : 'bg-slate-200/45'
                              }`}
                              style={{ width: `${pct}%` }}
                            />

                            <div className="relative z-10 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                {isSelected && <CheckCircle2 className="w-4 h-4 text-[#0b6b4d] shrink-0" />}
                                <span className="text-xs font-semibold text-slate-900 truncate">{opt.label}</span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                                <span className="text-[11px] text-slate-500">{optVotes.length}</span>
                                <span className="text-xs font-bold text-slate-900 w-9 text-right">{pct}%</span>
                              </div>
                            </div>

                            {!poll.is_anonymous && optVotes.length > 0 && (
                              <div className="relative z-10 mt-1 text-[10.5px] text-slate-500 truncate">
                                {optVotes
                                  .map((v) => v.voter_name)
                                  .filter(Boolean)
                                  .slice(0, 4)
                                  .join(', ')}
                                {optVotes.length > 4 ? ` +${optVotes.length - 4} more` : ''}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex-wrap">
                    <span>
                      {uniqueVoters} {uniqueVoters === 1 ? 'voter' : 'voters'} · By {poll.created_by_name}
                    </span>
                    {poll.closes_at && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {isExpired ? 'Ended' : 'Closes'} {new Date(poll.closes_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Poll Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        maxWidth="lg"
        icon={<Vote className="w-4 h-4" />}
        title="Create Poll or Bureau Vote"
        subtitle="Gather student feedback or record an official bureau decision"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-poll-form"
              disabled={isCreating}
              className="px-5 py-2 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold shadow-xs disabled:opacity-50"
            >
              {isCreating ? 'Publishing...' : 'Launch Poll'}
            </button>
          </>
        }
      >
        <form id="create-poll-form" onSubmit={handleCreatePoll} className="flex flex-col gap-3.5">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              {formError}
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700">Question / Motion *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Best date for the IoT Solar Workshop?"
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Context / Details (optional)</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add background or voting rules..."
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Poll Scope</label>
              <select
                value={pollType}
                onChange={(e) => {
                  const val = e.target.value as 'club_poll' | 'bureau_vote';
                  setPollType(val);
                  if (val === 'bureau_vote' && quorumRequired === 0) setQuorumRequired(6);
                }}
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-600"
              >
                <option value="club_poll">Club-Wide Poll (All Members)</option>
                <option value="bureau_vote">Official Bureau Vote (Officers Only)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Closing Deadline (optional)</label>
              <input
                type="datetime-local"
                value={closesAt}
                onChange={(e) => setClosesAt(e.target.value)}
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {pollType === 'bureau_vote' && (
            <div>
              <label className="text-xs font-semibold text-slate-700">Minimum Quorum Required (officers)</label>
              <input
                type="number"
                min={0}
                max={30}
                value={quorumRequired}
                onChange={(e) => setQuorumRequired(Number(e.target.value))}
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
              />
            </div>
          )}

          {/* Dynamic Options */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-slate-700">Voting Options *</label>
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={opt}
                  onChange={(e) =>
                    setOptions((prev) => prev.map((item, i) => (i === idx ? e.target.value : item)))
                  }
                  placeholder={`Option ${idx + 1}`}
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
            {options.length < 8 && (
              <button
                type="button"
                onClick={() => setOptions((prev) => [...prev, ''])}
                className="self-start text-xs font-semibold text-[#0b6b4d] hover:underline flex items-center gap-1 mt-0.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add option</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded text-[#0b6b4d]"
              />
              <span className="font-medium">Anonymous ballot</span>
            </label>
            <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allowMultiple}
                onChange={(e) => setAllowMultiple(e.target.checked)}
                className="rounded text-[#0b6b4d]"
              />
              <span className="font-medium">Allow multiple choices</span>
            </label>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
