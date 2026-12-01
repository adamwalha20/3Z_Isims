import { NextRequest, NextResponse } from 'next/server';
import { sendTransactionalEmail } from '@/lib/email/resend-service';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { isSuperAdminEmail } from '@/lib/constants/auth';

interface CertNotifyItem {
  verification_code: string;
  recipient_id?: string | null;
  recipient_name: string;
  recipient_email?: string | null;
  title: string;
  presenter_name: string;
  issued_date?: string;
}

function buildLinkedInUrl(cert: CertNotifyItem, verifyUrl: string): string {
  const date = cert.issued_date ? new Date(cert.issued_date) : new Date();
  const year = isNaN(date.getTime()) ? new Date().getFullYear() : date.getFullYear();
  const month = isNaN(date.getTime()) ? new Date().getMonth() + 1 : date.getMonth() + 1;
  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: cert.title,
    organizationName: '3ZERO Club ISIMS Sfax',
    issueYear: String(year),
    issueMonth: String(month),
    certUrl: verifyUrl,
    certId: cert.verification_code,
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

export async function POST(req: NextRequest) {
  try {
    const supabaseAuth = await createClient();
    if (!supabaseAuth) {
      return NextResponse.json({ success: false, error: 'Database unavailable' }, { status: 500 });
    }
    const {
      data: { user },
    } = await supabaseAuth.auth.getUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { data: isAuth } = await supabaseAuth.rpc('is_bureau_or_admin', { user_uuid: user.id });
    if (!isAuth && !isSuperAdminEmail(user.email)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Only bureau officers and administrators can dispatch certificates.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const items: CertNotifyItem[] = Array.isArray(body?.certificates) ? body.certificates : [];
    if (items.length === 0) {
      return NextResponse.json({ success: true, sentCount: 0, skippedCount: 0 });
    }

    const origin = req.nextUrl.origin || process.env.NEXT_PUBLIC_APP_URL || 'https://3-z-isims.vercel.app';

    // Lookup recipient emails from profiles for any item with recipient_id
    const recipientIds = Array.from(
      new Set(items.map((i) => i.recipient_id).filter((id): id is string => Boolean(id)))
    );

    const emailByUserId = new Map<string, string>();
    if (recipientIds.length > 0) {
      const db = getSupabaseAdmin() || supabaseAuth;
      const { data: profiles } = await db
        .from('profiles')
        .select('id, email')
        .in('id', recipientIds);
      (profiles || []).forEach((p: any) => {
        if (p?.id && p?.email) emailByUserId.set(p.id, p.email);
      });
    }

    let sentCount = 0;
    let skippedCount = 0;

    for (const cert of items) {
      const targetEmail =
        cert.recipient_email?.trim() ||
        (cert.recipient_id ? emailByUserId.get(cert.recipient_id) : undefined);

      if (!targetEmail || !targetEmail.includes('@')) {
        skippedCount++;
        continue;
      }

      const verifyUrl = `${origin}/verify/${encodeURIComponent(cert.verification_code)}`;
      const pdfUrl = `${origin}/api/certificates/${encodeURIComponent(cert.verification_code)}/pdf`;
      const linkedInUrl = buildLinkedInUrl(cert, verifyUrl);

      const html = `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #f7f8f6; padding: 24px; border-radius: 16px;">
          <div style="background: #ffffff; border-radius: 14px; overflow: hidden; border: 1px solid #e2e8f0;">
            <div style="background: #0b6b4d; padding: 22px 24px; color: #ffffff;">
              <div style="font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; opacity: 0.85; font-weight: 700;">
                3ZERO Club • ISIMS Sfax
              </div>
              <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 800;">
                Your Verified Certificate Is Ready
              </h1>
            </div>
            <div style="padding: 24px; color: #1e293b; font-size: 14px; line-height: 1.6;">
              <p style="margin-top: 0;">Hi <strong>${cert.recipient_name}</strong>,</p>
              <p>
                Congratulations! Your official verified certificate for <strong>${cert.title}</strong>
                (signed by <strong>${cert.presenter_name}</strong>) has been issued.
              </p>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 16px; margin: 16px 0; font-size: 12px; color: #475569;">
                Verification ID: <strong style="font-family: monospace; color: #064e3b;">${cert.verification_code}</strong>
              </div>
              <div style="margin: 22px 0; display: flex; flex-wrap: wrap; gap: 10px;">
                <a href="${pdfUrl}" style="display: inline-block; background: #0b6b4d; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 11px 18px; border-radius: 10px;">
                  Download Official PDF
                </a>
                <a href="${linkedInUrl}" style="display: inline-block; background: #0a66c2; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 11px 18px; border-radius: 10px;">
                  Add to LinkedIn
                </a>
                <a href="${verifyUrl}" style="display: inline-block; background: #f1f5f9; color: #0f172a; text-decoration: none; font-weight: 600; font-size: 13px; padding: 11px 16px; border-radius: 10px;">
                  Public Verification Link
                </a>
              </div>
              <p style="font-size: 12px; color: #64748b; margin-bottom: 0;">
                You can attach this credential directly to your CV or LinkedIn profile. Anyone scanning the QR code on the PDF can verify its authenticity instantly.
              </p>
            </div>
          </div>
        </div>
      `;

      const res = await sendTransactionalEmail({
        to: targetEmail,
        recipientUserId: cert.recipient_id || user.id,
        subject: `🎓 Your Verified Certificate: ${cert.title} — 3ZERO Club ISIMS`,
        html,
        text: `Hi ${cert.recipient_name}, your verified certificate for ${cert.title} (${cert.verification_code}) is ready. Download PDF: ${pdfUrl} | Verify: ${verifyUrl}`,
        emailType: 'certificate_issued',
      });

      if (res.success) sentCount++;
      else skippedCount++;
    }

    return NextResponse.json({ success: true, sentCount, skippedCount });
  } catch (err: any) {
    console.error('Certificate notify error:', err);
    return NextResponse.json({ success: false, error: err?.message || 'Failed to send certificate emails' }, { status: 500 });
  }
}
