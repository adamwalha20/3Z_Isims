/**
 * ZEC Campus Hub — Role Definitions & Hierarchy
 */

export type GlobalRole = 'admin' | 'bureau' | 'member';

export type BureauPositionKey =
  | 'president'
  | 'vice_president'
  | 'secretary_general'
  | 'treasurer'
  | 'training_innovation'
  | 'hr_manager'
  | 'marketing_design_manager'
  | 'sustainable_campus_manager'
  | 'communication_engagement_manager'
  | 'events_manager'
  | 'project_manager'
  | 'partnerships_sponsorship_manager'
  | 'coordinatrice_du_sud';

/**
 * Resolves an Assistant bureau position key (e.g. "assistant_treasurer" or "assistant_hr_manager_2")
 * back to its parent bureau position key so assistants automatically inherit all permissions and cockpits.
 */
export function resolveBaseBureauPosition(positionKey?: string | null): string {
  if (!positionKey) return '';
  let norm = positionKey.toLowerCase().trim();
  if (norm.startsWith('assistant_')) {
    norm = norm.slice('assistant_'.length).replace(/_\d+$/, '');
  }
  return norm;
}

export const EXECUTIVE_BOARD_POSITIONS: readonly BureauPositionKey[] = [
  'president',
  'vice_president',
  'secretary_general',
  'treasurer',
] as const;

export const ADMIN_EMAILS: readonly string[] = [
  'adamwalha20@gmail.com',
  'adamwalha.isims@gmail.com',
] as const;

export const POSITION_TO_DEPARTMENT_SLUG: Record<BureauPositionKey, string> = {
  training_innovation: 'training-innovation',
  events_manager: 'events-logistics',
  marketing_design_manager: 'comms-media',
  communication_engagement_manager: 'comms-media',
  partnerships_sponsorship_manager: 'partnerships',
  secretary_general: 'governance',
  president: 'governance',
  vice_president: 'governance',
  treasurer: 'governance',
  hr_manager: 'governance',
  sustainable_campus_manager: 'training-innovation',
  project_manager: 'events-logistics',
  coordinatrice_du_sud: 'partnerships',
};

export function isExecutiveBoard(positionKey?: string | null): boolean {
  if (!positionKey) return false;
  const base = resolveBaseBureauPosition(positionKey);
  return EXECUTIVE_BOARD_POSITIONS.includes(base as BureauPositionKey);
}

export function isSuperAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const lower = email.toLowerCase().trim();
  if (lower === 'mahdihelmin@gmail.com') return false; // Explicit restricted test user
  return ADMIN_EMAILS.some((a) => a.toLowerCase() === lower);
}
