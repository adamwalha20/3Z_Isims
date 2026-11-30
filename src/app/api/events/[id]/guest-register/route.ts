import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { createClient } from '@supabase/supabase-js';
import { sendTransactionalEmail } from '@/lib/email/resend-service';

function getDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

const isUuid = (val: string) =>
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(val);

function generateGuestTicketCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `3Z-GUEST-${suffix}`;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await context.params;
    const db = getDb();
    if (!db) {
      return NextResponse.json({ success: false, error: 'Database unavailable' }, { status: 500 });
    }

    const ticketCode = req.nextUrl.searchParams.get('ticket');

    let eventInfo: { id: string; title: string; starts_at?: string | null; location?: string | null; description?: string | null } | null = null;
    if (isUuid(eventId)) {
      const { data } = await db
        .from('events')
        .select('id, title, starts_at, location, description')
        .eq('id', eventId)
        .single();
      if (data) eventInfo = data;
    }

    if (ticketCode) {
      const { data: ticket } = await db
        .from('event_guest_tickets')
        .select('*')
        .eq('ticket_code', ticketCode)
        .single();

      if (ticket) {
        const qrDataUrl = await QRCode.toDataURL(`3Z_GUEST:${ticket.ticket_code}`, {
          width: 320,
          margin: 2,
          color: { dark: '#064e3b', light: '#ffffff' },
        });
        return NextResponse.json({
          success: true,
          event: eventInfo || {
            id: ticket.event_id,
            title: ticket.event_title,
            starts_at: ticket.event_date,
            location: ticket.event_location,
          },
          ticket,
          qrDataUrl,
        });
      }
    }

    return NextResponse.json({
      success: true,
      event: eventInfo,
      ticket: null,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Failed to load event' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await context.params;
    const db = getDb();
    if (!db) {
      return NextResponse.json({ success: false, error: 'Database unavailable' }, { status: 500 });
    }

    const body = await req.json();
    const guestName = String(body?.guestName || '').trim();
    const guestEmail = String(body?.guestEmail || '').trim().toLowerCase();
    const guestStudentId = String(body?.guestStudentId || '').trim() || null;
    const guestInstitution = String(body?.guestInstitution || 'ISIMS Sfax').trim();

    if (!guestName || !guestEmail || !guestEmail.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'Please provide your full name and a valid email address.' },
        { status: 400 }
      );
    }

    // Resolve event metadata from DB if UUID, or fallback to query/body
    let eventTitle = String(body?.eventTitle || '').trim() || '3ZERO Club ISIMS Event';
    let eventDate = String(body?.eventDate || '').trim() || null;
    let eventLocation = String(body?.eventLocation || '').trim() || 'ISIMS Sfax Campus';

    if (isUuid(eventId)) {
      const { data: ev } = await db
        .from('events')
        .select('title, starts_at, location')
        .eq('id', eventId)
        .single();
      if (ev) {
        eventTitle = ev.title || eventTitle;
        eventDate = ev.starts_at || eventDate;
        eventLocation = ev.location || eventLocation;
      }
    }

    // Check if this guest already registered for this event
    const { data: existing } = await db
      .from('event_guest_tickets')
      .select('*')
      .eq('event_id', eventId)
      .eq('guest_email', guestEmail)
      .single();

    let ticket = existing;
    if (!ticket) {
      const ticketCode = generateGuestTicketCode();
      const { data: created, error: insertError } = await db
        .from('event_guest_tickets')
        .insert({
          event_id: eventId,
          event_title: eventTitle,
          event_date: eventDate,
          event_location: eventLocation,
          ticket_code: ticketCode,
          guest_name: guestName,
          guest_email: guestEmail,
          guest_student_id: guestStudentId,
          guest_institution: guestInstitution,
        })
        .select('*')
        .single();

      if (insertError || !created) {
        return NextResponse.json(
          { success: false, error: insertError?.message || 'Could not create guest ticket.' },
          { status: 500 }
        );
      }
      ticket = created;
    }

    const qrPayload = `3Z_GUEST:${ticket.ticket_code}`;
    const qrDataUrl = await QRCode.toDataURL(qrPayload, {
      width: 320,
      margin: 2,
      color: { dark: '#064e3b', light: '#ffffff' },
    });

    const origin = req.nextUrl.origin || process.env.NEXT_PUBLIC_APP_URL || 'https://3-z-isims.vercel.app';
    const passUrl = `${origin}/events/${encodeURIComponent(eventId)}/register?ticket=${encodeURIComponent(ticket.ticket_code)}`;

    const formattedDate = eventDate
      ? new Date(eventDate).toLocaleString('en-US', {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : 'Upcoming ISIMS Session';

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #f7f8f6; padding: 24px; border-radius: 16px;">
        <div style="background: #ffffff; border-radius: 14px; overflow: hidden; border: 1px solid #e2e8f0;">
          <div style="background: #0b6b4d; padding: 20px 24px; color: #ffffff;">
            <div style="font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; opacity: 0.85; font-weight: 700;">
              3ZERO Club • ISIMS Sfax
            </div>
            <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 800;">
              Your Guest Entry QR Ticket
            </h1>
          </div>
          <div style="padding: 24px; color: #1e293b; font-size: 14px; line-height: 1.6;">
            <p style="margin-top: 0;">Hi <strong>${ticket.guest_name}</strong>,</p>
            <p>You are officially registered for <strong>${ticket.event_title}</strong>!</p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; margin: 16px 0; font-size: 13px;">
              <div><strong>Event:</strong> ${ticket.event_title}</div>
              <div><strong>When:</strong> ${formattedDate}</div>
              <div><strong>Where:</strong> ${ticket.event_location || 'ISIMS Sfax'}</div>
              <div><strong>Ticket Code:</strong> <span style="font-family: monospace; color: #064e3b; font-weight: 700;">${ticket.ticket_code}</span></div>
            </div>
            <p style="font-size: 13px; color: #475569;">
              Present your QR Ticket at the door for instant check-in by the 3ZERO Club bureau team:
            </p>
            <div style="margin: 20px 0;">
              <a href="${passUrl}" style="display: inline-block; background: #0b6b4d; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 12px 20px; border-radius: 10px;">
                Open My Guest QR Ticket
              </a>
            </div>
            <p style="font-size: 11.5px; color: #64748b; margin-bottom: 0;">
              Tip: Save or screenshot your QR ticket from the link above so it is ready offline at the amphitheater entrance.
            </p>
          </div>
        </div>
      </div>
    `;

    let emailSent = false;
    try {
      const emailRes = await sendTransactionalEmail({
        to: ticket.guest_email,
        recipientUserId: ticket.id,
        subject: `🎟️ Your Guest QR Ticket: ${ticket.event_title} — 3ZERO Club ISIMS`,
        html,
        text: `Hi ${ticket.guest_name}, your Guest Ticket for ${ticket.event_title} is ${ticket.ticket_code}. Open your QR pass here: ${passUrl}`,
        emailType: 'guest_event_ticket',
      });
      emailSent = emailRes.success;
    } catch {
      // Non-blocking
    }

    return NextResponse.json({
      success: true,
      ticket,
      qrDataUrl,
      emailSent,
    });
  } catch (err: any) {
    console.error('Guest registration error:', err);
    return NextResponse.json({ success: false, error: err?.message || 'Registration failed' }, { status: 500 });
  }
}
