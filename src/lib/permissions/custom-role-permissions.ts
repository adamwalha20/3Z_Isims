import type { PermissionKey } from './permissions';

export type CustomCapabilityKey =
  | 'tasks'
  | 'events'
  | 'meetings'
  | 'sessions'
  | 'scanner'
  | 'projects'
  | 'partnerships'
  | 'announcements'
  | 'hr'
  | 'finance';

export interface CustomCapabilityOption {
  key: CustomCapabilityKey;
  label: string;
  desc: string;
  grants: PermissionKey[];
}

export const CUSTOM_ROLE_CAPABILITIES: CustomCapabilityOption[] = [
  {
    key: 'tasks',
    label: 'Tasks & Reviews',
    desc: 'Create, assign, and verify member tasks',
    grants: ['tasks:create', 'tasks:edit_own', 'tasks:verify', 'tasks:view_all', 'tasks:view_department'],
  },
  {
    key: 'events',
    label: 'Events & Calendar',
    desc: 'Create and manage campus events',
    grants: ['events:create', 'events:edit_own', 'events:delete_own'],
  },
  {
    key: 'meetings',
    label: 'Meetings & AI Sync',
    desc: 'Schedule meetings, run bot & AI summaries',
    grants: ['meetings:create', 'meetings:edit', 'meetings:edit_own', 'meetings:view_confidential', 'meetings:dispatch_bot', 'meetings:sync'],
  },
  {
    key: 'sessions',
    label: 'Attendance Sessions',
    desc: 'Create & manage physical attendance sessions',
    grants: ['attendance:view_all', 'attendance:manage_sessions'],
  },
  {
    key: 'scanner',
    label: 'QR Attendance Scanner',
    desc: 'Scan member QR passes & correct attendance',
    grants: ['attendance:scan', 'attendance:correct_records'],
  },
  {
    key: 'projects',
    label: 'Projects & Sprints',
    desc: 'Create and coordinate club projects',
    grants: ['projects:view', 'projects:create', 'projects:edit_own'],
  },
  {
    key: 'partnerships',
    label: 'Partnerships & Sponsors',
    desc: 'Manage partner & sponsorship pipeline',
    grants: ['partnerships:view', 'partnerships:manage_pipeline'],
  },
  {
    key: 'announcements',
    label: 'Announcements & Polls',
    desc: 'Publish club notices & community polls',
    grants: ['departments:manage_own'],
  },
  {
    key: 'hr',
    label: 'Member Approvals (HR)',
    desc: 'Approve new signups & view member directory details',
    grants: ['members:view_sensitive', 'members:manage', 'hr:view_applications', 'hr:review_applications'],
  },
  {
    key: 'finance',
    label: 'Finance Overview (Read)',
    desc: 'View club treasury & budget overview (read-only)',
    grants: ['finance:view_overview', 'finance:view_ledger'],
  },
];

export function expandCustomCapabilities(caps?: string[] | null): Set<PermissionKey> {
  const result = new Set<PermissionKey>();
  if (!Array.isArray(caps) || caps.length === 0) return result;
  const capSet = new Set(caps.map((c) => c.toLowerCase().trim()));
  for (const opt of CUSTOM_ROLE_CAPABILITIES) {
    if (capSet.has(opt.key)) {
      for (const perm of opt.grants) {
        result.add(perm);
      }
    }
  }
  return result;
}
