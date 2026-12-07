import { Task } from '@/types/database.types';

export function isPresidentOrAdmin(
  activeRole: string | undefined,
  isAdmin: boolean,
  userBureauPositions: string[] = []
): boolean {
  if (isAdmin || activeRole === 'admin') return true;
  return userBureauPositions.includes('president') || userBureauPositions.includes('vice_president');
}

export function isBureauAssignedTask(task: Task, bureauUserIds: Set<string>): boolean {
  if (task.target_audience === 'all_bureau') return true;
  if (!task.assignees || task.assignees.length === 0) return false;
  return task.assignees.some((a) => bureauUserIds.has(a.id));
}

export function isAssignedToUser(
  task: Task,
  userId?: string,
  activeRole?: string,
  bureauUserIds?: Set<string>
): boolean {
  if (!userId) return false;
  // A user who launched a dynamic task (All Members / Entire Bureau) is its supervisor/reviewer, NOT an assignee
  if (task.target_audience === 'all_members') {
    return task.creator_id !== userId;
  }
  if (task.target_audience === 'all_bureau') {
    if (task.creator_id === userId) return false;
    return activeRole === 'bureau' || Boolean(bureauUserIds?.has(userId));
  }
  return Boolean(task.assignees?.some((a) => a.id === userId));
}

export function canUserViewTask(
  task: Task,
  userId: string | undefined,
  activeRole: string | undefined,
  isAdmin: boolean,
  userBureauPositions: string[] = [],
  bureauUserIds: Set<string> = new Set()
): boolean {
  if (!userId) return false;
  if (isPresidentOrAdmin(activeRole, isAdmin, userBureauPositions)) return true;
  if (userBureauPositions.includes('coordinatrice_du_sud')) return true;
  if (task.creator_id === userId) return true;
  if (task.target_audience === 'all_members') return true;
  if (task.target_audience === 'all_bureau') {
    return activeRole === 'bureau' || bureauUserIds.has(userId);
  }
  if (task.assignees?.some((a) => a.id === userId)) return true;

  // Bureau officers can see regular-member tasks (not private President-to-other-Bureau tasks)
  if (activeRole === 'bureau' && !isBureauAssignedTask(task, bureauUserIds)) {
    return true;
  }

  return false;
}

export function canUserVerifyTask(
  task: Task,
  userId: string | undefined,
  activeRole: string | undefined,
  isAdmin: boolean,
  userBureauPositions: string[] = [],
  bureauUserIds: Set<string> = new Set()
): boolean {
  if (!userId || task.status !== 'waiting_verification') return false;

  const isSuperOrAdmin = isAdmin || activeRole === 'admin';
  const isSpecificSelfAssignee = Boolean(task.assignees?.some((a) => a.id === userId));
  const isSubmitter = Boolean(task.submitted_by && task.submitted_by === userId);
  if ((isSpecificSelfAssignee || isSubmitter) && !isSuperOrAdmin) return false;

  const isBureauTask = isBureauAssignedTask(task, bureauUserIds);
  if (isBureauTask) {
    // Bureau tasks MUST be verified by President/VP, Admin, or the Task Creator
    return isPresidentOrAdmin(activeRole, isAdmin, userBureauPositions) || task.creator_id === userId;
  }

  // Regular member tasks (including all_members) can be verified by any Bureau officer, President/VP, Admin, or Creator
  return isSuperOrAdmin || activeRole === 'bureau' || task.creator_id === userId;
}

export function canUserSubmitTask(
  task: Task,
  userId: string | undefined,
  _isAdmin: boolean,
  activeRole?: string,
  bureauUserIds?: Set<string>
): boolean {
  if (!userId) return false;
  if (task.status !== 'todo' && task.status !== 'in_progress') return false;
  // Only actual assignees can start/submit a task (creators supervise & verify, never self-submit)
  return isAssignedToUser(task, userId, activeRole, bureauUserIds);
}
