'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Ticket,
  Calendar,
  MapPin,
  Download,
  CheckCircle2,
  Mail,
  Loader2,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';

interface GuestTicketRecord {
  id: string;
  event_id: string;
  event_title: string;
  event_date?: string | null;
  event_location?: string | null;
  ticket_code: string;
  guest_name: string;
  guest_email: string;
  guest_student_id?: string | null;
  guest_institution?: string | null;
  checked_in: boolean;
}

export default function GuestEventRegisterClient({ eventId }: { eventId: string }) {
  const [eventTitle, setEventTitle] = useState('3ZERO Club ISIMS Event');
  const [eventDate, setEventDate] = useState<string | null>(null);
  const [eventLocation, setEventLocation] = useState<string | null>('ISIMS Sfax Campus');
  const [eventDesc, setEventDesc] = useState<string | null>(null);

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestStudentId, setGuestStudentId] = useState('');
  const [guestInstitution, setGuestInstitution] = useState('ISIMS Sfax');

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [ticket, setTicket] = useState<GuestTicketRecord | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    const loadInitial = async () => {
      setIsLoading(true);
      try {
        const sp = new URLSearchParams(window.location.search);
        const ticketParam = sp.get('ticket');
        const titleParam = sp.get('title');
        const dateParam = sp.get('date');
        const locParam = sp.get('location');

        if (titleParam) setEventTitle(titleParam);
        if (dateParam) setEventDate(dateParam);
        if (locParam) setEventLocation(locParam);

        const url = `/api/events/${encodeURIComponent(eventId)}/guest-register${
          ticketParam ? `?ticket=${encodeURIComponent(ticketParam)}` : ''
        }`;
        const res = await fetch(url);
        const data = await res.json();
        if (res.ok && data.success) {
          if (data.event) {
            setEventTitle(data.event.title || titleParam || '3ZERO Club ISIMS Event');
            if (data.event.starts_at) setEventDate(data.event.starts_at);
            if (data.event.location) setEventLocation(data.event.location);
            if (data.event.description) setEventDesc(data.event.description);
          }
          if (data.ticket && data.qrDataUrl) {
            setTicket(data.ticket);
            setQrDataUrl(data.qrDataUrl);
          }
        }
      } catch {
        // Keep query-param defaults
      } finally {
        setIsLoading(false);
      }
    };
    loadInitial();
  }, [eventId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/events/${encodeURIComponent(eventId)}/guest-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName,
          guestEmail,
          guestStudentId,
          guestInstitution,
          eventTitle,
          eventDate,
          eventLocation,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data?.error || 'Could not complete registration.');
      } else {
        setTicket(data.ticket);
        setQrDataUrl(data.qrDataUrl);
        setEmailSent(Boolean(data.emailSent));
      }
    } catch (err: any) {
      setError(err?.message || 'Network error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadTicket = () => {
    if (!qrDataUrl || !ticket) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `3ZERO_Guest_Ticket_${ticket.ticket_code}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] py-8 sm:py-12 px-4 flex flex-col items-center justify-center">
      <div className="max-w-lg w-full flex flex-col gap-4">
        {/* Top Brand Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0b6b4d] text-white flex items-center justify-center font-bold text-xs">
              3Z
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">3ZERO Club ISIMS Sfax</p>
              <p className="text-[11px] text-slate-500">Public Event Registration</p>
            </div>
          </div>

          <Link
            href="/login"
            className="text-xs font-semibold text-slate-600 hover:text-[#0b6b4d] flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Member Login</span>
          </Link>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="bg-[#0b6b4d] text-white px-6 py-5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[10.5px] font-semibold uppercase tracking-wider">
              <Ticket className="w-3 h-3" />
              Open to All Students
            </span>
            <h1 className="text-lg sm:text-xl font-bold mt-2 leading-snug">{eventTitle}</h1>
            <div className="flex items-center gap-4 flex-wrap mt-2.5 text-xs text-emerald-100">
              {eventDate && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(eventDate).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              )}
              {eventLocation && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {eventLocation}
                </span>
              )}
            </div>
            {eventDesc && <p className="text-xs text-emerald-100/90 mt-2 leading-relaxed">{eventDesc}</p>}
          </div>

          <div className="p-6">
            {isLoading ? (
              <div className="py-10 flex flex-col items-center gap-2 text-slate-400 text-xs">
                <Loader2 className="w-6 h-6 animate-spin text-[#0b6b4d]" />
                <span>Loading event details...</span>
              </div>
            ) : ticket && qrDataUrl ? (
              <div className="flex flex-col items-center text-center gap-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-[#0b6b4d]" />
                  <span>{ticket.checked_in ? 'Checked In at Event' : 'Guest QR Ticket Confirmed'}</span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-900">{ticket.guest_name}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {ticket.guest_institution || 'ISIMS Sfax'}
                    {ticket.guest_student_id ? ` · ${ticket.guest_student_id}` : ''}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#f7f8f6] border border-slate-200 flex flex-col items-center gap-2">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                    <img src={qrDataUrl} alt="Guest QR Ticket" className="w-52 h-52 object-contain" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#0b6b4d] bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200/70">
                    {ticket.ticket_code}
                  </span>
                </div>

                {emailSent && (
                  <div className="w-full p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-emerald-900 text-xs flex items-center justify-center gap-2">
                    <Mail className="w-4 h-4 text-[#0b6b4d] shrink-0" />
                    <span>A copy of your QR ticket was sent to <strong>{ticket.guest_email}</strong></span>
                  </div>
                )}

                <div className="w-full flex flex-col sm:flex-row gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadTicket}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Save QR Ticket (PNG)</span>
                  </button>
                </div>

                <p className="text-[11px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Show this QR code at the entrance for instant check-in.</span>
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                <p className="text-xs text-slate-500 leading-relaxed">
                  No club account required! Register below to receive your personal <strong>Guest QR Ticket</strong> instantly and by email.
                </p>

                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                    {error}
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Mohamed Amine Ben Salem"
                    className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="your.name@isims.tn or gmail.com"
                    className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Institution / Faculty</label>
                    <input
                      type="text"
                      value={guestInstitution}
                      onChange={(e) => setGuestInstitution(e.target.value)}
                      placeholder="ISIMS Sfax"
                      className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Student ID / Class (optional)</label>
                    <input
                      type="text"
                      value={guestStudentId}
                      onChange={(e) => setGuestStudentId(e.target.value)}
                      placeholder="e.g. L2 Informatique"
                      className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-1 w-full py-2.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating QR Ticket...</span>
                    </>
                  ) : (
                    <>
                      <Ticket className="w-4 h-4" />
                      <span>Get My Free Guest QR Ticket</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
