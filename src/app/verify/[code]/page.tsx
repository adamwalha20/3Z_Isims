import React, { Suspense } from 'react';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import { ShieldCheck, ShieldAlert, Download, Calendar, User, Award, ArrowLeft } from 'lucide-react';

async function getCertificate(code: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const supabase = createClient(url, key);
  const { data } = await supabase
    .from('certificates')
    .select('*')
    .eq('verification_code', code)
    .single();
  return data;
}

export default function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f8f6] flex items-center justify-center p-4 text-xs text-slate-500">
          Verifying credential...
        </div>
      }
    >
      <VerifyCertificateContent params={params} />
    </Suspense>
  );
}

async function VerifyCertificateContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const cert = await getCertificate(decodeURIComponent(code));

  if (!cert) {
    return (
      <div className="min-h-screen bg-[#f7f8f6] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-7 text-center shadow-sm flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Certificate Not Found</h1>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              No official credential matches verification code <span className="font-mono font-semibold text-slate-700">{code}</span>.
            </p>
          </div>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to 3ZERO Hub</span>
          </Link>
        </div>
      </div>
    );
  }

  const isActive = cert.status === 'active';
  const issuedDateObj = new Date(cert.issued_date || cert.created_at);
  const issuedDate = issuedDateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://3-z-isims.vercel.app';
  const verifyUrl = `${baseUrl}/verify/${encodeURIComponent(cert.verification_code)}`;
  const linkedInParams = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: cert.title,
    organizationName: '3ZERO Club ISIMS Sfax',
    issueYear: String(isNaN(issuedDateObj.getTime()) ? 2026 : issuedDateObj.getFullYear()),
    issueMonth: String(isNaN(issuedDateObj.getTime()) ? 1 : issuedDateObj.getMonth() + 1),
    certUrl: verifyUrl,
    certId: cert.verification_code,
  });
  const linkedInUrl = `https://www.linkedin.com/profile/add?${linkedInParams.toString()}`;

  return (
    <div className="min-h-screen bg-[#f7f8f6] py-8 sm:py-12 px-4 flex flex-col items-center justify-center">
      <div className="max-w-2xl w-full flex flex-col gap-4">
        {/* Top Brand Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0b6b4d] text-white flex items-center justify-center font-bold text-xs">
              3Z
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">3ZERO Club ISIMS Sfax</p>
              <p className="text-[11px] text-slate-500">Official Credential Verification</p>
            </div>
          </div>
          <Link
            href="/certificates"
            className="text-xs font-semibold text-[#0b6b4d] hover:underline flex items-center gap-1"
          >
            <span>Open Portal</span>
          </Link>
        </div>

        {/* Verification Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div
            className={`px-6 py-4 flex items-center justify-between gap-3 flex-wrap border-b ${
              isActive
                ? 'bg-emerald-50/70 border-emerald-200/70 text-emerald-950'
                : 'bg-rose-50/70 border-rose-200/70 text-rose-950'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isActive ? (
                <ShieldCheck className="w-5 h-5 text-[#0b6b4d]" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-rose-600" />
              )}
              <div>
                <h1 className="text-sm font-bold">
                  {isActive ? 'Authentic Verified Certificate' : 'Certificate Revoked'}
                </h1>
                <p className="text-[11px] opacity-80 font-mono">{cert.verification_code}</p>
              </div>
            </div>

            {isActive && (
              <div className="flex items-center gap-2 flex-wrap">
                <a
                  href={linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-[#0a66c2] hover:bg-[#004182] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                  <span>Add to LinkedIn</span>
                </a>
                <a
                  href={`/api/certificates/${encodeURIComponent(cert.verification_code)}/pdf`}
                  className="px-3.5 py-2 rounded-xl bg-[#0b6b4d] hover:bg-[#08543c] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Official PDF</span>
                </a>
              </div>
            )}
          </div>

          <div className="p-6 sm:p-8 flex flex-col gap-6">
            <div className="text-center flex flex-col items-center gap-1.5 pb-5 border-b border-slate-100">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[10.5px] font-semibold uppercase tracking-wider">
                {cert.category}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">{cert.title}</h2>
              {cert.description && (
                <p className="text-xs text-slate-500 max-w-lg leading-relaxed mt-1">{cert.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex items-start gap-3">
                <User className="w-4 h-4 text-[#0b6b4d] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10.5px] uppercase tracking-wider font-semibold text-slate-400">Awarded To</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{cert.recipient_name}</p>
                  {cert.recipient_student_id && (
                    <p className="text-[11px] font-mono text-slate-500 mt-0.5">{cert.recipient_student_id}</p>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#f7f8f6] border border-slate-200/70 flex items-start gap-3">
                <Calendar className="w-4 h-4 text-[#0b6b4d] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10.5px] uppercase tracking-wider font-semibold text-slate-400">Issued On</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{issuedDate}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">ISIMS Sfax, Tunisia</p>
                </div>
              </div>
            </div>

            {/* Presenter Signature Box */}
            <div className="p-5 rounded-xl bg-[#fbfcf9] border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-700 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10.5px] uppercase tracking-wider font-semibold text-slate-400">
                    Signed & Presented By
                  </p>
                  <p className="text-sm font-bold text-slate-900">{cert.presenter_name}</p>
                  <p className="text-xs text-slate-500">{cert.presenter_role}</p>
                </div>
              </div>

              {cert.presenter_signature_data && (
                <div className="bg-white px-4 py-2 rounded-xl border border-slate-200/80">
                  <img
                    src={cert.presenter_signature_data}
                    alt={`Signature of ${cert.presenter_name}`}
                    className="h-14 max-w-[180px] object-contain"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
