'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getSafeAvatar, OFFICIAL_AVATAR_PRESETS } from '@/lib/constants/avatars';
import {
  DEFAULT_ISIMS_SPECIALTY,
  CLUB_SUGGESTED_SKILLS,
  IMPACT_PILLARS,
  AVAILABILITY_OPTIONS,
  CLUB_DEPARTMENTS_FALLBACK,
} from '@/lib/constants/isims-specialties';
import IsimsSpecialtyPicker from '@/components/shared/IsimsSpecialtyPicker';
import Modal from '@/components/ui/Modal';
import {
  Sparkles,
  GraduationCap,
  Briefcase,
  Check,
  Plus,
  X,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Camera,
  Phone,
  User,
  Globe,
  Clock,
  CheckCircle2,
  Compass,
} from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Identity & Photo', subtitle: 'Your badge & contact', icon: User },
  { id: 2, title: 'ISIMS Track', subtitle: 'Official specialty', icon: GraduationCap },
  { id: 3, title: 'Club & Pillars', subtitle: 'Unit & commitment', icon: Compass },
  { id: 4, title: 'Skills & Links', subtitle: 'Strengths & socials', icon: Sparkles },
] as const;

export default function OnboardingModal() {
  const {
    user,
    needsOnboarding,
    setNeedsOnboarding,
    updateProfileOnboarding,
    departments,
    uploadAvatar,
  } = useAuth();

  const [step, setStep] = useState<number>(1);
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [studentId, setStudentId] = useState(user?.student_id || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarPath, setAvatarPath] = useState(getSafeAvatar(user?.avatar_path));
  const [studyField, setStudyField] = useState(user?.study_field || DEFAULT_ISIMS_SPECIALTY);
  const [departmentId, setDepartmentId] = useState(
    user?.interested_department_id || CLUB_DEPARTMENTS_FALLBACK[0].id
  );
  const [impactPillars, setImpactPillars] = useState<string[]>(
    user?.impact_pillars?.length ? user.impact_pillars : ['Zero Carbon', 'Zero Exclusion']
  );
  const [availability, setAvailability] = useState(user?.availability || '4-6h/week');
  const [skills, setSkills] = useState<string[]>(
    user?.skills?.length ? user.skills : ['Web Development', 'Climate Action & Carbon Audits']
  );
  const [customSkill, setCustomSkill] = useState('');
  const [bio, setBio] = useState(user?.bio || '');
  const [linkedinUrl, setLinkedinUrl] = useState(user?.linkedin_url || '');
  const [githubUrl, setGithubUrl] = useState(user?.github_url || '');
  const [portfolioUrl, setPortfolioUrl] = useState(user?.portfolio_url || '');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!needsOnboarding) return null;

  const deptList =
    departments && departments.length > 0
      ? departments.map((d) => ({
          id: d.id,
          name: d.name,
          description: d.description || '3ZERO Campus Club operational unit',
        }))
      : CLUB_DEPARTMENTS_FALLBACK;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    const res = await uploadAvatar(file);
    if (res.success && res.url) {
      setAvatarPath(res.url);
    }
    setIsUploadingPhoto(false);
    e.target.value = '';
  };

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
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

  const handleAddCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
      setCustomSkill('');
    }
  };

  const validateStep = (targetStep: number): boolean => {
    setErrorMsg('');
    if (step === 1 && targetStep > 1) {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your full name to personalize your 3ZERO badge.');
        return false;
      }
      if (!studentId.trim()) {
        setErrorMsg('Please enter your ISIMS Student ID / Matricule.');
        return false;
      }
    }
    if (step === 2 && targetStep > 2) {
      if (!studyField.trim()) {
        setErrorMsg('Please select your ISIMS specialty.');
        return false;
      }
    }
    return true;
  };

  const goNext = () => {
    if (validateStep(step + 1)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const goBack = () => {
    setErrorMsg('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (skills.length === 0) {
      setErrorMsg('Please select at least one skill or interest.');
      return;
    }

    setIsSubmitting(true);
    const finalMatricule =
      studentId.trim() || `ISIMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const res = await updateProfileOnboarding({
      fullName: fullName.trim() || user?.full_name,
      studentId: finalMatricule,
      studyField,
      phone,
      skills,
      interestedDepartmentId: departmentId,
      impactPillars,
      availability,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      bio,
      avatarPath,
    });

    setIsSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.error || 'Failed to complete profile. Please try again.');
    }
  };

  const progressPct = (step / STEPS.length) * 100;

  return (
    <Modal isOpen={needsOnboarding} onClose={() => setNeedsOnboarding(false)} maxWidth="2xl">
      <div className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-emerald-900/10 flex flex-col max-h-[92vh]">
        {/* Top Live Passport Header */}
        <div className="bg-gradient-to-br from-[#064e3b] via-[#0b6b4d] to-[#0f766e] p-5 sm:p-6 text-white relative">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <img
                src={getSafeAvatar(avatarPath)}
                alt="Member preview"
                className="w-14 h-14 rounded-2xl object-cover ring-2 ring-white/40 shadow-md shrink-0 bg-white/10"
              />
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-wider text-emerald-100 mb-1">
                  <Sparkles className="w-3 h-3" />
                  <span>3ZERO Digital Passport Setup</span>
                </div>
                <h2 className="font-extrabold text-base sm:text-lg tracking-tight truncate">
                  {fullName.trim() || user?.full_name || 'New ISIMS Member'}
                </h2>
                <p className="text-[11px] text-emerald-100/90 truncate">
                  <span className="font-mono">{studentId || 'ISIMS-ID'}</span> · {studyField}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setNeedsOnboarding(false)}
              className="text-white/70 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors shrink-0"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Step Indicators */}
          <div className="mt-4 grid grid-cols-4 gap-1.5">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const isCurrent = step === s.id;
              const isCompleted = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (s.id < step || validateStep(s.id)) setStep(s.id);
                  }}
                  className={`p-2 rounded-xl text-left transition-all border ${
                    isCurrent
                      ? 'bg-white text-emerald-950 border-white shadow-sm'
                      : isCompleted
                      ? 'bg-white/20 text-white border-white/25 hover:bg-white/25'
                      : 'bg-white/5 text-emerald-100/75 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    {isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    ) : (
                      <span className="text-[10px] font-mono font-bold opacity-75">
                        {s.id}/4
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-bold truncate mt-1">{s.title}</div>
                </button>
              );
            })}
          </div>

          {/* Progress Bar */}
          <div className="mt-3 h-1 w-full bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-300 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto flex-1 flex flex-col gap-4">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: Identity & Photo */}
          {step === 1 && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Step 1 — Identity & Profile Photo</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Personalize your digital member badge and contact details so your team can reach you.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700">Full Name *</label>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Adam Walha"
                      className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
                    />
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700">Student ID / Matricule *</label>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      required
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="e.g. ISIMS-2026-1042"
                      className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700 font-mono"
                    />
                    <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Phone / WhatsApp (Recommended)</label>
                <div className="relative mt-1">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+216 XX XXX XXX"
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700 font-mono"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Photo Upload + 3D Avatar Presets */}
              <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-200/70 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-800">Profile Picture</div>
                  <label
                    htmlFor="onboarding-avatar-file"
                    className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{isUploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
                    <input
                      id="onboarding-avatar-file"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoUpload}
                      disabled={isUploadingPhoto}
                    />
                  </label>
                </div>

                <div className="text-[11px] text-slate-500">Or pick an official 3D Club Avatar:</div>
                <div className="grid grid-cols-6 gap-2">
                  {OFFICIAL_AVATAR_PRESETS.map((preset, idx) => {
                    const selected = avatarPath === preset;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setAvatarPath(preset)}
                        className={`relative rounded-xl overflow-hidden border-2 p-0.5 bg-white transition-all ${
                          selected
                            ? 'border-emerald-600 ring-2 ring-emerald-300 scale-105'
                            : 'border-slate-200 hover:border-emerald-400'
                        }`}
                      >
                        <img
                          src={preset}
                          alt={`Avatar ${idx + 1}`}
                          className="w-full aspect-square object-cover rounded-lg"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Official ISIMS Academic Track */}
          {step === 2 && (
            <div className="flex flex-col gap-3 animate-in fade-in duration-200">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Step 2 — Your ISIMS Academic Specialty</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose your official study cycle and specialty at ISIMS Sfax (Licence, CPI, Ingénieur, Mastère, or Doctorat).
                </p>
              </div>
              <IsimsSpecialtyPicker value={studyField} onChange={setStudyField} />
            </div>
          )}

          {/* STEP 3: Club Department, 3ZERO Pillars & Availability */}
          {step === 3 && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Step 3 — Club Unit & 3ZERO Commitment</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pick the department you want to join, the 3ZERO pillars that inspire you, and your weekly availability.
                </p>
              </div>

              {/* Department Cards */}
              <div>
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-2">
                  <Briefcase className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Preferred Club Department</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {deptList.map((dept) => {
                    const active = departmentId === dept.id;
                    return (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => setDepartmentId(dept.id)}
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
                  3ZERO Impact Pillars You Care About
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
                            ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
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
            </div>
          )}

          {/* STEP 4: Skills, Bio & Social Links */}
          {step === 4 && (
            <div className="flex flex-col gap-4 animate-in fade-in duration-200">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Step 4 — Skills, Motivation & Links</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Highlight your strengths so project leads can match you with the best missions and workshops.
                </p>
              </div>

              {/* Skills Picker */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700">Your Skills & Strengths *</label>
                  <span className="text-[11px] text-emerald-700 font-bold">{skills.length} selected</span>
                </div>
                <div className="flex flex-wrap gap-1.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 max-h-36 overflow-y-auto no-scrollbar">
                  {CLUB_SUGGESTED_SKILLS.map((sk) => {
                    const active = skills.includes(sk);
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => toggleSkill(sk)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                          active
                            ? 'bg-emerald-700 text-white shadow-xs'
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
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomSkill();
                      }
                    }}
                    placeholder="Add custom skill (e.g. Flutter, 3D Blender, Copywriting)"
                    className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSkill}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="text-xs font-bold text-slate-700">Bio & Motivation</label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="What excites you about 3ZERO Club ISIMS and what do you want to build this year?"
                  className="w-full mt-1 p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-700"
                />
              </div>

              {/* Optional Social Links */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                    <Globe className="w-3 h-3 text-sky-600" />
                    <span>LinkedIn</span>
                  </label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full mt-1 px-2.5 py-2 text-[11px] rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                    <Globe className="w-3 h-3 text-slate-700" />
                    <span>GitHub</span>
                  </label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full mt-1 px-2.5 py-2 text-[11px] rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                    <Globe className="w-3 h-3 text-emerald-700" />
                    <span>Portfolio</span>
                  </label>
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full mt-1 px-2.5 py-2 text-[11px] rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between gap-2 pt-3 mt-auto border-t border-slate-100">
            {step > 1 ? (
              <button
                type="button"
                onClick={goBack}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
            ) : (
              <span className="text-[11px] text-slate-400 font-medium">
                Step {step} of {STEPS.length}
              </span>
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={goNext}
                className="px-5 py-2.5 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all"
              >
                <span>Next Step</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm disabled:opacity-50 transition-all"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Saving Passport...' : 'Save & Enter 3ZERO Hub'}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </Modal>
  );
}
