'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import Modal from '@/components/ui/Modal';
import SignaturePad from '@/components/certificates/SignaturePad';
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/supabase/client';
import {
  Award,
  Plus,
  Download,
  ExternalLink,
  Copy,
  Check,
  Search,
  ShieldCheck,
  PenTool,
  Calendar,
  Ban,
  RotateCcw,
} from 'lucide-react';

interface CertificateRow {
  id: string;
  verification_code: string;
  recipient_id?: string | null;
  recipient_name: string;
  recipient_student_id?: string | null;
  title: string;
  category: string;
  description?: string | null;
  issued_date: string;
  presenter_id?: string | null;
  presenter_name: string;
  presenter_role: string;
  presenter_signature_data: string;
  status: 'active' | 'revoked';
  created_at: string;
}

function generateVerificationCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `3Z-ISIMS-${new Date().getFullYear()}-${suffix}`;
}

export default function CertificatesPage() {
  const { user, activeRole, userBureauPositions, members, events, projects } = useAuth();
  const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin';

  const [certificates, setCertificates] = useState<CertificateRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'mine' | 'all'>('mine');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Issue Modal State
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [recipientMode, setRecipientMode] = useState<'member' | 'custom'>('member');
  const [recipientId, setRecipientId] = useState('');
  const [customRecipientName, setCustomRecipientName] = useState('');
  const [customStudentId, setCustomStudentId] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('workshop');
  const [description, setDescription] = useState('');
  const [issuedDate, setIssuedDate] = useState('');
  const [presenterName, setPresenterName] = useState('');
  const [presenterRole, setPresenterRole] = useState('');
  const [signatureData, setSignatureData] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setIssuedDate((prev) => prev || new Date().toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (user) {
      setPresenterName((prev) => prev || user.full_name || '');
      const defaultRole =
        userBureauPositions && userBureauPositions.length > 0
          ? userBureauPositions[0].replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
          : 'Workshop Presenter';
      setPresenterRole((prev) => prev || defaultRole);
    }
  }, [user, userBureauPositions]);

  const fetchCertificates = async () => {
    setIsLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) return;
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        setCertificates(data as CertificateRow[]);
      }
    } catch (e) {
      console.error('Failed to load certificates', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const myCertificates = useMemo(() => {
    if (!user) return [];
    return certificates.filter(
      (c) =>
        c.recipient_id === user.id ||
        c.recipient_name.toLowerCase() === (user.full_name || '').toLowerCase() ||
        c.presenter_id === user.id
    );
  }, [certificates, user]);

  const displayedCertificates = useMemo(() => {
    const base = activeTab === 'mine' ? myCertificates : certificates;
    if (!searchQuery.trim()) return base;
    const q = searchQuery.toLowerCase();
    return base.filter(
      (c) =>
        c.recipient_name.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.presenter_name.toLowerCase().includes(q) ||
        c.verification_code.toLowerCase().includes(q)
    );
  }, [activeTab, myCertificates, certificates, searchQuery]);

  const handleCopyVerifyLink = (code: string) => {
    const url = `${window.location.origin}/verify/${encodeURIComponent(code)}`;
    navigator.clipboard.writeText(url);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleIssueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const selectedMember = members.find((m) => m.id === recipientId);
    const finalRecipientName = recipientMode === 'member' ? selectedMember?.full_name || '' : customRecipientName.trim();
    const finalStudentId = recipientMode === 'member' ? selectedMember?.student_id || '' : customStudentId.trim();

    if (!finalRecipientName) {
      setFormError('Please select a club member or enter the recipient name.');
      return;
    }
    if (!title.trim()) {
      setFormError('Please enter the workshop, event, or project title.');
      return;
    }
    if (!presenterName.trim()) {
      setFormError('Please enter the presenter name.');
      return;
    }
    if (!signatureData) {
      setFormError('Please sign in the Presenter Signature pad (or upload a signature image) before issuing.');
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        setFormError('Database connection unavailable.');
        return;
      }
      const verificationCode = generateVerificationCode();

      const { data, error } = await supabase
        .from('certificates')
        .insert({
          verification_code: verificationCode,
          recipient_id: recipientMode === 'member' ? selectedMember?.id || null : null,
          recipient_name: finalRecipientName,
          recipient_student_id: finalStudentId || null,
          title: title.trim(),
          category,
          description: description.trim() || null,
          issued_date: issuedDate,
          presenter_id: user?.id || null,
          presenter_name: presenterName.trim(),
          presenter_role: presenterRole.trim() || 'Session Presenter',
          presenter_signature_data: signatureData,
          status: 'active',
        })
        .select('*')
        .single();

      if (error) {
        setFormError(error.message || 'Could not save certificate.');
      } else if (data) {
        setCertificates((prev) => [data as CertificateRow, ...prev]);
        setShowIssueModal(false);
        setTitle('');
        setDescription('');
        setRecipientId('');
        setCustomRecipientName('');
        setCustomStudentId('');
        setActiveTab('all');
      }
    } catch (err: any) {
      setFormError(err?.message || 'Unexpected error issuing certificate.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (cert: CertificateRow) => {
    const nextStatus = cert.status === 'active' ? 'revoked' : 'active';
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.from('certificates').update({ status: nextStatus }).eq('id', cert.id);
    if (!error) {
      setCertificates((prev) => prev.map((c) => (c.id === cert.id ? { ...c, status: nextStatus } : c)));
    }
  };

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 flex flex-col gap-5">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-[-0.02em] flex items-center gap-2">
              <Award className="w-6 h-6 text-[#0b6b4d]" />
              <span>Verified Certificates</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Official PDF credentials with presenter signature & QR verification for CV & LinkedIn
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setFormError('');
              setShowIssueModal(true);
            }}
            className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-xs"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Issue & Sign Certificate</span>
          </button>
        </header>

        {/* Tabs + Search */}
        <div className="surface-card p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex bg-slate-100 p-1 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setActiveTab('mine')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'mine' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              My Certificates ({myCertificates.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All Issued ({certificates.length})
            </button>
          </div>

          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search member, workshop, or code..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-[#f7f8f6] focus:bg-white focus:outline-none focus:border-emerald-600"
            />
          </div>
        </div>

        {/* Certificates Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="surface-card p-5 h-52 animate-pulse bg-slate-100/60" />
            ))}
          </div>
        ) : displayedCertificates.length === 0 ? (
          <div className="surface-card p-10 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#0b6b4d] flex items-center justify-center border border-emerald-200/70">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">No certificates yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Presenters can sign and issue verified PDF certificates right after a workshop, event, or project milestone.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowIssueModal(true)}
              className="mt-1 px-4 py-2 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Issue first certificate</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayedCertificates.map((cert) => (
              <div
                key={cert.id}
                className={`surface-card p-5 flex flex-col justify-between gap-4 border-t-4 ${
                  cert.status === 'active' ? 'border-t-[#0b6b4d]' : 'border-t-rose-400 opacity-75'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[10px] font-semibold uppercase">
                        {cert.category}
                      </span>
                      <span className="font-mono text-[10.5px] text-slate-400">{cert.verification_code}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        cert.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      <ShieldCheck className="w-3 h-3" />
                      {cert.status === 'active' ? 'Verified' : 'Revoked'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">{cert.title}</h3>
                    <p className="text-xs text-slate-600 mt-1">
                      Awarded to <strong className="text-slate-900">{cert.recipient_name}</strong>
                      {cert.recipient_student_id ? ` (${cert.recipient_student_id})` : ''}
                    </p>
                    {cert.description && (
                      <p className="text-[11.5px] text-slate-500 mt-1 line-clamp-2">{cert.description}</p>
                    )}
                  </div>

                  {/* Presenter signature preview */}
                  <div className="p-3 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                        Signed by Presenter
                      </p>
                      <p className="text-xs font-bold text-slate-800 truncate">{cert.presenter_name}</p>
                      <p className="text-[10.5px] text-slate-500 truncate">{cert.presenter_role}</p>
                    </div>
                    {cert.presenter_signature_data && (
                      <div className="bg-white px-2.5 py-1.5 rounded-lg border border-slate-200/80 shrink-0">
                        <img
                          src={cert.presenter_signature_data}
                          alt={cert.presenter_name}
                          className="h-9 max-w-[110px] object-contain"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 flex-wrap">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(cert.issued_date || cert.created_at).toLocaleDateString()}
                  </span>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleCopyVerifyLink(cert.verification_code)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium flex items-center gap-1"
                    >
                      {copiedCode === cert.verification_code ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Link</span>
                        </>
                      )}
                    </button>

                    <Link
                      href={`/verify/${encodeURIComponent(cert.verification_code)}`}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Verify</span>
                    </Link>

                    {cert.status === 'active' && (
                      <a
                        href={`/api/certificates/${encodeURIComponent(cert.verification_code)}/pdf`}
                        className="px-3 py-1.5 rounded-lg bg-[#0b6b4d] hover:bg-[#08543c] text-white text-[11px] font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Download className="w-3 h-3" />
                        <span>PDF</span>
                      </a>
                    )}

                    {(isBureauOrAdmin || cert.presenter_id === user?.id) && (
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(cert)}
                        title={cert.status === 'active' ? 'Revoke certificate' : 'Restore certificate'}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        {cert.status === 'active' ? <Ban className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Issue & Sign Certificate Modal */}
      <Modal
        isOpen={showIssueModal}
        onClose={() => setShowIssueModal(false)}
        maxWidth="2xl"
        icon={<Award className="w-4 h-4" />}
        title="Issue & Sign Verified Certificate"
        subtitle="The presenter signs directly below — embedded in the official PDF with QR verification"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowIssueModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="issue-certificate-form"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? 'Generating...' : 'Issue Verified Certificate'}
            </button>
          </>
        }
      >
        <form id="issue-certificate-form" onSubmit={handleIssueCertificate} className="flex flex-col gap-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              {formError}
            </div>
          )}

          {/* Recipient Toggle */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Recipient *</label>
              <div className="inline-flex bg-slate-100 p-0.5 rounded-lg text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setRecipientMode('member')}
                  className={`px-2.5 py-1 rounded-md ${
                    recipientMode === 'member' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  Club Member
                </button>
                <button
                  type="button"
                  onClick={() => setRecipientMode('custom')}
                  className={`px-2.5 py-1 rounded-md ${
                    recipientMode === 'custom' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  Guest / Custom
                </button>
              </div>
            </div>

            {recipientMode === 'member' ? (
              <select
                value={recipientId}
                onChange={(e) => setRecipientId(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-600"
              >
                <option value="">Select student member...</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name} ({m.student_id || m.email})
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={customRecipientName}
                  onChange={(e) => setCustomRecipientName(e.target.value)}
                  placeholder="Full Name (e.g. Yasmine Ben Ali)"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
                />
                <input
                  type="text"
                  value={customStudentId}
                  onChange={(e) => setCustomStudentId(e.target.value)}
                  placeholder="Student ID (optional)"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
                />
              </div>
            )}
          </div>

          {/* Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700">Workshop / Event / Project Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                list="recent-club-activities"
                placeholder="e.g. IoT Solar Monitoring Workshop"
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
              />
              <datalist id="recent-club-activities">
                {events.map((ev) => (
                  <option key={ev.id} value={ev.title} />
                ))}
                {projects.map((pr) => (
                  <option key={pr.id} value={pr.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-600"
              >
                <option value="workshop">Workshop</option>
                <option value="event">Club Event</option>
                <option value="project">3Z Lab Project</option>
                <option value="leadership">Leadership</option>
                <option value="achievement">Achievement</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700">Description / Distinction (optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Successfully completed 6 hours of hands-on green embedded systems training."
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* Presenter Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="text-xs font-semibold text-slate-700">Presenter Name *</label>
              <input
                type="text"
                required
                value={presenterName}
                onChange={(e) => setPresenterName(e.target.value)}
                placeholder="Who presented this session?"
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Presenter Title / Role *</label>
              <input
                type="text"
                required
                value={presenterRole}
                onChange={(e) => setPresenterRole(e.target.value)}
                placeholder="e.g. Training & Innovation Lead"
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700">Issue Date</label>
              <input
                type="date"
                value={issuedDate}
                onChange={(e) => setIssuedDate(e.target.value)}
                className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Interactive Presenter Signature Pad */}
          <SignaturePad value={signatureData} onChange={setSignatureData} presenterName={presenterName} />
        </form>
      </Modal>
    </AppShell>
  );
}
