'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await resetPassword(email);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 bg-campus-grid">
      <div className="w-full max-w-[400px] flex flex-col gap-5 animate-page-enter">
        <Link
          href="/login"
          className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0b6b4d] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to sign in</span>
        </Link>

        <div className="surface-card p-6 sm:p-7 flex flex-col gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-[-0.02em]">Reset your password</h1>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Enter the email linked to your club account and we&apos;ll send you a reset link.
            </p>
          </div>

          {submitted ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-950 flex flex-col items-center text-center gap-2 animate-card-rise">
              <CheckCircle2 className="w-6 h-6 text-[#0b6b4d]" />
              <span className="text-xs font-bold">Check your inbox</span>
              <p className="text-[11.5px] text-emerald-800 leading-relaxed">
                If an account exists for <strong>{email}</strong>, a password reset link is on its way.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700">Email address</label>
                <div className="relative mt-1.5">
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

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#0b6b4d] text-white font-semibold text-xs hover:bg-[#08543c] transition-all shadow-2xs"
              >
                Send reset link
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
