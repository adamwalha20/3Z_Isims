import * as webpush from 'web-push';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

const isUuid = (val: any): boolean =>
  typeof val === 'string' &&
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(val);

let vapidConfigured = false;

function ensureVapidConfigured(): boolean {
  if (vapidConfigured) return true;
  const publicKey = (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '').trim();
  const privateKey = (process.env.VAPID_PRIVATE_KEY || '').trim();
  const subject = (process.env.VAPID_SUBJECT || 'mailto:adamwalha20@gmail.com').trim();

  if (!publicKey || !privateKey) {
    return false;
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  vapidConfigured = true;
  return true;
}

export interface WebPushPayload {
  userIds: string[];
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

/**
 * Sends real Web Push notifications to all subscribed iPhone/Android/Desktop devices
 * for the given userIds, including their live unread count for the Home Screen icon badge.
 */
export async function sendWebPushToUsers(payload: WebPushPayload): Promise<{ sent: number; failed: number }> {
  const { userIds, title, body, url = '/', tag } = payload;
  if (!userIds || userIds.length === 0) return { sent: 0, failed: 0 };

  if (!ensureVapidConfigured()) {
    return { sent: 0, failed: 0 };
  }

  const validUserIds = Array.from(new Set(userIds.filter(isUuid)));
  if (validUserIds.length === 0) return { sent: 0, failed: 0 };

  const supabase = getSupabaseAdmin();
  const { data: subscriptions, error } = await supabase
    .from('push_subscriptions')
    .select('id, user_id, endpoint, p256dh, auth')
    .in('user_id', validUserIds);

  if (error || !subscriptions || subscriptions.length === 0) {
    return { sent: 0, failed: 0 };
  }

  // Fetch unread notification counts per recipient for the Home Screen red badge
  const { data: unreadRows } = await supabase
    .from('notifications')
    .select('recipient_id')
    .in('recipient_id', validUserIds)
    .eq('is_read', false);

  const badgeCountByUser = new Map<string, number>();
  for (const row of unreadRows || []) {
    badgeCountByUser.set(row.recipient_id, (badgeCountByUser.get(row.recipient_id) || 0) + 1);
  }

  let sent = 0;
  let failed = 0;
  const expiredIds: string[] = [];

  await Promise.all(
    subscriptions.map(async (sub) => {
      const badge = Math.max(1, badgeCountByUser.get(sub.user_id) || 1);
      const message = JSON.stringify({
        title,
        body,
        url,
        tag: tag || `zec-${Date.now()}`,
        badge,
      });

      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          },
          message,
          { TTL: 86400 }
        );
        sent++;
      } catch (err: any) {
        failed++;
        const statusCode = err?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          expiredIds.push(sub.id);
        }
      }
    })
  );

  // Clean up expired device subscriptions
  if (expiredIds.length > 0) {
    await supabase.from('push_subscriptions').delete().in('id', expiredIds);
  }

  return { sent, failed };
}
