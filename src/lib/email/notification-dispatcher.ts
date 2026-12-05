import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { sendTransactionalEmail } from '@/lib/email/resend-service';
import { sendWebPushToUsers } from '@/lib/push/web-push-service';
import {
  generateTaskEmailHtml,
  generateEventEmailHtml,
  generateAnnouncementEmailHtml,
  generateMeetingEmailHtml,
} from '@/lib/email/email-templates';

const isUuid = (val: any): boolean =>
  typeof val === 'string' &&
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(val);

const DEFAULT_APP_URL = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || 'https://3-z-isims.vercel.app';

// -------------------------------------------------------------
// 1. Task Assignment Notification
// -------------------------------------------------------------
export interface TaskAssignmentParams {
  taskId: string;
  taskTitle: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueAt?: string | null;
  assigneeUserIds: string[];
  assignedByName?: string;
  isUrgent?: boolean;
  appUrl?: string;
}

export async function dispatchTaskAssignmentNotification(params: TaskAssignmentParams) {
  const {
    taskId,
    taskTitle,
    description,
    priority = 'medium',
    dueAt,
    assigneeUserIds,
    assignedByName = 'Bureau Exécutif',
    isUrgent,
    appUrl = DEFAULT_APP_URL,
  } = params;

  if (!assigneeUserIds || assigneeUserIds.length === 0) return { dispatched: 0, inAppCreated: 0 };

  const supabase = getSupabaseAdmin();
  const validUserIds = assigneeUserIds.filter(isUuid);
  if (validUserIds.length === 0) return { dispatched: 0, inAppCreated: 0 };

  const shouldSendEmail = isUrgent === true || priority === 'urgent';

  // Always create in-app notifications for all assignees
  const notifRows = validUserIds.map((uid) => ({
    recipient_id: uid,
    type: shouldSendEmail ? 'task_urgent' : 'task_assigned',
    title: shouldSendEmail ? `Urgent Task: ${taskTitle}` : `New Task: ${taskTitle}`,
    body: `${assignedByName} assigned you "${taskTitle}" (${priority} priority).`,
    target_type: 'task',
    target_id: isUuid(taskId) ? taskId : null,
  }));

  let inAppCreated = 0;
  try {
    const { error: notifErr } = await supabase.from('notifications').insert(notifRows);
    if (!notifErr) inAppCreated = notifRows.length;
  } catch (e) {
    console.warn('[Task Notification] Failed to insert in-app notifications:', e);
  }

  // Always send Web Push to subscribed phones (Home Screen & Lock Screen alert + red badge)
  await sendWebPushToUsers({
    userIds: validUserIds,
    title: shouldSendEmail ? `🔥 Urgent Task: ${taskTitle}` : `New Task: ${taskTitle}`,
    body: `${assignedByName} assigned you "${taskTitle}" (${priority} priority).`,
    url: '/tasks',
    tag: `task-assigned-${taskId}`,
  }).catch(() => {});

  // Only send transactional emails when the task is URGENT (avoid email spam)
  if (!shouldSendEmail) {
    return { dispatched: 0, inAppCreated, emailSkippedReason: 'non_urgent_in_app_only' };
  }

  // Fetch recipients for urgent email alert
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, email')
    .in('id', validUserIds);

  if (!profiles || profiles.length === 0) return { dispatched: 0, inAppCreated };

  // Fetch preferences
  const { data: prefsList } = await supabase
    .from('email_preferences')
    .select('user_id, task_emails_enabled')
    .in('user_id', validUserIds);

  const prefsMap = new Map((prefsList || []).map((p) => [p.user_id, p.task_emails_enabled]));

  let dispatched = 0;
  for (const profile of profiles) {
    if (!profile.email) continue;
    if (prefsMap.get(profile.id) === false) {
      continue;
    }

    const emailData = generateTaskEmailHtml({
      recipientName: profile.full_name || 'Membre ZEC',
      taskTitle,
      taskId,
      status: 'todo',
      priority,
      dueAt,
      assignedByName,
      notes: description,
      eventType: 'assigned',
      appUrl,
    });

    await sendTransactionalEmail({
      to: profile.email,
      recipientUserId: profile.id,
      subject: `[URGENT] ${emailData.subject}`,
      html: emailData.html,
      text: emailData.text,
      emailType: 'task_assignment_urgent',
    });
    dispatched++;
  }

  return { dispatched, inAppCreated };
}

