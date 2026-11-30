'use client';

import React, { useState } from 'react';
import { Calendar, Video, AlertCircle, CheckCircle2, FileEdit } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { MeetingType, MeetingVisibility, Department } from '@/types/database.types';
import Modal from '@/components/ui/Modal';

interface ScheduleMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  departments?: Department[];
}

export default function ScheduleMeetingModal({
  isOpen,
  onClose,
  departments: propDepartments,
}: ScheduleMeetingModalProps) {
  const { user, activeRole, addMeeting, departments: authDepartments } = useAuth();
  const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin';
  const departments = propDepartments || authDepartments || [];

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [location, setLocation] = useState('Google Meet & Room 104');
  const [meetingUrl, setMeetingUrl] = useState('https://meet.google.com/zec-isims-sync');
  const [meetingType, setMeetingType] = useState<MeetingType>('bureau');
  const [departmentId, setDepartmentId] = useState<string>('');
  const [visibility, setVisibility] = useState<MeetingVisibility>('club');
  const [recordingEnabled, setRecordingEnabled] = useState(true);
  const [consentAcknowledged, setConsentAcknowledged] = useState(true);
  const [agenda, setAgenda] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitMeeting = async (publicationStatus: 'draft' | 'published') => {
    setErrorMsg('');

    if (!isBureauOrAdmin) {
      setErrorMsg('Only bureau officers and administrators can schedule meetings.');
      return;
    }

    if (!title.trim()) {
      setErrorMsg('Please enter a meeting title.');
      return;
    }

    const starts = dateStr ? new Date(dateStr).toISOString() : new Date().toISOString();
    const ends = new Date(new Date(starts).getTime() + durationMinutes * 60000).toISOString();

    setIsSubmitting(true);
    const res = await addMeeting({
      title: title.trim(),
      description: description.trim() || undefined,
      location: location.trim(),
      starts_at: starts,
      ends_at: ends,
      department_id: departmentId || null,
      organizer_id: user?.id || 'usr-admin-001',
      meeting_url: meetingUrl.trim() || null,
      meeting_platform: 'google_meet',
      meeting_type: meetingType,
      recording_enabled: recordingEnabled,
      recording_status: recordingEnabled ? 'requested' : 'none',
      recording_consent_status: consentAcknowledged ? 'obtained' : 'pending',
      visibility,
      status: 'scheduled',
      agenda: agenda.trim() || undefined,
      publication_status: publicationStatus,
    } as any);
    setIsSubmitting(false);

    if (res.success) {
      if (publicationStatus === 'published' && recordingEnabled && meetingUrl.trim() && res.meeting?.id) {
        const startsTime = new Date(starts).getTime();
        if (startsTime - Date.now() <= 5 * 60 * 1000) {
          fetch('/api/meetings/recording/dispatch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              meetingId: res.meeting.id,
              meetingUrl: meetingUrl.trim(),
              action: 'dispatch',
              isAutoDispatch: true,
            }),
          }).catch((err) => console.warn('Pre-meeting auto-dispatch notice:', err));
        }
      }
      setTitle('');
      onClose();
    } else {
      setErrorMsg(res.error || 'Failed to schedule meeting.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitMeeting('draft');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      icon={<Calendar className="w-4 h-4" />}
      title="Schedule Meeting"
      subtitle="Appears on the Calendar as a Draft until you confirm & publish to the chosen audience"
      footer={
        <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => submitMeeting('draft')}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <FileEdit className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Saving...' : 'Save as Draft'}</span>
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => submitMeeting('published')}
              className="px-5 py-2 text-xs font-semibold rounded-xl bg-[#0b6b4d] text-white hover:bg-[#08543c] transition-colors shadow-2xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Publishing...' : 'Confirm & Publish'}</span>
            </button>
          </div>
        </div>
      }
    >
      <form id="schedule-meeting-form" onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Title */}
        <div>
          <label className="text-xs font-semibold text-slate-700">Meeting title *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Weekly Bureau Sync & Event Prep"
            className="w-full mt-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
          />
        </div>

        {/* Row 1: Type, Department */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-700">Type</label>
            <select
              value={meetingType}
              onChange={(e) => setMeetingType(e.target.value as MeetingType)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0b6b4d]"
            >
              <option value="bureau">Bureau Meeting</option>
              <option value="general">General Club Assembly</option>
              <option value="department">Department Sync</option>
              <option value="project">Project Work Session</option>
              <option value="event_prep">Event Preparation</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Department (optional)</label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0b6b4d]"
            >
              <option value="">All departments (Club-wide)</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2: Date & Time, Duration */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-700">Date & start time</label>
            <input
              type="datetime-local"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0b6b4d] tabular-nums"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Duration</label>
            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(parseInt(e.target.value, 10))}
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#0b6b4d]"
            >
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>1 hour</option>
              <option value={90}>1 hour 30 min</option>
              <option value={120}>2 hours</option>
            </select>
          </div>
        </div>

        {/* Row 3: Google Meet URL & Physical Room side-by-side on PC */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5 text-blue-600" />
              <span>Google Meet URL</span>
            </label>
            <input
              type="url"
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
              placeholder="https://meet.google.com/xxx-yyyy-zzz"
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 font-mono focus:outline-none focus:border-[#0b6b4d]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Room or location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. ISIMS Room 104 / Online"
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d]"
            />
          </div>
        </div>

        {/* Visibility */}
        <div>
          <label className="text-xs font-semibold text-slate-700">Who can view this meeting</label>
          <div className="grid grid-cols-3 gap-2 mt-1">
            {[
              { key: 'club', label: 'Club-wide', desc: 'All members' },
              { key: 'department', label: 'Department', desc: 'Unit members' },
              { key: 'confidential', label: 'Restricted', desc: 'Bureau only' },
            ].map((v) => (
              <button
                type="button"
                key={v.key}
                onClick={() => setVisibility(v.key as MeetingVisibility)}
                className={`p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all ${
                  visibility === v.key
                    ? 'border-[#0b6b4d] bg-emerald-50/70 text-emerald-950'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span className="text-xs font-semibold">{v.label}</span>
                <span className="text-[10px] text-slate-500">{v.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Agenda & Recording Toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
          <div className="sm:col-span-7">
            <label className="text-xs font-semibold text-slate-700">Agenda notes (optional)</label>
            <textarea
              rows={2}
              value={agenda}
              onChange={(e) => setAgenda(e.target.value)}
              placeholder="1. Progress check&#10;2. Next steps & owners"
              className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d] leading-relaxed"
            />
          </div>

          <div className="sm:col-span-5 sm:mt-5 p-3 rounded-xl bg-[#f7f8f6] border border-slate-200/80 flex flex-col gap-2">
            <label className="flex items-start gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={recordingEnabled}
                onChange={(e) => setRecordingEnabled(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-[#0b6b4d] accent-[#0b6b4d] shrink-0"
              />
              <span className="text-xs font-semibold text-slate-800 leading-snug">
                Auto-record & transcribe
              </span>
            </label>
            {recordingEnabled && (
              <label className="flex items-start gap-2 cursor-pointer select-none pl-6">
                <input
                  type="checkbox"
                  checked={consentAcknowledged}
                  onChange={(e) => setConsentAcknowledged(e.target.checked)}
                  className="mt-0.5 w-3.5 h-3.5 rounded text-[#0b6b4d] accent-[#0b6b4d] shrink-0"
                />
                <span className="text-[10.5px] text-slate-500 leading-snug">
                  Announce recording consent at start
                </span>
              </label>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
