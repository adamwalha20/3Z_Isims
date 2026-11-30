'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import LanguageSwitcher from '@/components/i18n/LanguageSwitcher';
import {
  Lock,
  Mail,
  User,
  GraduationCap,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Check,
  Plus,
} from 'lucide-react';

const SUGGESTED_SKILLS = [
  'Web Development',
  'UI/UX Design',
  'Sustainability & Audits',
  'Event Organization',
  'Social Media & Content',
  'Photography & Video',
  'Sponsorships & Finance',
  'IoT & Hardware',
  'Community Outreach',
  'Public Speaking',
];

export default function SignUpPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { signUp, signInWithGoogle, isLoading } = useAuth();

  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [studyField, setStudyField] = useState('L2 DSI — Software Development');
  const [departmentId, setDepartmentId] = useState('099d1db2-5d20-49c6-91d0-9fc8a9c715a4');
  const [skills, setSkills] = useState<string[]>(['Sustainability & Audits']);
  const [customSkill, setCustomSkill] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const toggleSkill = (skill: string) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter((s) => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (customSkill.trim() && !skills.includes(customSkill.trim())) {
      setSkills([...skills, customSkill.trim()]);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (skills.length === 0) {
      setErrorMsg('Please select at least one area of interest.');
      return;
    }

    const res = await signUp({
      fullName,
      email,
      password,
      studentId: studentId.trim() || `ISIMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      studyField,
      departmentId,
      skills,
    });

    if (!res.success) {
      setErrorMsg(res.error || 'Registration failed. Please check your details.');
    } else {
      setIsSuccess(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 py-10 bg-campus-grid">
      <div className="w-full max-w-lg flex flex-col gap-5 animate-page-enter">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-[#0b6b4d] text-white flex items-center justify-center font-bold text-xs shadow-xs transition-transform group-hover:scale-105">
              3Z
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm text-slate-900 tracking-tight leading-none">3ZERO Club</span>
              <span className="text-[10.5px] text-slate-500 mt-0.5">ISIMS Sfax</span>
            </div>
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
                <h2 className="text-xl font-bold text-slate-900 tracking-[-0.02em]">Application received</h2>
                <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                  Thanks for applying, <strong className="text-slate-800">{fullName}</strong>. Our HR officer will review your student ID and notify you as soon as your membership is activated.
                </p>
              </div>

              <div className="w-full p-4 rounded-xl bg-[#f7f8f6] border border-slate-200/80 text-left text-xs flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Student ID</span>
                  <span className="font-mono font-semibold text-slate-800">{studentId || 'Pending'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Field of study</span>
                  <span className="font-medium text-slate-800 truncate max-w-[200px]">{studyField}</span>
                </div>
                <div className="flex justify-between items-center">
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
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-[-0.02em]">{t('auth.signupTitle')}</h1>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Tell us your field of study and preferred unit so we can connect you with the right team at ISIMS.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-800 text-xs flex items-center gap-2 animate-dropdown">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignUp}
                disabled={isLoading || isGoogleLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-700 font-semibold text-xs transition-all flex items-center justify-center gap-2.5 shadow-2xs disabled:opacity-50"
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
                <span className="text-[11px] font-medium text-slate-400">or apply with email</span>
                <div className="flex-1 h-px bg-slate-200/80" />
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Full name *</label>
                    <div className="relative mt-1">
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Aziz Ben Salah"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
                      />
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700">Student ID *</label>
                    <div className="relative mt-1">
                      <input
                        type="text"
                        required
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="ISIMS-2025-XXXX"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d] font-mono"
                      />
                      <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700">Email address *</label>
                  <div className="relative mt-1">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@isims.u-sfax.tn"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Field of study</label>
                    <select
                      value={studyField}
                      onChange={(e) => setStudyField(e.target.value)}
                      className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d] bg-white"
                    >
                      <option value="L1 Computer Science & Multimedia">L1 CS & Multimedia</option>
                      <option value="L2 DSI — Software Development">L2 DSI (Software Dev)</option>
                      <option value="L2 SEM — Embedded Systems & IoT">L2 SEM (Embedded IoT)</option>
                      <option value="L3 Multimedia & 3D Design">L3 Multimedia & 3D</option>
                      <option value="Master Climate Tech & Green AI">Master Computer Science</option>
                      <option value="Engineering & Applied Sciences">Engineering & Applied Sciences</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700">Preferred unit *</label>
                    <select
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                      className="w-full mt-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#0b6b4d] bg-white"
                    >
                      <option value="099d1db2-5d20-49c6-91d0-9fc8a9c715a4">Training & Innovation</option>
                      <option value="3ffc2c42-b04d-4c83-a764-a1bcbac793d1">Communications & Media</option>
                      <option value="b63e6baf-df40-4599-b917-e6527ba69814">Events & Logistics</option>
                      <option value="72856269-e382-42e1-8526-7d9dd3ccd3e8">Partnerships & Sponsorships</option>
                      <option value="3dd6e459-84ef-42c7-9ba8-7a817a4f98fc">General Secretariat</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-700">Skills & interests *</label>
                    <span className="text-[11px] text-[#0b6b4d] font-semibold tabular-nums">{skills.length} selected</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-[#f7f8f6] border border-slate-200/80 max-h-36 overflow-y-auto no-scrollbar">
                    {SUGGESTED_SKILLS.map((sk) => {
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Password *</label>
                    <div className="relative mt-1">
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700">Confirm password *</label>
                    <div className="relative mt-1">
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d]"
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || isGoogleLoading}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0b6b4d] text-white font-semibold text-xs hover:bg-[#08543c] transition-all flex items-center justify-center gap-2 shadow-2xs disabled:opacity-50 mt-1"
                >
                  <span>{isLoading ? t('auth.signingUp') : t('auth.signUpButton')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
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