// -------------------------------------------------------------
// 2. Task Verification / Rejection Notification (In-App by default; email only if urgent)
// -------------------------------------------------------------
export interface TaskVerificationParams {
  taskId: string;
  taskTitle: string;
  assigneeId: string;
  approved: boolean;
  points?: number;
  reviewerName?: string;
  feedback?: string;
  isUrgent?: boolean;
  appUrl?: string;
}

export async function dispatchTaskVerificationNotification(params: TaskVerificationParams) {
  const {
    taskId,
    taskTitle,
    assigneeId,
    approved,
    points = 10,
    reviewerName = 'Bureau Exécutif',
    feedback,
    isUrgent = false,
    appUrl = DEFAULT_APP_URL,
  } = params;

  if (!isUuid(assigneeId)) return { dispatched: 0 };

  // Always send phone Web Push for approval / revision feedback
  await sendWebPushToUsers({
    userIds: [assigneeId],
    title: approved ? `✅ Task Approved (+${points} XP)` : `📝 Changes Requested`,
    body: approved
      ? `${reviewerName} approved "${taskTitle}". +${points} XP awarded!`
      : `${reviewerName} requested changes on "${taskTitle}": ${feedback || 'Please revise.'}`,
    url: '/tasks',
    tag: `task-verify-${taskId}`,
  }).catch(() => {});

  // Non-urgent task verifications are handled via in-app + phone push (no email spam)
  if (!isUrgent) {
    return { dispatched: 0, emailSkippedReason: 'non_urgent_in_app_only' };
  }

  const supabase = getSupabaseAdmin();

  const { data: prefs } = await supabase
    .from('email_preferences')
    .select('task_emails_enabled')
    .eq('user_id', assigneeId)
    .maybeSingle();

  if (prefs && prefs.task_emails_enabled === false) {
    return { dispatched: 0, skipped: true };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, email')
    .eq('id', assigneeId)
    .maybeSingle();

  if (!profile || !profile.email) return { dispatched: 0 };

  const emailData = generateTaskEmailHtml({
    recipientName: profile.full_name || 'Membre ZEC',
    taskTitle,
    taskId,
    status: approved ? 'done' : 'todo',
    priority: 'urgent',
    assignedByName: reviewerName,
    notes: feedback,
    eventType: approved ? 'verified' : 'rejected',
    points,
    appUrl,
  });

  const res = await sendTransactionalEmail({
    to: profile.email,
    recipientUserId: profile.id,
    subject: emailData.subject,
    html: emailData.html,
    text: emailData.text,
    emailType: approved ? 'task_verified' : 'task_rejected',
  });

  return { dispatched: res.success ? 1 : 0 };
}

// -------------------------------------------------------------
// 3. Official Announcement Broadcast Notification (In-App always; email ONLY if urgent/pinned)
// -------------------------------------------------------------
export interface AnnouncementBroadcastParams {
  announcementId: string;
  title: string;
  body: string;
  authorName?: string;
  publishedAt?: string;
  isPinned?: boolean;
  isUrgent?: boolean;
  audienceType?: 'club' | 'department';
  departmentName?: string;
  appUrl?: string;
}

export async function dispatchAnnouncementBroadcastNotification(params: AnnouncementBroadcastParams) {
  const {
    announcementId,
    title,
    body,
    authorName = 'Bureau Exécutif',
    publishedAt = new Date().toISOString(),
    isPinned = false,
    isUrgent = false,
    audienceType = 'club',
    departmentName,
    appUrl = DEFAULT_APP_URL,
  } = params;

  const supabase = getSupabaseAdmin();

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, email, account_status')
    .neq('account_status', 'suspended')
    .neq('account_status', 'removed');

  if (!profiles || profiles.length === 0) return { dispatched: 0, inAppCreated: 0 };

  // Always create in-app notifications
  let inAppCreated = 0;
  try {
    const notifRows = profiles.map((p) => ({
      recipient_id: p.id,
      type: 'announcement',
      title: isPinned || isUrgent ? `Urgent Announcement: ${title}` : `Announcement: ${title}`,
      body: body.slice(0, 180),
      target_type: 'announcement',
      target_id: isUuid(announcementId) ? announcementId : null,
    }));
    const { error: nErr } = await supabase.from('notifications').insert(notifRows);
    if (!nErr) inAppCreated = notifRows.length;
  } catch {}

  await sendWebPushToUsers({
    userIds: profiles.map((p) => p.id),
    title: isPinned || isUrgent ? `📢 ${title}` : `Announcement: ${title}`,
    body: body.slice(0, 140),
    url: '/announcements',
    tag: `announcement-${announcementId}`,
  }).catch(() => {});

  // Only send broadcast email if marked urgent or pinned
  if (!isUrgent && !isPinned) {
    return { dispatched: 0, inAppCreated, emailSkippedReason: 'non_urgent_in_app_only' };
  }

  const { data: prefsList } = await supabase
    .from('email_preferences')
    .select('user_id, announcement_emails_enabled');

  const prefsMap = new Map((prefsList || []).map((p) => [p.user_id, p.announcement_emails_enabled]));

  let dispatched = 0;
  for (const profile of profiles) {
    if (!profile.email) continue;
    if (prefsMap.get(profile.id) === false) continue;

    const emailData = generateAnnouncementEmailHtml({
      recipientName: profile.full_name || 'Membre ZEC',
      announcementId,
      title,
      body,
      authorName,
      publishedAt,
      isPinned,
      audienceType,
      departmentName,
      appUrl,
    });

    await sendTransactionalEmail({
      to: profile.email,
      recipientUserId: profile.id,
      subject: emailData.subject,
      html: emailData.html,
      text: emailData.text,
      emailType: 'official_announcement',
    });
    dispatched++;
  }

  return { dispatched, inAppCreated };
}

// -------------------------------------------------------------
// 4. Club Event Notification (In-App always; email ONLY if urgent)
// -------------------------------------------------------------
export interface ClubEventParams {
  eventId: string;
  eventTitle: string;
  startsAt: string;
  endsAt?: string;
  location?: string;
  description?: string;
  organizerName?: string;
  eventType?: 'published' | 'registered' | 'reminder';
  isUrgent?: boolean;
  targetUserIds?: string[];
  appUrl?: string;
}

export async function dispatchClubEventNotification(params: ClubEventParams) {
  const {
    eventId,
    eventTitle,
    startsAt,
    endsAt,
    location,
    description,
    organizerName = 'Bureau Exécutif',
    eventType = 'published',
    isUrgent = false,
    targetUserIds,
    appUrl = DEFAULT_APP_URL,
  } = params;

  const supabase = getSupabaseAdmin();

  let query = supabase.from('profiles').select('id, full_name, email');
  if (targetUserIds && targetUserIds.length > 0) {
    query = query.in('id', targetUserIds.filter(isUuid));
  } else {
    query = query.neq('account_status', 'suspended').neq('account_status', 'removed');
  }

  const { data: profiles } = await query;
  if (!profiles || profiles.length === 0) return { dispatched: 0, inAppCreated: 0 };

  let inAppCreated = 0;
  try {
    const notifRows = profiles.map((p) => ({
      recipient_id: p.id,
      type: 'event',
      title: eventType === 'registered' ? `Registered: ${eventTitle}` : `Event: ${eventTitle}`,
      body: location ? `${eventTitle} at ${location}` : eventTitle,
      target_type: 'event',
      target_id: isUuid(eventId) ? eventId : null,
    }));
    const { error: nErr } = await supabase.from('notifications').insert(notifRows);
    if (!nErr) inAppCreated = notifRows.length;
  } catch {}

  if (!isUrgent) {
    return { dispatched: 0, inAppCreated, emailSkippedReason: 'non_urgent_in_app_only' };
  }

  const { data: prefsList } = await supabase
    .from('email_preferences')
    .select('user_id, event_emails_enabled');

  const prefsMap = new Map((prefsList || []).map((p) => [p.user_id, p.event_emails_enabled]));

  let dispatched = 0;
  for (const profile of profiles) {
    if (!profile.email) continue;
    if (prefsMap.get(profile.id) === false) continue;

    const emailData = generateEventEmailHtml({
      recipientName: profile.full_name || 'Membre ZEC',
      eventTitle,
      eventId,
      startsAt,
      endsAt,
      location,
      description,
      organizerName,
      eventType,
      appUrl,
    });

    await sendTransactionalEmail({
      to: profile.email,
      recipientUserId: profile.id,
      subject: emailData.subject,
      html: emailData.html,
      text: emailData.text,
      emailType: 'club_event',
    });
    dispatched++;
  }

  return { dispatched, inAppCreated };
}

// -------------------------------------------------------------
// 5. Meeting Invitation / Scheduled Notification (In-App always; email ONLY if urgent)
// -------------------------------------------------------------
export interface MeetingInviteParams {
  meetingId: string;
  meetingTitle: string;
  startsAt: string;
  endsAt: string;
  description?: string;
  location?: string;
  meetingUrl?: string;
  organizerName?: string;
  agenda?: string;
  attendeeUserIds?: string[];
  isUrgent?: boolean;
  appUrl?: string;
}

export async function dispatchMeetingInviteNotification(params: MeetingInviteParams) {
  const {
    meetingId,
    meetingTitle,
    startsAt,
    endsAt,
    description,
    meetingUrl,
    organizerName = 'Bureau Exécutif',
    agenda,
    attendeeUserIds,
    isUrgent = false,
    appUrl = DEFAULT_APP_URL,
  } = params;

  const supabase = getSupabaseAdmin();

  let query = supabase.from('profiles').select('id, full_name, email');
  if (attendeeUserIds && attendeeUserIds.length > 0) {
    query = query.in('id', attendeeUserIds.filter(isUuid));
  } else {
    query = query.neq('account_status', 'suspended').neq('account_status', 'removed');
  }

  const { data: profiles } = await query;
  if (!profiles || profiles.length === 0) return { dispatched: 0, inAppCreated: 0 };

  let inAppCreated = 0;
  try {
    const notifRows = profiles.map((p) => ({
      recipient_id: p.id,
      type: 'meeting',
      title: `Meeting Scheduled: ${meetingTitle}`,
      body: `${organizerName} scheduled "${meetingTitle}".`,
      target_type: 'meeting',
      target_id: isUuid(meetingId) ? meetingId : null,
    }));
    const { error: nErr } = await supabase.from('notifications').insert(notifRows);
    if (!nErr) inAppCreated = notifRows.length;
  } catch {}

  await sendWebPushToUsers({
    userIds: profiles.map((p) => p.id),
    title: `📅 Meeting: ${meetingTitle}`,
    body: `${organizerName} scheduled "${meetingTitle}".`,
    url: '/meetings',
    tag: `meeting-${meetingId}`,
  }).catch(() => {});

  if (!isUrgent) {
    return { dispatched: 0, inAppCreated, emailSkippedReason: 'non_urgent_in_app_only' };
  }

  const { data: prefsList } = await supabase
    .from('email_preferences')
    .select('user_id, meeting_reminders_enabled');

  const prefsMap = new Map((prefsList || []).map((p) => [p.user_id, p.meeting_reminders_enabled]));

  let dispatched = 0;
  for (const profile of profiles) {
    if (!profile.email) continue;
    if (prefsMap.get(profile.id) === false) continue;

    const emailData = generateMeetingEmailHtml({
      recipientName: profile.full_name || 'Membre ZEC',
      meetingTitle,
      meetingId,
      startsAt,
      endsAt,
      description,
      organizerName,
      agenda,
      meetingUrl,
      reminderType: 'invitation',
      appUrl,
    });

    await sendTransactionalEmail({
      to: profile.email,
      recipientUserId: profile.id,
      subject: emailData.subject,
      html: emailData.html,
      text: emailData.text,
      meetingId: isUuid(meetingId) ? meetingId : null,
      emailType: 'meeting_invitation',
    });
    dispatched++;
  }

  return { dispatched, inAppCreated };
}
