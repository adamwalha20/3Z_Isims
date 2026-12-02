'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import LanguageSwitcher from '@/components/i18n/LanguageSwitcher';
import MemberQRCard from '@/components/attendance/MemberQRCard';
import IsimsSpecialtyPicker from '@/components/shared/IsimsSpecialtyPicker';
import { OFFICIAL_AVATAR_PRESETS, getSafeAvatar } from '@/lib/constants/avatars';
import {
  DEFAULT_ISIMS_SPECIALTY,
  CLUB_SUGGESTED_SKILLS,
  IMPACT_PILLARS,
  AVAILABILITY_OPTIONS,
  CLUB_DEPARTMENTS_FALLBACK,
} from '@/lib/constants/isims-specialties';
import {
  User,
  GraduationCap,
  Compass,
  QrCode,
  SlidersHorizontal,
  Mail,
  LogOut,
  Save,
  CheckCircle2,
  X,
  Camera,
  UploadCloud,
  Sparkles,
  ArrowRight,
  Phone,
  Globe,
  Clock,
  Check,
  Plus,
  Copy,
  Wand2,
  ExternalLink,
} from 'lucide-react';

type ProfileTab = 'identity' | 'academic' | 'club' | 'qr' | 'preferences';

const PROFILE_TABS: { id: ProfileTab; label: string; icon: React.ElementType }[] = [
  { id: 'identity', label: 'Identity & Photo', icon: User },
  { id: 'academic', label: 'ISIMS Specialty', icon: GraduationCap },
  { id: 'club', label: 'Club & Skills', icon: Compass },
  { id: 'qr', label: 'QR Pass', icon: QrCode },
  { id: 'preferences', label: 'Settings', icon: SlidersHorizontal },
];

