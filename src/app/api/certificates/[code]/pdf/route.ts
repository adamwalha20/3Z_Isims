import { NextRequest, NextResponse } from 'next/server';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { createClient } from '@supabase/supabase-js';

function getSupabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const supabase = getSupabaseServer();
    if (!supabase) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
    }

    const { data: cert, error } = await supabase
      .from('certificates')
      .select('*')
      .eq('verification_code', code)
      .single();

    if (error || !cert) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
    }

    const origin = req.nextUrl.origin || 'https://3-z-isims.vercel.app';
    const verifyUrl = `${origin}/verify/${encodeURIComponent(cert.verification_code)}`;
    const qrBuffer = await QRCode.toBuffer(verifyUrl, {
      width: 180,
      margin: 1,
      color: { dark: '#064e3b', light: '#ffffff' },
    });

    let signatureBuffer: Buffer | null = null;
    if (cert.presenter_signature_data && typeof cert.presenter_signature_data === 'string') {
      const base64Match = cert.presenter_signature_data.match(/^data:image\/(png|jpeg|jpg);base64,(.+)$/);
      if (base64Match) {
        signatureBuffer = Buffer.from(base64Match[2], 'base64');
      }
    }

    const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margin: 0,
        info: {
          Title: `${cert.title} - ${cert.recipient_name}`,
          Author: '3ZERO Club ISIMS Sfax',
          Subject: `Verified Certificate ${cert.verification_code}`,
        },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageW = doc.page.width; // 841.89
      const pageH = doc.page.height; // 595.28

      // Soft warm ivory background
      doc.rect(0, 0, pageW, pageH).fill('#fbfcf9');

      // Deep emerald outer border & gold inner accent frame
      doc.lineWidth(12).strokeColor('#0b6b4d').rect(22, 22, pageW - 44, pageH - 44).stroke();
      doc.lineWidth(1.5).strokeColor('#d97706').rect(36, 36, pageW - 72, pageH - 72).stroke();

      // Top corner badge bar
      doc.rect(36, 36, pageW - 72, 10).fill('#0b6b4d');

      // Club emblem badge
      doc.roundedRect(pageW / 2 - 26, 62, 52, 34, 8).fill('#0b6b4d');
      doc
        .fillColor('#ffffff')
        .font('Helvetica-Bold')
        .fontSize(15)
        .text('3Z', pageW / 2 - 26, 71, { width: 52, align: 'center' });

      // Organization header
      doc
        .fillColor('#0b6b4d')
        .font('Helvetica-Bold')
        .fontSize(11)
        .text('3ZERO CLUB  •  ISIMS SFAX UNIVERSITY CHAPTER', 60, 108, {
          width: pageW - 120,
          align: 'center',
          characterSpacing: 2,
        });

      const categoryLabel =
        cert.category === 'leadership'
          ? 'CERTIFICATE OF LEADERSHIP'
          : cert.category === 'project'
            ? 'CERTIFICATE OF PROJECT COMPLETION'
            : cert.category === 'achievement'
              ? 'CERTIFICATE OF ACHIEVEMENT'
              : 'CERTIFICATE OF PARTICIPATION';

      doc
        .fillColor('#0f172a')
        .font('Helvetica-Bold')
        .fontSize(30)
        .text(categoryLabel, 60, 134, { width: pageW - 120, align: 'center' });

      // Thin divider
      doc.moveTo(pageW / 2 - 110, 178).lineTo(pageW / 2 + 110, 178).lineWidth(1.5).strokeColor('#d97706').stroke();

      doc
        .fillColor('#475569')
        .font('Helvetica')
        .fontSize(13)
        .text('This verified credential is proudly presented to', 60, 194, {
          width: pageW - 120,
          align: 'center',
        });

      // Recipient Name
      doc
        .fillColor('#064e3b')
        .font('Helvetica-Bold')
        .fontSize(34)
        .text(cert.recipient_name, 60, 222, { width: pageW - 120, align: 'center' });

      if (cert.recipient_student_id) {
        doc
          .fillColor('#64748b')
          .font('Helvetica')
          .fontSize(10.5)
          .text(`Student ID: ${cert.recipient_student_id}`, 60, 264, {
            width: pageW - 120,
            align: 'center',
          });
      }

      // Achievement / Session Title
      doc
        .fillColor('#334155')
        .font('Helvetica')
        .fontSize(12.5)
        .text('for active participation and successful completion of', 60, 290, {
          width: pageW - 120,
          align: 'center',
        });

      doc
        .fillColor('#0f172a')
        .font('Helvetica-Bold')
        .fontSize(20)
        .text(cert.title, 90, 314, { width: pageW - 180, align: 'center' });

      if (cert.description) {
        doc
          .fillColor('#475569')
          .font('Helvetica')
          .fontSize(11)
          .text(cert.description, 120, 344, { width: pageW - 240, align: 'center' });
      }

      // Footer section: Date (left), Presenter Signature (center), Verification QR (right)
      const footerY = 415;

      // Left: Issue Date & Status
      const formattedDate = new Date(cert.issued_date || cert.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      doc
        .fillColor('#64748b')
        .font('Helvetica-Bold')
        .fontSize(9)
        .text('DATE ISSUED', 72, footerY + 26, { width: 170, align: 'center' });
      doc
        .fillColor('#0f172a')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text(formattedDate, 72, footerY + 42, { width: 170, align: 'center' });
      doc.moveTo(92, footerY + 62).lineTo(222, footerY + 62).lineWidth(0.8).strokeColor('#cbd5e1').stroke();
      doc
        .fillColor('#64748b')
        .font('Helvetica')
        .fontSize(9.5)
        .text('ISIMS Sfax, Tunisia', 72, footerY + 69, { width: 170, align: 'center' });

      // Center: Presenter Signature
      const sigCenterX = pageW / 2;
      if (signatureBuffer) {
        try {
          doc.image(signatureBuffer, sigCenterX - 85, footerY - 8, {
            fit: [170, 62],
            align: 'center',
            valign: 'center',
          });
        } catch {
          // Ignore malformed signature image
        }
      }
      doc.moveTo(sigCenterX - 105, footerY + 62).lineTo(sigCenterX + 105, footerY + 62).lineWidth(1).strokeColor('#94a3b8').stroke();
      doc
        .fillColor('#0f172a')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text(cert.presenter_name, sigCenterX - 115, footerY + 68, { width: 230, align: 'center' });
      doc
        .fillColor('#0b6b4d')
        .font('Helvetica')
        .fontSize(9.5)
        .text(cert.presenter_role || 'Session Presenter', sigCenterX - 115, footerY + 84, {
          width: 230,
          align: 'center',
        });

      // Right: QR Code Verification Box
      const qrX = pageW - 182;
      doc.roundedRect(qrX - 8, footerY - 12, 108, 114, 8).fill('#ffffff').strokeColor('#e2e8f0').lineWidth(1).stroke();
      doc.image(qrBuffer, qrX + 8, footerY - 4, { width: 76, height: 76 });
      doc
        .fillColor('#064e3b')
        .font('Helvetica-Bold')
        .fontSize(7.5)
        .text('SCAN TO VERIFY', qrX - 8, footerY + 75, { width: 108, align: 'center' });
      doc
        .fillColor('#475569')
        .font('Courier')
        .fontSize(7)
        .text(cert.verification_code, qrX - 8, footerY + 86, { width: 108, align: 'center' });

      doc.end();
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="3ZERO_Certificate_${cert.verification_code}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    console.error('Certificate PDF generation error:', err);
    return NextResponse.json({ error: err?.message || 'Failed to generate PDF' }, { status: 500 });
  }
}
