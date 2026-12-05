import { Resend } from 'resend';
import nodemailer, { Transporter } from 'nodemailer';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export interface SendEmailOptions {
  to: string;
  recipientUserId: string;
  subject: string;
  html: string;
  text?: string;
  meetingId?: string | null;
  reminderId?: string | null;
  emailType?: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  status: 'sent' | 'delivered' | 'failed' | 'simulated';
  error?: string;
}

let resendClient: Resend | null = null;
let smtpTransporter: Transporter | null = null;

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

function getSmtpConfig() {
  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || '').trim();
  // Google App Passwords are often pasted with spaces (e.g. "abcd efgh ijkl mnop")
  const pass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  if (!user || !pass) return null;

  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || '465');
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;

  return { user, pass, host, port, secure };
}

function getSmtpTransporter(): { transporter: Transporter; user: string } | null {
  const cfg = getSmtpConfig();
  if (!cfg) return null;
  if (!smtpTransporter) {
    smtpTransporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
    });
  }
  return { transporter: smtpTransporter, user: cfg.user };
}

const isUuid = (val: any): boolean =>
  typeof val === 'string' &&
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(val);

export async function sendTransactionalEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const { to, recipientUserId, subject, html, text, meetingId, reminderId, emailType = 'meeting_reminder' } = options;

  const smtp = getSmtpTransporter();
  const resend = getResendClient();
  const replyTo = process.env.EMAIL_REPLY_TO || smtp?.user || 'notifications@zec-isims.org';

  let result: SendEmailResult;

  if (smtp) {
    // Primary: Gmail / Custom SMTP (sends to ANY member email without requiring a paid domain)
    const fromHeader = process.env.SMTP_FROM || `3ZERO Club ISIMS <${smtp.user}>`;
    try {
      const info = await smtp.transporter.sendMail({
        from: fromHeader,
        to,
        replyTo,
        subject,
        html,
        text,
      });
      result = {
        success: true,
        status: 'sent',
        messageId: info.messageId || `smtp_${Date.now()}`,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown SMTP dispatch error';
      result = {
        success: false,
        status: 'failed',
        error: msg,
      };
    }
  } else if (resend) {
    // Secondary: Resend API (requires verified domain to send to external recipients)
    const fromEmail = process.env.EMAIL_FROM || '3ZERO Club ISIMS <onboarding@resend.dev>';
    try {
      const response = await resend.emails.send({
        from: fromEmail,
        to,
        replyTo,
        subject,
        html,
        text,
      });

      if (response.error) {
        result = {
          success: false,
          status: 'failed',
          error: response.error.message || 'Resend provider error',
        };
      } else {
        result = {
          success: true,
          status: 'sent',
          messageId: response.data?.id || `resend_${Date.now()}`,
        };
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown email dispatch error';
      result = {
        success: false,
        status: 'failed',
        error: msg,
      };
    }
  } else {
    // Simulated Mode: Neither SMTP nor RESEND_API_KEY configured
    console.warn(`[ZEC Email Engine] Neither SMTP nor RESEND_API_KEY configured. Simulating delivery to ${to} (${subject}).`);
    result = {
      success: true,
      status: 'simulated',
      messageId: `sim_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    };
  }

  // Persist delivery log to Supabase
  try {
    const supabase = getSupabaseAdmin();
    if (supabase && isUuid(recipientUserId)) {
      await supabase.from('email_delivery_logs').insert({
        recipient_user_id: recipientUserId,
        meeting_id: isUuid(meetingId) ? meetingId : null,
        reminder_id: isUuid(reminderId) ? reminderId : null,
        email_type: emailType,
        recipient_email: to,
        subject,
        provider_message_id: result.messageId || null,
        delivery_status: result.status,
        error_message: result.error || null,
        sent_at: new Date().toISOString(),
      });
    }
  } catch (logErr) {
    console.error('[ZEC Email Engine] Failed to record email delivery log:', logErr);
  }

  return result;
}