export default function ProfilePage() {
  const { t } = useTranslation();
  const {
    user,
    activeRole,
    signOut,
    updateUserProfile,
    uploadAvatar,
    emailPreferences,
    updateEmailPreferences,
    userBureauPositions,
    departments,
    setNeedsOnboarding,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<ProfileTab>('identity');

  // Section 1: Identity & Photo
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [studentId, setStudentId] = useState(user?.student_id || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarPath, setAvatarPath] = useState(getSafeAvatar(user?.avatar_path));
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');

  // Section 2: Academic Track (ISIMS)
  const [studyField, setStudyField] = useState(user?.study_field || DEFAULT_ISIMS_SPECIALTY);

  // Section 3: Club, Skills & Links
  const [interestedDepartmentId, setInterestedDepartmentId] = useState(
    user?.interested_department_id || CLUB_DEPARTMENTS_FALLBACK[0].id
  );
  const [impactPillars, setImpactPillars] = useState<string[]>(
    user?.impact_pillars?.length ? user.impact_pillars : ['Zero Carbon', 'Zero Exclusion']
  );
  const [availability, setAvailability] = useState(user?.availability || '4-6h/week');
  const [bio, setBio] = useState(user?.bio || '');
  const [skills, setSkills] = useState<string[]>(
    user?.skills?.length ? user.skills : ['Climate Action & Carbon Audits']
  );
  const [newSkill, setNewSkill] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState(user?.linkedin_url || '');
  const [githubUrl, setGithubUrl] = useState(user?.github_url || '');
  const [portfolioUrl, setPortfolioUrl] = useState(user?.portfolio_url || '');

  // Status states
  const [savingSection, setSavingSection] = useState<ProfileTab | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  // Email Preferences feedback & testing state
  const [prefSaveStatus, setPrefSaveStatus] = useState<'' | 'saving' | 'saved' | 'error'>('');
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);
  const [testEmailChannel, setTestEmailChannel] = useState<'meeting' | 'task' | 'event' | 'announcement'>('meeting');
  const [testEmailResult, setTestEmailResult] = useState<string | null>(null);

  // Sync state when user profile loads or updates
  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setStudentId(user.student_id || '');
      setPhone(user.phone || '');
      setStudyField(user.study_field || DEFAULT_ISIMS_SPECIALTY);
      setAvatarPath(getSafeAvatar(user.avatar_path));
      setInterestedDepartmentId(user.interested_department_id || CLUB_DEPARTMENTS_FALLBACK[0].id);
      setImpactPillars(
        user.impact_pillars?.length ? user.impact_pillars : ['Zero Carbon', 'Zero Exclusion']
      );
      setAvailability(user.availability || '4-6h/week');
      setBio(user.bio || '');
      setSkills(user.skills?.length ? user.skills : ['Climate Action & Carbon Audits']);
      setLinkedinUrl(user.linkedin_url || '');
      setGithubUrl(user.github_url || '');
      setPortfolioUrl(user.portfolio_url || '');
    }
  }, [user]);

  const deptList = useMemo(() => {
    if (departments && departments.length > 0) {
      return departments.map((d) => ({
        id: d.id,
        name: d.name,
        description: d.description || '3ZERO Campus Club operational unit',
      }));
    }
    return CLUB_DEPARTMENTS_FALLBACK;
  }, [departments]);

  // Live Profile Completeness Score
  const completeness = useMemo(() => {
    const checks = [
      { label: 'Full Name', done: Boolean(fullName.trim()), tab: 'identity' as ProfileTab },
      { label: 'Student Matricule', done: Boolean(studentId.trim()), tab: 'identity' as ProfileTab },
      { label: 'Phone / WhatsApp', done: Boolean(phone.trim()), tab: 'identity' as ProfileTab },
      { label: 'ISIMS Specialty', done: Boolean(studyField.trim()), tab: 'academic' as ProfileTab },
      { label: 'Club Skills', done: skills.length >= 2, tab: 'club' as ProfileTab },
      { label: 'Bio & Motivation', done: bio.trim().length >= 10, tab: 'club' as ProfileTab },
      {
        label: 'Social / Portfolio Link',
        done: Boolean(linkedinUrl.trim() || githubUrl.trim() || portfolioUrl.trim()),
        tab: 'club' as ProfileTab,
      },
    ];
    const completed = checks.filter((c) => c.done).length;
    const pct = Math.round((completed / checks.length) * 100);
    const nextMissing = checks.find((c) => !c.done);
    return { pct, completed, total: checks.length, nextMissing };
  }, [fullName, studentId, phone, studyField, skills, bio, linkedinUrl, githubUrl, portfolioUrl]);

  const showToast = (msg: string) => {
    setErrorMessage('');
    setSavedMessage(msg);
    setTimeout(() => setSavedMessage(''), 4000);
  };

  // Independent Section Save Handlers ("kol partie wa7adha")
  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSection('identity');
    setErrorMessage('');
    const res = await updateUserProfile({
      fullName: fullName.trim(),
      studentId: studentId.trim(),
      phone: phone.trim(),
      avatarPath,
    });
    setSavingSection(null);
    if (res.success) {
      showToast('Identity & profile photo saved successfully!');
    } else {
      setErrorMessage(res.error || 'Failed to save identity details.');
    }
  };

  const handleSaveAcademic = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSection('academic');
    setErrorMessage('');
    const res = await updateUserProfile({ studyField });
    setSavingSection(null);
    if (res.success) {
      showToast('ISIMS academic specialty updated!');
    } else {
      setErrorMessage(res.error || 'Failed to save academic specialty.');
    }
  };

  const handleSaveClub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (skills.length === 0) {
      setErrorMessage('Please select at least one skill.');
      return;
    }
    setSavingSection('club');
    setErrorMessage('');
    const res = await updateUserProfile({
      interestedDepartmentId,
      impactPillars,
      availability,
      bio,
      skills,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
    });
    setSavingSection(null);
    if (res.success) {
      showToast('Club preferences, skills & links saved!');
    } else {
      setErrorMessage(res.error || 'Failed to save club profile.');
    }
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    setErrorMessage('');
    const res = await uploadAvatar(file);
    setIsUploadingAvatar(false);
    if (res.success && res.url) {
      setAvatarPath(res.url);
      showToast('Profile picture uploaded and saved!');
    } else {
      setErrorMessage(res.error || 'Failed to upload photo.');
    }
    e.target.value = '';
  };

  const toggleSkill = (sk: string) => {
    setSkills((prev) => (prev.includes(sk) ? prev.filter((s) => s !== sk) : [...prev, sk]));
  };

  const togglePillar = (pillar: string) => {
    setImpactPillars((prev) =>
      prev.includes(pillar)
        ? prev.length > 1
          ? prev.filter((p) => p !== pillar)
          : prev
        : [...prev, pillar]
    );
  };

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
      setNewSkill('');
    }
  };

  const handleCopyMemberId = () => {
    const idToCopy = user?.student_id || studentId || '';
    if (idToCopy && navigator.clipboard) {
      navigator.clipboard.writeText(idToCopy);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const handleTogglePreference = async (key: string, value: boolean) => {
    setPrefSaveStatus('saving');
    const res = await updateEmailPreferences({ [key]: value } as any);
    if (res.success) {
      setPrefSaveStatus('saved');
      setTimeout(() => setPrefSaveStatus(''), 2500);
    } else {
      setPrefSaveStatus('error');
      setTimeout(() => setPrefSaveStatus(''), 4000);
    }
  };

  const handleSendTestEmail = async () => {
    if (!user?.email) return;
    setIsSendingTestEmail(true);
    setTestEmailResult(null);
    try {
      const res = await fetch('/api/email/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'test_email',
          payload: {
            email: user.email,
            name: user.full_name,
            channelType: testEmailChannel,
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTestEmailResult(
          data.status === 'simulated'
            ? `✓ Email simulé enregistré pour ${data.sentTo}`
            : `✓ Email transactionnel envoyé avec succès à ${data.sentTo} !`
        );
      } else {
        setTestEmailResult(`✗ Erreur: ${data.error || 'Erreur inconnue'}`);
      }
    } catch (err: any) {
      setTestEmailResult(`✗ Erreur réseau: ${err?.message || 'Échec de connexion'}`);
    } finally {
      setIsSendingTestEmail(false);
    }
  };

  return (
    <AppShell>
      <div className="pt-4 sm:pt-6 pb-8 flex flex-col gap-5 max-w-3xl mx-auto w-full stagger-children">
        {/* Toast Notifications */}
        {savedMessage && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between shadow-xs animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{savedMessage}</span>
            </div>
            <button onClick={() => setSavedMessage('')} className="text-slate-400 hover:text-slate-600">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-bold flex items-center justify-between shadow-xs">
            <span>{errorMessage}</span>
            <button onClick={() => setErrorMessage('')} className="text-slate-400 hover:text-slate-600">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* HERO DIGITAL MEMBER PASS CARD */}
        <section className="rounded-3xl overflow-hidden surface-card border border-emerald-900/10 shadow-sm">
          <div className="bg-gradient-to-br from-[#064e3b] via-[#0b6b4d] to-[#0f766e] px-5 py-4 text-white flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-emerald-100/85">
                3ZERO Campus Club ISIMS · Digital Passport
              </span>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
                Member Profile & Credentials
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNeedsOnboarding(true)}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-[11px] font-bold flex items-center gap-1.5 transition-all"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Guided Setup</span>
              </button>
              <button
                type="button"
                onClick={handleCopyMemberId}
                className="px-2.5 py-1.5 rounded-xl bg-black/20 hover:bg-black/30 text-xs font-mono font-bold border border-white/15 flex items-center gap-1.5 transition-colors"
                title="Copy Student ID"
              >
                <span>{user?.student_id || 'ISIMS'}</span>
                {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3 h-3 opacity-80" />}
              </button>
            </div>
          </div>

          <div className="p-5 flex flex-col gap-4 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative shrink-0 group">
                  <img
                    src={getSafeAvatar(user?.avatar_path || avatarPath)}
                    alt={user?.full_name || 'Profile'}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-emerald-100 shadow-xs"
                  />
                  {isUploadingAvatar ? (
                    <div className="absolute inset-0 rounded-2xl bg-black/60 flex items-center justify-center text-white">
                      <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                    </div>
                  ) : (
                    <label
                      htmlFor="badge-avatar-upload"
                      className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#0b6b4d] hover:bg-[#08543c] text-white flex items-center justify-center ring-2 ring-white shadow-xs cursor-pointer transition-transform hover:scale-110"
                      title="Upload new profile picture"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <input
                        id="badge-avatar-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarFileChange}
                        disabled={isUploadingAvatar}
                      />
                    </label>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                      {user?.full_name || fullName}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-extrabold uppercase">
                      {activeRole}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-emerald-800 mt-0.5 truncate">
                    {user?.study_field || studyField}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-slate-500">
                    <span className="font-mono">{user?.email}</span>
                    {user?.phone && (
                      <span className="inline-flex items-center gap-1 font-mono text-slate-600">
                        <Phone className="w-3 h-3 text-emerald-700" />
                        {user.phone}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Social Quick Links */}
              {(user?.linkedin_url || user?.github_url || user?.portfolio_url) && (
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {user?.linkedin_url && (
                    <a
                      href={user.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 text-[11px] font-bold inline-flex items-center gap-1 hover:bg-sky-100"
                    >
                      <span>LinkedIn</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {user?.github_url && (
                    <a
                      href={user.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 text-[11px] font-bold inline-flex items-center gap-1 hover:bg-slate-200"
                    >
                      <span>GitHub</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {user?.portfolio_url && (
                    <a
                      href={user.portfolio_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold inline-flex items-center gap-1 hover:bg-emerald-100"
                    >
                      <span>Portfolio</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Profile Completeness Meter */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-800">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Profile Completeness</span>
                </div>
                <span className="font-mono font-extrabold text-emerald-800">
                  {completeness.pct}%
                </span>
              </div>
              <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-600 to-teal-500 rounded-full transition-all duration-500"
                  style={{ width: `${completeness.pct}%` }}
                />
              </div>
              {completeness.nextMissing ? (
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-500">
                    Next to complete: <strong className="text-slate-800">{completeness.nextMissing.label}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab(completeness.nextMissing!.tab)}
                    className="text-emerald-700 font-bold hover:underline inline-flex items-center gap-0.5 shrink-0"
                  >
                    <span>Complete now</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="text-[11px] text-emerald-700 font-semibold">
                  Your 3ZERO member passport is 100% complete!
                </div>
              )}
            </div>
          </div>
        </section>

        {/* MODULAR SECTION-BY-SECTION TABS ("kol partie wa7adha") */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {PROFILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shrink-0 transition-all border ${
                  active
                    ? 'bg-[#0b6b4d] text-white border-[#0b6b4d] shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200/90 hover:border-emerald-300 hover:bg-emerald-50/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* SECTION 1: IDENTITY & PHOTO */}
        {activeTab === 'identity' && (
          <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-emerald-900/10 flex flex-col gap-4 animate-in fade-in duration-200">
            <div className="pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-700" />
                <span>Part 1 — Identity, Contact & Photo</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Update your personal details and profile avatar independently.
              </p>
            </div>

            <form onSubmit={handleSaveIdentity} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Adam Walha"
                    className="w-full mt-1 px-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700">Student Matricule (ISIMS) *</label>
                  <input
                    type="text"
                    required
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. ISIMS-2026-9102"
                    className="w-full mt-1 px-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Phone / WhatsApp Number</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+216 XX XXX XXX"
                  className="w-full mt-1 px-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700 font-mono"
                />
              </div>

              {/* Photo Upload + Presets */}
              <div className="flex flex-col gap-3 p-4 bg-emerald-50/40 rounded-2xl border border-emerald-200/70">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-emerald-700" />
                    <span>Profile Picture & Pass Photo</span>
                  </span>
                  <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-100 px-2 py-0.5 rounded-full">
                    Live Cloud Storage
                  </span>
                </div>

                <label
                  htmlFor="editor-avatar-upload"
                  className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-emerald-300 rounded-2xl bg-white hover:bg-emerald-50/50 cursor-pointer transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
                    {isUploadingAvatar ? (
                      <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                    ) : (
                      <UploadCloud className="w-5 h-5 text-emerald-700" />
                    )}
                  </div>
                  <span className="text-xs font-bold text-slate-800 text-center">
                    {isUploadingAvatar ? 'Uploading picture...' : 'Click to upload your photo from your device'}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5">JPG, PNG, WEBP (Max 5MB)</span>
                  <input
                    id="editor-avatar-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarFileChange}
                    disabled={isUploadingAvatar}
                  />
                </label>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={customAvatarUrl}
                    onChange={(e) => setCustomAvatarUrl(e.target.value)}
                    placeholder="Or paste custom image URL (https://...)"
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-emerald-700"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customAvatarUrl.trim()) {
                        setAvatarPath(customAvatarUrl.trim());
                        setCustomAvatarUrl('');
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0"
                  >
                    Apply
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-1">
                  {OFFICIAL_AVATAR_PRESETS.map((preset, idx) => {
                    const isSelected = avatarPath === preset;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setAvatarPath(preset)}
                        className={`relative rounded-2xl overflow-hidden border-2 transition-all p-1 bg-white ${
                          isSelected
                            ? 'border-emerald-600 ring-2 ring-emerald-300 scale-105'
                            : 'border-slate-200 hover:border-emerald-400'
                        }`}
                      >
                        <img
                          src={preset}
                          alt={`Avatar ${idx + 1}`}
                          className="w-full aspect-square rounded-xl object-cover"
                        />
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-emerald-600 text-white rounded-full flex items-center justify-center">
                            <CheckCircle2 className="w-3 h-3" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={savingSection === 'identity'}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingSection === 'identity' ? 'Saving...' : 'Save Identity'}</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* SECTION 2: OFFICIAL ISIMS ACADEMIC SPECIALTY */}
        {activeTab === 'academic' && (
          <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-emerald-900/10 flex flex-col gap-4 animate-in fade-in duration-200">
            <div className="pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-emerald-700" />
                <span>Part 2 — ISIMS Sfax Academic Track</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Select your official cycle and specialty from ISIMS Sfax (isimsf.rnu.tn).
              </p>
            </div>

            <form onSubmit={handleSaveAcademic} className="flex flex-col gap-4">
              <IsimsSpecialtyPicker value={studyField} onChange={setStudyField} />

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={savingSection === 'academic'}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingSection === 'academic' ? 'Saving...' : 'Save ISIMS Specialty'}</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* SECTION 3: CLUB UNIT, PILLARS, SKILLS & LINKS */}
        {activeTab === 'club' && (
          <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-emerald-900/10 flex flex-col gap-4 animate-in fade-in duration-200">
            <div className="pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-700" />
                <span>Part 3 — Club Unit, Skills & Links</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Customize your club department, 3ZERO pillars, skills, availability, and portfolio links.
              </p>
            </div>

            <form onSubmit={handleSaveClub} className="flex flex-col gap-5">
              {/* Preferred Department */}
              <div>
                <label className="text-xs font-bold text-slate-700 mb-2 block">
                  Preferred Club Department
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {deptList.map((dept) => {
                    const active = interestedDepartmentId === dept.id;
                    return (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => setInterestedDepartmentId(dept.id)}
                        className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                          active
                            ? 'bg-emerald-50 border-emerald-600 ring-1 ring-emerald-500/30'
                            : 'bg-white border-slate-200 hover:border-emerald-300'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900">{dept.name}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                            {dept.description}
                          </div>
                        </div>
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            active ? 'bg-emerald-700 text-white' : 'border border-slate-300'
                          }`}
                        >
                          {active && <Check className="w-2.5 h-2.5" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3ZERO Impact Pillars */}
              <div>
                <label className="text-xs font-bold text-slate-700 mb-2 block">
                  3ZERO Impact Pillars
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {IMPACT_PILLARS.map((pillar) => {
                    const active = impactPillars.includes(pillar.id);
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => togglePillar(pillar.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          active ? pillar.activeColor : pillar.color
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-extrabold">{pillar.label}</span>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </div>
                        <p className={`text-[10.5px] mt-1 leading-snug ${active ? 'text-white/90' : 'opacity-80'}`}>
                          {pillar.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weekly Availability */}
              <div>
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-2">
                  <Clock className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Weekly Availability</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {AVAILABILITY_OPTIONS.map((opt) => {
                    const active = availability === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAvailability(opt.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          active
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                        }`}
                      >
                        <div className="text-xs font-bold">{opt.label}</div>
                        <div className={`text-[10.5px] mt-0.5 ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                          {opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Skills Picker */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700">Club Skills & Strengths *</label>
                  <span className="text-[11px] font-bold text-emerald-700">{skills.length} selected</span>
                </div>
                <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  {Array.from(new Set([...CLUB_SUGGESTED_SKILLS, ...skills])).map((sk) => {
                    const active = skills.includes(sk);
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => toggleSkill(sk)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                          active
                            ? 'bg-emerald-700 text-white shadow-2xs'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        <span>{sk}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="Add custom skill (e.g. Flutter, Solar Audit, 3D Blender)..."
                    className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 outline-none text-xs bg-white focus:border-emerald-700"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="text-xs font-bold text-slate-700">Bio & Green Tech Motivation</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share your goals in 3ZERO Club, carbon-neutral projects, or technical skills..."
                  className="w-full mt-1 px-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
                />
              </div>

              {/* Social Links */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-sky-600" />
                    <span>LinkedIn</span>
                  </label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-slate-700" />
                    <span>GitHub</span>
                  </label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Portfolio</span>
                  </label>
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={savingSection === 'club'}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingSection === 'club' ? 'Saving...' : 'Save Club Profile'}</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* SECTION 4: MY ATTENDANCE QR PASS */}
        {activeTab === 'qr' && (
          <section className="bg-white rounded-3xl p-5 sm:p-7 border border-emerald-900/10 shadow-xs space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
                  My Attendance QR
                </h2>
                <p className="text-xs text-slate-500">
                  Official encrypted QR code for campus check-ins and session check-outs
                </p>
              </div>
              <Link
                href="/attendance"
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
              >
                <span>View History</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <MemberQRCard user={user} bureauPositions={userBureauPositions} />
          </section>
        )}

        {/* SECTION 5: NOTIFICATIONS, LANGUAGE & ACCOUNT */}
        {activeTab === 'preferences' && (
          <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-emerald-900/10 flex flex-col gap-5 animate-in fade-in duration-200">
            {/* Email Preferences */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Automated Email & Notification Channels
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Fine-tune transactional email deliveries sent to your registered address.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {prefSaveStatus === 'saving' && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold">
                      Saving...
                    </span>
                  )}
                  {prefSaveStatus === 'saved' && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                      Saved to cloud
                    </span>
                  )}
                  {prefSaveStatus === 'error' && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold">
                      Save failed
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold">
                    Africa/Tunis Time
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50/70 border border-slate-100 cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={emailPreferences?.meeting_reminders_enabled ?? true}
                    onChange={(e) => handleTogglePreference('meeting_reminders_enabled', e.target.checked)}
                    className="mt-0.5 rounded text-emerald-700 focus:ring-emerald-600 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Meeting Reminders</span>
                    <span className="text-[10.5px] text-slate-500 leading-tight block">
                      48h advance, 08:00 AM meeting day & 1h urgent notice.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50/70 border border-slate-100 cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={emailPreferences?.task_emails_enabled ?? true}
                    onChange={(e) => handleTogglePreference('task_emails_enabled', e.target.checked)}
                    className="mt-0.5 rounded text-emerald-700 focus:ring-emerald-600 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Task Assignments</span>
                    <span className="text-[10.5px] text-slate-500 leading-tight block">
                      Instant alerts when tasks are assigned, verified, or rejected.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50/70 border border-slate-100 cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={emailPreferences?.event_emails_enabled ?? true}
                    onChange={(e) => handleTogglePreference('event_emails_enabled', e.target.checked)}
                    className="mt-0.5 rounded text-emerald-700 focus:ring-emerald-600 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Club Events</span>
                    <span className="text-[10.5px] text-slate-500 leading-tight block">
                      Updates on climate summits, green tech workshops & schedules.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50/70 border border-slate-100 cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={emailPreferences?.announcement_emails_enabled ?? true}
                    onChange={(e) => handleTogglePreference('announcement_emails_enabled', e.target.checked)}
                    className="mt-0.5 rounded text-emerald-700 focus:ring-emerald-600 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Official Announcements</span>
                    <span className="text-[10.5px] text-slate-500 leading-tight block">
                      Crucial club announcements and executive updates.
                    </span>
                  </div>
                </label>
              </div>

              {/* Test Email Dispatch */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col gap-2.5">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Mail className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Test Transactional Email Dispatch</span>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-600 font-mono">
                    {user?.email || 'N/A'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(['meeting', 'task', 'event', 'announcement'] as const).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setTestEmailChannel(ch)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                        testEmailChannel === ch
                          ? 'bg-emerald-700 text-white'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {ch === 'meeting'
                        ? 'Meeting Reminder'
                        : ch === 'task'
                        ? 'Task Alert'
                        : ch === 'event'
                        ? 'Club Event'
                        : 'Official Notice'}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={handleSendTestEmail}
                    disabled={isSendingTestEmail || !user?.email}
                    className="ml-auto px-3 py-1 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white text-[11px] font-bold flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-300" />
                    <span>{isSendingTestEmail ? 'Dispatching...' : 'Send Test'}</span>
                  </button>
                </div>

                {testEmailResult && (
                  <div
                    className={`p-2 rounded-xl text-[11px] font-medium ${
                      testEmailResult.startsWith('✓')
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {testEmailResult}
                  </div>
                )}
              </div>
            </div>

            {/* Language Switcher */}
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
              <div>
                <h3 className="text-xs font-bold text-slate-900">{t('profile.languageSettings')}</h3>
                <p className="text-[11px] text-slate-500">{t('profile.languageHint')}</p>
              </div>
              <LanguageSwitcher variant="profile" />
            </div>

            {/* Sign Out */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={signOut}
                className="py-2.5 px-4 rounded-xl bg-white hover:bg-rose-50 text-rose-600 text-xs font-bold flex items-center gap-1.5 border border-rose-200 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out of Workspace</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
