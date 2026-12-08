'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import LanguageSwitcher from '@/components/i18n/LanguageSwitcher';
import IsimsSpecialtyPicker from '@/components/shared/IsimsSpecialtyPicker';
import {
  DEFAULT_ISIMS_SPECIALTY,
  CLUB_SUGGESTED_SKILLS,
  IMPACT_PILLARS,
  AVAILABILITY_OPTIONS,
  CLUB_DEPARTMENTS_FALLBACK,
} from '@/lib/constants/isims-specialties';
import {
  Lock,
  Mail,
  User,
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Check,
  Plus,
  Phone,
  Compass,
  Clock,
} from 'lucide-react';

const SIGNUP_STEPS = [
  { id: 1, label: 'Account', icon: User },
  { id: 2, label: 'ISIMS Track', icon: GraduationCap },
  { id: 3, label: 'Club & Skills', icon: Compass },
] as const;

export default function SignUpPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { signUp, signInWithGoogle, isLoading } = useAuth();

  const [step, setStep] = useState<number>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const [studyField, setStudyField] = useState(DEFAULT_ISIMS_SPECIALTY);

  const [departmentId, setDepartmentId] = useState(CLUB_DEPARTMENTS_FALLBACK[0].id);
  const [impactPillars, setImpactPillars] = useState<string[]>(['Zero Carbon', 'Zero Exclusion']);
  const [availability, setAvailability] = useState('4-6h/week');
  const [skills, setSkills] = useState<string[]>(['Web Development', 'Climate Action & Carbon Audits']);
  const [customSkill, setCustomSkill] = useState('');
  const [bio, setBio] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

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

  const handleGoogleSignUp = async () => {
    setErrorMsg('');
    setIsGoogleLoading(true);
    const res = await signInWithGoogle();
    setIsGoogleLoading(false);
    if (!res.success) {
      setErrorMsg(res.error || 'Could not sign in with Google. You can apply with email below.');
    }
  };

  const handleNextStep = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setErrorMsg('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    }
    if (step === 2) {
      if (!studentId.trim()) {
        setErrorMsg('Please enter your ISIMS Student ID / Matricule.');
        return;
      }
      if (!studyField.trim()) {
        setErrorMsg('Please choose your official ISIMS specialty.');
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (skills.length === 0) {
      setErrorMsg('Please select at least one skill or area of interest.');
      return;
    }

    const res = await signUp({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      studentId:
        studentId.trim() || `ISIMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      studyField,
      phone,
      departmentId,
      impactPillars,
      availability,
      skills,
      bio,
    });

    if (!res.success) {
      setErrorMsg(res.error || 'Registration failed. Please check your details.');
    } else {
      setIsSuccess(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 py-10 bg-campus-grid">
      <div className="w-full max-w-xl flex flex-col gap-5 animate-page-enter">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center group">
            <img
              src="/logo.png"
              alt="3ZERO Campus Club ISIMS"
              className="h-9 sm:h-10 w-auto object-contain transition-transform group-hover:scale-[1.02]"
            />
          </Link>
          <LanguageSwitcher variant="header" />
        </div>

        <div className="surface-card p-5 sm:p-7 flex flex-col gap-5">
          {isSuccess ? (
            <div className="flex flex-col items-center text-center py-4 gap-4 animate-card-rise">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-[#0b6b4d] flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold text-slate-900 tracking-[-0.02em]">
                  Application received
                </h2>
                <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                  Thanks for applying, <strong className="text-slate-800">{fullName}</strong>. Our
                  HR officer will review your student ID and notify you as soon as your membership
                  is activated.
                </p>
              </div>

              <div className="w-full p-4 rounded-xl bg-[#f7f8f6] border border-slate-200/80 text-left text-xs flex flex-col gap-2">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-500">Student ID</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {studentId || 'Pending'}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-500">ISIMS Specialty</span>
                  <span className="font-medium text-slate-800 truncate max-w-[240px]">
                    {studyField}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-slate-500">Status</span>
                  <span className="bg-amber-50 text-amber-800 border border-amber-200/70 font-semibold px-2 py-0.5 rounded-md text-[10.5px]">
                    Pending review
                  </span>
                </div>
              </div>

              <button
                onClick={() => router.push('/')}
                className="w-full py-2.5 px-4 rounded-xl bg-[#0b6b4d] text-white font-semibold text-xs hover:bg-[#08543c] transition-all flex items-center justify-center gap-2"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              {/* Header + Guided Stepper */}
              <div className="flex flex-col gap-3">
                <div>
                  <h1 className="text-xl font-bold text-slate-900 tracking-[-0.02em]">
                    {t('auth.signupTitle')}
                  </h1>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Complete each step to create your official 3ZERO Campus Club ISIMS passport.
                  </p>
                </div>

                {/* 3-Step Visual Stepper */}
                <div className="grid grid-cols-3 gap-2">
                  {SIGNUP_STEPS.map((s) => {
                    const Icon = s.icon;
                    const isCurrent = step === s.id;
                    const isDone = step > s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          if (s.id < step) {
                            setErrorMsg('');
                            setStep(s.id);
                          }
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 ${
                          isCurrent
                            ? 'bg-emerald-50 border-[#0b6b4d] text-emerald-950 shadow-2xs'
                            : isDone
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-slate-50 text-slate-400 border-slate-200'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                            isCurrent
                              ? 'bg-[#0b6b4d] text-white'
                              : isDone
                              ? 'bg-white/20 text-white'
                              : 'bg-white text-slate-400'
                          }`}
                        >
                          {isDone ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono opacity-75">Step {s.id}/3</div>
                          <div className="text-[11px] font-bold truncate">{s.label}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-800 text-xs flex items-center gap-2 animate-dropdown">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* STEP 1: Account */}
                {step === 1 && (
                  <div className="flex flex-col gap-3.5 animate-in fade-in duration-200">
                    <button
                      type="button"
                      onClick={handleGoogleSignUp}
                      disabled={isGoogleLoading}
                      className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 active:scale-[0.99] border border-slate-200/90 text-slate-700 font-semibold text-xs transition-all flex items-center justify-center gap-2.5 shadow-2xs cursor-pointer touch-manipulation disabled:opacity-50"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>{isGoogleLoading ? 'Connecting...' : 'Sign up with Google'}</span>
                    </button>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-px bg-slate-200/80" />
                      <span className="text-[11px] font-medium text-slate-400">
                        or apply with email
                      </span>
                      <div className="flex-1 h-px bg-slate-200/80" />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700">Full name *</label>
                      <div className="relative mt-1">
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Aziz Ben Salah"
                          className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
                        />
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700">
                        Email address *
                      </label>
                      <div className="relative mt-1">
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="student@isims.u-sfax.tn"
                          className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
                        />
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-700">Password *</label>
                        <div className="relative mt-1">
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min. 6 characters"
                            className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
                          />
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-700">
                          Confirm password *
                        </label>
                        <div className="relative mt-1">
                          <input
                            type="password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Repeat password"
                            className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
                          />
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: ISIMS Academic Profile */}
                {step === 2 && (
                  <div className="flex flex-col gap-3.5 animate-in fade-in duration-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-700">
                          Student ID / Matricule *
                        </label>
                        <div className="relative mt-1">
                          <input
                            type="text"
                            required
                            value={studentId}
                            onChange={(e) => setStudentId(e.target.value)}
                            placeholder="ISIMS-2026-XXXX"
                            className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d] font-mono"
                          />
                          <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-700">
                          Phone / WhatsApp
                        </label>
                        <div className="relative mt-1">
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+216 XX XXX XXX"
                            className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d] font-mono"
                          />
                          <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                    </div>

                    <IsimsSpecialtyPicker value={studyField} onChange={setStudyField} />
                  </div>
                )}

                {/* STEP 3: Club Unit, Pillars, Availability & Skills */}
                {step === 3 && (
                  <div className="flex flex-col gap-4 animate-in fade-in duration-200">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                        Preferred club unit *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {CLUB_DEPARTMENTS_FALLBACK.map((dept) => {
                          const active = departmentId === dept.id;
                          return (
                            <button
                              key={dept.id}
                              type="button"
                              onClick={() => setDepartmentId(dept.id)}
                              className={`p-2.5 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                                active
                                  ? 'bg-emerald-50 border-[#0b6b4d] ring-1 ring-emerald-500/30'
                                  : 'bg-white border-slate-200 hover:border-emerald-300'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900">{dept.name}</div>
                                <div className="text-[10.5px] text-slate-500 mt-0.5">
                                  {dept.description}
                                </div>
                              </div>
                              <div
                                className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                                  active ? 'bg-[#0b6b4d] text-white' : 'border border-slate-300'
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
                      <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                        3ZERO Pillars
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {IMPACT_PILLARS.map((p) => {
                          const active = impactPillars.includes(p.id);
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => togglePillar(p.id)}
                              className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                                active ? p.activeColor : p.color
                              }`}
                            >
                              {active && <Check className="w-3 h-3 shrink-0" />}
                              <span className="truncate">{p.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Availability */}
                    <div>
                      <label className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#0b6b4d]" />
                        <span>Weekly availability</span>
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {AVAILABILITY_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setAvailability(opt.id)}
                            className={`px-3 py-2 rounded-xl border text-left text-[11px] font-semibold transition-all ${
                              availability === opt.id
                                ? 'bg-[#0b6b4d] text-white border-[#0b6b4d]'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Skills */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Skills & interests *
                        </label>
                        <span className="text-[11px] text-[#0b6b4d] font-semibold tabular-nums">
                          {skills.length} selected
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-[#f7f8f6] border border-slate-200/80 max-h-32 overflow-y-auto no-scrollbar">
                        {CLUB_SUGGESTED_SKILLS.map((sk) => {
                          const active = skills.includes(sk);
                          return (
                            <button
                              key={sk}
                              type="button"
                              onClick={() => toggleSkill(sk)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                                active
                                  ? 'bg-[#0b6b4d] text-white'
                                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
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
                          placeholder="Add another skill..."
                          className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d]"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomSkill}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700">
                        Short motivation (optional)
                      </label>
                      <textarea
                        rows={2}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Why do you want to join 3ZERO Campus Club ISIMS?"
                        className="w-full mt-1 p-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d]"
                      />
                    </div>
                  </div>
                )}

                {/* Navigation Row */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg('');
                        setStep((s) => Math.max(1, s - 1));
                      }}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400">Step {step} of 3</span>
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="px-5 py-2.5 rounded-xl bg-[#0b6b4d] text-white font-semibold text-xs hover:bg-[#08543c] transition-all flex items-center gap-1.5 shadow-2xs"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isLoading || isGoogleLoading}
                      className="px-5 py-2.5 rounded-xl bg-[#0b6b4d] text-white font-semibold text-xs hover:bg-[#08543c] transition-all flex items-center gap-2 shadow-2xs disabled:opacity-50"
                    >
                      <span>{isLoading ? t('auth.signingUp') : t('auth.signUpButton')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </form>

              <div className="flex items-center justify-center gap-1.5 pt-3 border-t border-slate-100 text-xs text-slate-600">
                <span>{t('auth.haveAccount')}</span>
                <Link href="/login" className="font-semibold text-[#0b6b4d] hover:underline">
                  {t('nav.signIn')}
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
