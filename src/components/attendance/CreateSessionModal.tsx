'use client';

import React, { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import { useAuth } from '@/lib/auth-context';
import { Calendar, Eye, CheckCircle2, FileEdit } from 'lucide-react';

interface CreateSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (session: any) => void;
}

export default function CreateSessionModal({ isOpen, onClose, onCreated }: CreateSessionModalProps) {
  const { departments } = useAuth();
  const [title, setTitle] = useState('');
  const [sessionType, setSessionType] = useState('workshop');
  const [date, setDate] = useState('');
  const [startsAtTime, setStartsAtTime] = useState('14:00');
  const [location, setLocation] = useState('Amphi A, ISIMS Sfax');
  const [visibility, setVisibility] = useState<'club' | 'bureau' | 'department'>('club');
  const [departmentId, setDepartmentId] = useState('');
  const [lateThreshold, setLateThreshold] = useState(10);
  const [xpOnTime, setXpOnTime] = useState(15);
  const [xpLate, setXpLate] = useState(10);
  const [requiresCheckout, setRequiresCheckout] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDate((prev) => prev || new Date().toISOString().split('T')[0]);
  }, []);

  const submitSession = async (publicationStatus: 'draft' | 'published') => {
    setError('');
    if (!title.trim() || !date || !startsAtTime || !location.trim()) {
      setError('Please fill in the session title, date, start time, and campus location.');
      return;
    }

    setIsSubmitting(true);
    try {
      const startsAtIso = new Date(`${date}T${startsAtTime}:00`).toISOString();
      const res = await fetch('/api/attendance/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          session_type: sessionType,
          date,
          starts_at: startsAtIso,
          location: location.trim(),
          visibility,
          department_id: visibility === 'department' ? departmentId || null : null,
          late_threshold_minutes: Number(lateThreshold),
          xp_on_time: Number(xpOnTime),
          xp_late: Number(xpLate),
          requires_checkout: requiresCheckout,
          publication_status: publicationStatus,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.session) {
        onCreated?.(data.session);
        setTitle('');
        onClose();
      } else {
        setError(data?.error || 'Could not create session.');
      }
    } catch (err: any) {
      setError(err?.message || 'Network error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      icon={<Calendar className="w-4 h-4" />}
      title="New Physical Session"
      subtitle="Automatically placed on the Club Calendar as a Draft until you confirm & publish"
      footer={
        <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => submitSession('draft')}
              className="px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 font-semibold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <FileEdit className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Saving...' : 'Save as Draft'}</span>
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => submitSession('published')}
              className="px-4 py-2 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Publishing...' : 'Confirm & Publish'}</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Section 1: Core Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700">Session Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. IoT Solar Monitoring Workshop"
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Session Type</label>
            <select
              value={sessionType}
              onChange={(e) => setSessionType(e.target.value)}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-600"
            >
              <option value="workshop">Workshop</option>
              <option value="training">Training Session</option>
              <option value="conference">Conference</option>
              <option value="event">Club Event</option>
              <option value="general_meeting">General Assembly</option>
              <option value="bureau_meeting">Bureau Meeting</option>
              <option value="department_meeting">Department Meeting</option>
              <option value="project_meeting">Project Sprint</option>
              <option value="other">Other Physical Session</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Campus Location *</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Amphi A, ISIMS Sfax"
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
          </div>
        </div>

        {/* Section 2: Schedule & Attendance */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-700">Date *</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full mt-1.5 px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Start Time (Tunis) *</label>
            <input
              type="time"
              required
              value={startsAtTime}
              onChange={(e) => setStartsAtTime(e.target.value)}
              className="w-full mt-1.5 px-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Late After (Mins)</label>
            <input
              type="number"
              min={0}
              value={lateThreshold}
              onChange={(e) => setLateThreshold(Number(e.target.value))}
              className="w-full mt-1.5 px-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
          </div>
        </div>

        {/* Section 3: Target Audience (Who sees it once confirmed) */}
        <div className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/80 flex flex-col gap-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Eye className="w-3.5 h-3.5 text-[#0b6b4d]" />
            <span>Target Audience on Calendar (after confirmation)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { id: 'club', title: 'All Club Members', desc: 'Visible to every approved member' },
              { id: 'bureau', title: 'Bureau & Admin', desc: 'Restricted to executive officers' },
              { id: 'department', title: 'Specific Department', desc: 'Members of chosen unit + Bureau' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setVisibility(opt.id as any)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  visibility === opt.id
                    ? 'bg-emerald-50 border-[#0b6b4d] ring-1 ring-[#0b6b4d]/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">{opt.title}</div>
                <div className="text-[10.5px] text-slate-500 mt-0.5">{opt.desc}</div>
              </button>
            ))}
          </div>

          {visibility === 'department' && departments.length > 0 && (
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
            >
              <option value="">Choose target department...</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* XP & Checkout */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="text-xs font-semibold text-slate-700">On-Time XP</label>
            <input
              type="number"
              min={0}
              value={xpOnTime}
              onChange={(e) => setXpOnTime(Number(e.target.value))}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Late XP</label>
            <input
              type="number"
              min={0}
              value={xpLate}
              onChange={(e) => setXpLate(Number(e.target.value))}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
          </div>
          <label className="col-span-2 sm:col-span-1 flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-[11px] font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={requiresCheckout}
              onChange={(e) => setRequiresCheckout(e.target.checked)}
              className="rounded text-[#0b6b4d]"
            />
            <span>Checkout bonus (+5 XP)</span>
          </label>
        </div>
      </div>
    </Modal>
  );
}
