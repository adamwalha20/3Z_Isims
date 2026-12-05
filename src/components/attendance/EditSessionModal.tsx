'use client';

import React, { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import { PhysicalSession } from '@/types/database.types';
import { Pencil, CheckCircle2 } from 'lucide-react';

interface EditSessionModalProps {
  session: PhysicalSession | null;
  onClose: () => void;
  onUpdated?: (updated: PhysicalSession) => void;
}

export default function EditSessionModal({ session, onClose, onUpdated }: EditSessionModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sessionType, setSessionType] = useState('workshop');
  const [date, setDate] = useState('');
  const [startsAtTime, setStartsAtTime] = useState('14:00');
  const [location, setLocation] = useState('');
  const [xpOnTime, setXpOnTime] = useState(15);
  const [xpLate, setXpLate] = useState(10);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!session) return;
    setTitle(session.title || '');
    setDescription(session.description || '');
    setSessionType(session.session_type || 'workshop');
    setDate(session.date || '');
    if (session.starts_at) {
      const d = new Date(session.starts_at);
      if (!Number.isNaN(d.getTime())) {
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        setStartsAtTime(`${hh}:${mm}`);
      }
    }
    setLocation(session.location || '');
    setXpOnTime(session.xp_on_time ?? 15);
    setXpLate(session.xp_late ?? 10);
    setError('');
  }, [session]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setError('');

    if (!title.trim() || !date || !startsAtTime || !location.trim()) {
      setError('Title, date, start time, and location are required.');
      return;
    }

    setIsSaving(true);
    try {
      const startsAtIso = new Date(`${date}T${startsAtTime}:00`).toISOString();
      const res = await fetch('/api/attendance/sessions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: session.id,
          title: title.trim(),
          description: description.trim() || null,
          session_type: sessionType,
          date,
          starts_at: startsAtIso,
          location: location.trim(),
          xp_on_time: Number(xpOnTime),
          xp_late: Number(xpLate),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.session) {
        onUpdated?.({ ...session, ...data.session });
        onClose();
      } else {
        setError(data.error || 'Failed to update session.');
      }
    } catch (err: any) {
      setError(err?.message || 'Network error.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(session)}
      onClose={onClose}
      maxWidth="lg"
      icon={<Pencil className="w-4 h-4" />}
      title="Edit Draft Session"
      subtitle="Update details before publishing live"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="edit-session-modal-form"
            disabled={isSaving}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white flex items-center gap-1.5 disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </>
      }
    >
      <form id="edit-session-modal-form" onSubmit={handleSave} className="flex flex-col gap-3.5">
        {error && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-slate-700">Session Title *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full mt-1 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d]"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full mt-1 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-700">Type</label>
            <select
              value={sessionType}
              onChange={(e) => setSessionType(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white"
            >
              <option value="workshop">Workshop</option>
              <option value="training">Training</option>
              <option value="meeting">Meeting</option>
              <option value="general_assembly">General Assembly</option>
              <option value="event">Club Event</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Date *</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Start Time *</label>
            <input
              type="time"
              required
              value={startsAtTime}
              onChange={(e) => setStartsAtTime(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-1">
            <label className="text-xs font-semibold text-slate-700">Location *</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 text-xs rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">On-Time XP</label>
            <input
              type="number"
              min={0}
              max={100}
              value={xpOnTime}
              onChange={(e) => setXpOnTime(Number(e.target.value))}
              className="w-full mt-1 px-3 py-2.5 text-xs rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Late XP</label>
            <input
              type="number"
              min={0}
              max={100}
              value={xpLate}
              onChange={(e) => setXpLate(Number(e.target.value))}
              className="w-full mt-1 px-3 py-2.5 text-xs rounded-xl border border-slate-200"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
