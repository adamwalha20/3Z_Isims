'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/context';
import LanguageSwitcher from '@/components/i18n/LanguageSwitcher';
import { Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { t } = useTranslation();
  const { signIn, signInWithGoogle, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ua = window.navigator.userAgent || '';
    if (/FBAN|FBAV|Instagram|Messenger|WhatsApp|Line|Snapchat|TikTok/i.test(ua)) {
      setIsInAppBrowser(true);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const res = await signIn(email, password);
    if (!res.success) {
      setErrorMsg(res.error || t('auth.invalidCredentials'));
    } else {
      window.location.href = '/';
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setIsGoogleLoading(true);
    const res = await signInWithGoogle();
    setIsGoogleLoading(false);
    if (!res.success) {
      setErrorMsg(res.error || 'Could not start Google sign-in. Please use your email and password.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 bg-campus-grid">
      <div className="w-full max-w-[400px] flex flex-col gap-5 animate-page-enter">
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

        <div className="surface-card p-6 sm:p-7 flex flex-col gap-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-[-0.02em]">{t('auth.welcomeBack')}</h1>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t('auth.loginSubtitle')}</p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-800 text-xs flex items-start gap-2 animate-dropdown">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <div className="flex flex-col gap-0.5">
                <span className="font-semibold">{t('common.error')}</span>
                <span>{errorMsg}</span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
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
            <span>{isGoogleLoading ? t('common.loading') : 'Continue with Google'}</span>
          </button>

          {isInAppBrowser && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed">
              Google blocks sign-in inside Messenger/Instagram browsers. Tap <strong>Open in Safari / Chrome</strong> or sign in with your email &amp; password below.
            </div>
          )}

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200/80" />
            <span className="text-[11px] font-medium text-slate-400">{t('common.or')}</span>
            <div className="flex-1 h-px bg-slate-200/80" />
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700">{t('auth.email')}</label>
              <div className="relative mt-1.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.emailPlaceholder')}
                  className="w-full ps-9 pe-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d] transition-all dir-ltr"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">{t('auth.password')}</label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] font-semibold text-[#0b6b4d] hover:underline"
                >
                  {t('auth.forgotPassword')}
                </Link>
              </div>
              <div className="relative mt-1.5">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full ps-9 pe-3 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-[#0b6b4d] transition-all dir-ltr"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0b6b4d] text-white font-semibold text-xs hover:bg-[#08543c] transition-all flex items-center justify-center gap-2 shadow-2xs disabled:opacity-50 mt-0.5"
            >
              <span>{isLoading ? t('auth.signingIn') : t('auth.signInButton')}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </form>

          <div className="flex items-center justify-center gap-1.5 pt-3 border-t border-slate-100 text-xs text-slate-600">
            <span>{t('auth.noAccount')}</span>
            <Link href="/signup" className="font-semibold text-[#0b6b4d] hover:underline">
              Apply to join
            </Link>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-400">
          3ZERO Club · Institut Supérieur d&apos;Informatique et de Multimédia de Sfax
        </p>
      </div>
    </div>
  );
}
