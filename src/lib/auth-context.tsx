'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  Profile,
  GlobalRoleKey,
  Task,
  Project,
  EventItem,
  Meeting,
  MeetingAction,
  MeetingRecording,
  MeetingTranscript,
  MeetingTranscriptSegment,
  MeetingSummary,
  MeetingSummaryContent,
  MeetingRecordingJob,
  TaskPriority,
  Announcement,
  NotificationItem,
  NotificationCategory,
  NotificationPriority,
  EmailPreferences,
  DocumentItem,
  Department,
  AuditLog,
  BureauPositionKey,
  FinancialTransaction,
  Budget,
  Partner,
  MarketingCampaign,
  SustainabilityInitiative,
  Decision,
  RecruitmentApplication,
  MemberXp,
  XpTransaction,
  XpRule,
  MemberAchievement,
} from '@/types/database.types';
import { getSafeAvatar } from '@/lib/constants/avatars';
import {
  INITIAL_USER,
  INITIAL_TASKS,
  INITIAL_PROJECTS,
  INITIAL_EVENTS,
  INITIAL_MEETINGS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_DOCUMENTS,
  INITIAL_DEPARTMENTS,
  INITIAL_MEMBERS,
  INITIAL_AUDIT_LOGS,
  OFFICIAL_BUREAU_MEMBERS,
  INITIAL_FINANCIAL_TRANSACTIONS,
  INITIAL_BUDGETS,
  INITIAL_PARTNERS,
  INITIAL_MARKETING_CAMPAIGNS,
  INITIAL_SUSTAINABILITY_INITIATIVES,
  INITIAL_DECISIONS,
  INITIAL_RECRUITMENT_APPLICATIONS,
  INITIAL_MEMBER_XP,
  INITIAL_XP_RULES,
  INITIAL_XP_TRANSACTIONS,
  INITIAL_MEMBER_ACHIEVEMENTS,
  BureauMemberAssignment,
} from '@/lib/mock-data';
import { createClient } from '@/lib/supabase/client';
import { isSuperAdminEmail } from '@/lib/constants/auth';

export type ActiveRole = 'admin' | 'bureau' | 'lead' | 'member';
export type ActiveBureauPosition = 'all' | BureauPositionKey;

const isUuid = (id?: string | null): boolean =>
  typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

interface AuthContextType {
  user: Profile | null;
  activeRole: ActiveRole;
  setActiveRole: (role: ActiveRole) => void;
  activeBureauPosition: ActiveBureauPosition;
  setActiveBureauPosition: (pos: ActiveBureauPosition) => void;
  userBureauPositions: string[];
  isAuthenticated: boolean;
  isLoading: boolean;
  isLiveSupabase: boolean;
  isAdmin: boolean;
  isRealAdmin: boolean;

  // Data store state
  tasks: Task[];
  projects: Project[];
  events: EventItem[];
  meetings: Meeting[];
  announcements: Announcement[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  emailPreferences: EmailPreferences | null;
  updateEmailPreferences: (prefs: Partial<EmailPreferences>) => Promise<{ success: boolean; error?: string }>;
  createInAppNotification: (notif: Omit<NotificationItem, 'id' | 'created_at'>) => Promise<{ success: boolean; error?: string }>;
  documents: DocumentItem[];
  departments: Department[];
  members: Profile[];
  auditLogs: AuditLog[];

  // XP & Member Ranking Architecture
  memberXpList: MemberXp[];
  currentUserXp: MemberXp | null;
  xpTransactions: XpTransaction[];
  xpRules: XpRule[];
  userAchievements: MemberAchievement[];

  // Role-Specific Bureau Workspaces
  bureauMembers: BureauMemberAssignment[];
  transactions: FinancialTransaction[];
  budgets: Budget[];
  partners: Partner[];
  campaigns: MarketingCampaign[];
  initiatives: SustainabilityInitiative[];
  decisions: Decision[];
  recruitmentApps: RecruitmentApplication[];

  // Core interactive mutations
  toggleTaskDone: (taskId: string) => void;
  startTask: (taskId: string) => Promise<{ success: boolean; status?: string; error?: string }>;
  submitTaskForVerification: (taskId: string) => Promise<{ success: boolean; status?: string; error?: string }>;
  verifyTask: (taskId: string, approved: boolean, reason?: string) => Promise<{ success: boolean; status?: string; points?: number; error?: string }>;
  adminAdjustXp: (userId: string, points: number, reason: string) => Promise<{ success: boolean; error?: string }>;
  updateXpRule: (ruleId: string, points: number, isActive: boolean, requiresVerification: boolean) => Promise<{ success: boolean; error?: string }>;
  refreshXpData: () => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  addProject: (project: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => void;
  registerEvent: (eventId: string) => void;
  toggleChecklistItem: (eventId: string, itemIndex: number) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (notificationId: string) => void;
  clearAllNotifications: () => void;
  addAnnouncement: (announcement: Omit<Announcement, 'id' | 'created_at'>) => void;
  addDocument: (doc: Omit<DocumentItem, 'id' | 'created_at' | 'updated_at'>) => void;
  addMeeting: (meeting: Omit<Meeting, 'id' | 'created_at' | 'updated_at'>) => Promise<{ success: boolean; meeting?: Meeting; error?: string }>;
  updateMeeting: (meetingId: string, updates: Partial<Meeting>) => Promise<{ success: boolean; error?: string }>;
  addMeetingRecording: (meetingId: string, recording: Omit<MeetingRecording, 'id' | 'created_at'>) => Promise<{ success: boolean; recording?: MeetingRecording; error?: string }>;
  addMeetingTranscript: (meetingId: string, transcript: Omit<MeetingTranscript, 'id' | 'created_at' | 'updated_at'>) => Promise<{ success: boolean; error?: string }>;
  updateMeetingSummary: (
    meetingId: string,
    summaryContent: MeetingSummaryContent,
    approve?: boolean | 'draft' | 'approved' | 'rejected',
    notes?: string
  ) => Promise<{ success: boolean; error?: string }>;
  createTaskFromMeetingAction: (
    meetingId: string,
    actionItem: {
      title?: string;
      task?: string;
      description?: string;
      responsible?: string;
      assignee?: string;
      assigned_user_id?: string;
      due_at?: string;
      deadline?: string;
      priority?: TaskPriority;
    }
  ) => Promise<{ success: boolean; task?: Task; error?: string }>;
  dispatchMeetingRecordingBot: (meetingId: string, action?: 'dispatch' | 'leave') => Promise<{ success: boolean; status?: string; message?: string; error?: string }>;

  // Role-Specific Workspaces mutations
  addTransaction: (tx: Omit<FinancialTransaction, 'id' | 'created_at' | 'updated_at'>) => void;
  approveTransaction: (id: string, status: 'approved' | 'rejected') => void;
  addBudget: (bgt: Omit<Budget, 'id' | 'created_at'>) => void;
  addPartner: (partner: Omit<Partner, 'id' | 'created_at' | 'updated_at'>) => void;
  updatePartnerStage: (id: string, stage: Partner['pipeline_stage']) => void;
  addCampaign: (camp: Omit<MarketingCampaign, 'id' | 'created_at' | 'updated_at'>) => void;
  updateCampaignStatus: (id: string, status: MarketingCampaign['status']) => void;
  addInitiative: (init: Omit<SustainabilityInitiative, 'id' | 'created_at' | 'updated_at'>) => void;
  updateInitiativeProgress: (id: string, current: number) => void;
  addDecision: (dec: Omit<Decision, 'id' | 'decided_at'>) => void;
  updateDecisionStatus: (id: string, status: Decision['status']) => void;
  updateApplicationStatus: (id: string, status: RecruitmentApplication['status'], notes?: string) => void;
  assignBureauPosition: (positionKey: string, userIdOrName: string, memberName?: string) => Promise<{ success: boolean; error?: string }>;
  setUserRole: (userId: string, roleKey: 'admin' | 'bureau' | 'member') => Promise<{ success: boolean; error?: string }>;

  // Approval, HR & Member Management Authority
  isApproved: boolean;
  approveMembership: (userId: string) => Promise<{ success: boolean; error?: string }>;
  rejectMembership: (userId: string) => Promise<{ success: boolean; error?: string }>;
  removeMember: (userId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  suspendMember: (userId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  reactivateMember: (userId: string, reason?: string) => Promise<{ success: boolean; error?: string }>;
  deleteMemberAccount: (userId: string, reason: string, permanent?: boolean) => Promise<{ success: boolean; error?: string }>;

  // Event Management Authority
  editEvent: (eventId: string, updates: Partial<EventItem>, reason?: string) => Promise<{ success: boolean; error?: string; event?: EventItem }>;
  deleteEvent: (eventId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  restoreEvent: (eventId: string) => Promise<{ success: boolean; error?: string }>;

  // Meeting Management Authority
  editMeeting: (meetingId: string, updates: Partial<Meeting>, reason?: string) => Promise<{ success: boolean; error?: string; meeting?: Meeting }>;
  deleteMeeting: (meetingId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  restoreMeeting: (meetingId: string) => Promise<{ success: boolean; error?: string }>;

  // Task Management Authority
  editTask: (taskId: string, updates: Partial<Task>, reason?: string) => Promise<{ success: boolean; error?: string; task?: Task }>;
  deleteTask: (taskId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  restoreTask: (taskId: string) => Promise<{ success: boolean; error?: string }>;

  // Project Management Authority
  editProject: (projectId: string, updates: Partial<Project>, reason?: string) => Promise<{ success: boolean; error?: string; project?: Project }>;
  deleteProject: (projectId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  restoreProject: (projectId: string) => Promise<{ success: boolean; error?: string }>;

  // Recycle Bin & Recovery
  restoreRecycleBinRecord: (entityType: string, recordId: string, reason?: string) => Promise<{ success: boolean; error?: string }>;
  permanentPurgeRecord: (entityType: string, recordId: string, reason?: string) => Promise<{ success: boolean; error?: string }>;
  updateUserProfile: (updates: {
    fullName?: string;
    studentId?: string;
    studyField?: string;
    phone?: string;
    interestedDepartmentId?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    availability?: string;
    impactPillars?: string[];
    bio?: string;
    skills?: string[];
    avatarPath?: string;
    contactPreferences?: { email: boolean; in_app: boolean };
  }) => Promise<{ success: boolean; error?: string }>;
  uploadAvatar: (file: File) => Promise<{ success: boolean; url?: string; error?: string }>;

  // Onboarding state
  needsOnboarding: boolean;
  setNeedsOnboarding: (val: boolean) => void;
  updateProfileOnboarding: (data: {
    fullName?: string;
    studentId: string;
    studyField: string;
    phone?: string;
    skills: string[];
    interestedDepartmentId?: string;
    impactPillars?: string[];
    availability?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    bio?: string;
    avatarPath?: string;
  }) => Promise<{ success: boolean; error?: string }>;

  // Auth operations
  signIn: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signUp: (data: {
    fullName: string;
    email: string;
    password: string;
    studentId: string;
    studyField: string;
    phone?: string;
    skills?: string[];
    departmentId?: string;
    impactPillars?: string[];
    availability?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    bio?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [activeRole, setActiveRole] = useState<ActiveRole>('bureau');
  const [activeBureauPosition, setActiveBureauPosition] = useState<ActiveBureauPosition>('all');
  const [userBureauPositions, setUserBureauPositions] = useState<string[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isApproved, setIsApproved] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLiveSupabase, setIsLiveSupabase] = useState<boolean>(false);
  const [needsOnboarding, setNeedsOnboarding] = useState<boolean>(false);

  // Core data store — initialized cleanly to empty arrays (real database driven)
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [emailPreferences, setEmailPreferences] = useState<EmailPreferences | null>(null);
  const unreadNotificationCount = notifications.filter((n) => !n.is_read && !n.read_at).length;
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [members, setMembers] = useState<Profile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // XP & Member Ranking state
  const [memberXpList, setMemberXpList] = useState<MemberXp[]>([]);
  const [xpTransactions, setXpTransactions] = useState<XpTransaction[]>([]);
  const [xpRules, setXpRules] = useState<XpRule[]>([]);
  const [userAchievements, setUserAchievements] = useState<MemberAchievement[]>([]);

  // Role-Specific Workspaces state
  const [bureauMembers, setBureauMembers] = useState<BureauMemberAssignment[]>([]);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>([]);
  const [initiatives, setInitiatives] = useState<SustainabilityInitiative[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [recruitmentApps, setRecruitmentApps] = useState<RecruitmentApplication[]>([]);

  const currentUserXp = memberXpList.find((mxp) => mxp.user_id === user?.id) || {
    user_id: user?.id || 'usr-default',
    total_xp: 0,
    completed_tasks_count: 0,
    updated_at: '2026-01-01T00:00:00.000Z',
  };

  const isLoadingDataRef = useRef(false);

  const loadUserData = async () => {
    const supabase = createClient();
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    // Prevent concurrent duplicate load storms (e.g. mount + onAuthStateChange firing together)
    if (isLoadingDataRef.current) return;
    isLoadingDataRef.current = true;

    // Hard failsafe: never allow "Loading workspace..." to hang forever on slow networks
    const failsafeTimer = setTimeout(() => {
      setIsLoading(false);
    }, 6000);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        setIsAuthenticated(false);
        setIsApproved(false);
        setUser(null);
        setIsLoading(false);
        return;
      }

      setIsAuthenticated(true);
      const uid = session.user.id;

      // 1. Critical Path (4 tiny single-row queries in parallel)
      const [
        { data: profile },
        { data: userMembership },
        { data: roleRecords },
        { data: userPosData },
      ] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
        supabase.from('club_memberships').select('*').eq('user_id', uid).maybeSingle(),
        supabase.from('user_roles').select('role_id, roles(key, display_name)').eq('user_id', uid),
        supabase.from('user_bureau_positions').select('position_id, bureau_positions(key, display_name)').eq('user_id', uid),
      ]);

      const currentEmail = session.user.email || profile?.email || '';
      const isAdam = isSuperAdminEmail(currentEmail);

      const approved = isAdam || userMembership?.membership_status === 'active';
      setIsApproved(approved);

      if (!userMembership) {
        supabase.from('club_memberships').insert({
          user_id: uid,
          membership_status: isAdam ? 'active' : 'pending',
        }).then(() => {});
      }

      if (profile) {
        setUser({
          ...INITIAL_USER,
          ...profile,
          email: currentEmail,
          membership: userMembership || {
            id: `mem-${uid}`,
            user_id: uid,
            membership_status: isAdam ? 'active' : 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        });

        if (!profile.student_id || !profile.study_field || !profile.skills || (profile.skills as string[]).length === 0) {
          setNeedsOnboarding(true);
        }
      }

      // 2. Assigned role
      let assignedRole: ActiveRole = 'member';
      if (isAdam) {
        assignedRole = 'admin';
      } else if (roleRecords && roleRecords.length > 0) {
        const roleKey = (roleRecords[0].roles as any)?.key;
        if (roleKey === 'admin') assignedRole = 'admin';
        else if (roleKey === 'bureau') assignedRole = 'bureau';
        else assignedRole = 'member';
      }
      setActiveRole(assignedRole);

      // 3. Functional bureau positions
      const myPositions: string[] = (userPosData || [])
        .map((p: any) => p.bureau_positions?.key)
        .filter(Boolean);
      setUserBureauPositions(myPositions);

      if (assignedRole === 'bureau' && myPositions.length > 0) {
        setActiveBureauPosition(myPositions[0] as any);
      } else if (assignedRole === 'admin') {
        setActiveBureauPosition('all');
      }

      // UNLOCK UI IMMEDIATELY — never block the screen waiting for 20+ club tables!
      setIsLoading(false);

      // If user is still pending approval, don't hammer the database with club-wide queries
      if (!approved) {
        return;
      }

      // 4. User-scoped data + Core club data (Batch 1: lightweight, essential)
      const [
        { data: dbAch },
        { data: dbNotifs },
        { data: dbPrefs },
        { data: allProfiles },
        { data: allMemberships },
        { data: allRoles },
        { data: posData },
        { data: dbTasks },
        { data: dbXp },
        { data: dbAnnouncements },
        { data: dbEvents },
      ] = await Promise.all([
        supabase.from('member_achievements').select('*').eq('user_id', uid),
        supabase.from('notifications').select('*').or(`recipient_id.eq.${uid},recipient_user_id.eq.${uid}`).order('created_at', { ascending: false }).limit(30),
        supabase.from('email_preferences').select('*').eq('user_id', uid).maybeSingle(),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('club_memberships').select('*'),
        supabase.from('user_roles').select('user_id, roles(key, display_name)'),
        supabase.from('bureau_positions').select(`
          id, key, display_name, description, order_index, parent_position_key, is_custom, custom_permissions,
          user_bureau_positions (
            user_id,
            profiles!user_bureau_positions_user_id_fkey ( id, full_name, email, avatar_path, student_id )
          )
        `).order('order_index', { ascending: true }),
        supabase.from('tasks').select(`
          *,
          department:departments(*),
          project:projects(*),
          creator:profiles!tasks_creator_id_fkey(*),
          task_assignees(user_id, profiles!task_assignees_user_id_fkey(*))
        `).order('created_at', { ascending: false }),
        supabase.from('member_xp').select('*, profile:profiles(*)').order('total_xp', { ascending: false }),
        supabase.from('announcements').select('*, author:profiles!announcements_author_id_fkey(*), department:departments(*)').order('created_at', { ascending: false }).limit(30),
        supabase.from('events').select('*, organizer:profiles!events_organizer_id_fkey(*), department:departments(*)').order('starts_at', { ascending: true }).limit(50),
      ]);

      setUserAchievements(dbAch && dbAch.length > 0 ? dbAch : []);
      if (dbNotifs && dbNotifs.length > 0) {
        setNotifications(dbNotifs as unknown as NotificationItem[]);
      }
      if (dbPrefs) {
        setEmailPreferences(dbPrefs as unknown as EmailPreferences);
      } else {
        setEmailPreferences({
          id: `pref-${uid}`,
          user_id: uid,
          meeting_reminders_enabled: true,
          task_emails_enabled: true,
          event_emails_enabled: true,
          announcement_emails_enabled: true,
        });
      }

      // 5. Secondary club data (Batch 2: staggered after core data so we never saturate Postgres pool)
      const [
        { data: dbRules },
        { data: dbTx },
        { data: dbMeetings },
        { data: dbDepts },
        { data: dbProjects },
        { data: dbDocs },
      ] = await Promise.all([
        supabase.from('xp_rules').select('*').order('points', { ascending: true }),
        supabase.from('xp_transactions').select('*, user:profiles!xp_transactions_user_id_fkey(*)').order('created_at', { ascending: false }).limit(50),
        supabase.from('meetings').select(`
          *,
          organizer:profiles!meetings_organizer_id_fkey(*),
          department:departments(*),
          recordings:meeting_recordings(*),
          transcripts:meeting_transcripts(*, segments:meeting_transcript_segments(*)),
          summaries:meeting_summaries(*),
          action_items:meeting_action_items(*)
        `).order('starts_at', { ascending: false }).limit(30),
        supabase.from('departments').select('*').order('name'),
        supabase.from('projects').select('*, owner:profiles!projects_owner_id_fkey(*)').order('created_at', { ascending: false }).limit(30),
        supabase.from('documents').select('*, uploader:profiles!documents_uploaded_by_fkey(*), department:departments(*)').order('created_at', { ascending: false }).limit(40),
      ]);

      // 6. Bureau / Admin-only tables (regular members never waste DB connections fetching these)
      let dbFin: any[] | null = null;
      let dbBudgets: any[] | null = null;
      let dbPartners: any[] | null = null;
      let dbCamps: any[] | null = null;
      let dbInits: any[] | null = null;
      let dbDecs: any[] | null = null;
      let dbApps: any[] | null = null;
      let dbLogs: any[] | null = null;

      if (assignedRole === 'admin' || assignedRole === 'bureau') {
        const bureauResults = await Promise.all([
          supabase.from('financial_transactions').select('*').order('date', { ascending: false }).limit(50),
          supabase.from('budgets').select('*').order('created_at', { ascending: false }).limit(30),
          supabase.from('partners').select('*').order('created_at', { ascending: false }).limit(50),
          supabase.from('marketing_campaigns').select('*').order('planned_date', { ascending: true }).limit(40),
          supabase.from('sustainability_initiatives').select('*').order('created_at', { ascending: false }).limit(40),
          supabase.from('decisions').select('*').order('decided_at', { ascending: false }).limit(40),
          supabase.from('recruitment_applications').select('*').order('created_at', { ascending: false }).limit(50),
          supabase.from('audit_logs').select('*, actor:profiles!audit_logs_actor_id_fkey(*)').order('created_at', { ascending: false }).limit(40),
        ]);
        dbFin = bureauResults[0].data;
        dbBudgets = bureauResults[1].data;
        dbPartners = bureauResults[2].data;
        dbCamps = bureauResults[3].data;
        dbInits = bureauResults[4].data;
        dbDecs = bureauResults[5].data;
        dbApps = bureauResults[6].data;
        dbLogs = bureauResults[7].data;
      }

      if (allProfiles && allProfiles.length > 0) {
        const rolePriority: Record<string, number> = { admin: 3, bureau: 2, lead: 1, member: 0 };
        const formatted: Profile[] = allProfiles.map((p) => {
          const matchingRoles = (allRoles || []).filter((r) => r.user_id === p.id);
          const bestRole = matchingRoles.sort(
            (a: any, b: any) =>
              (rolePriority[b?.roles?.key || 'member'] ?? 0) - (rolePriority[a?.roles?.key || 'member'] ?? 0)
          )[0];
          const rKey = (bestRole?.roles as any)?.key || 'member';
          const mem = allMemberships?.find((m) => m.user_id === p.id);
          return {
            ...p,
            roles: [{ id: `role-${rKey}`, key: rKey, display_name: rKey.toUpperCase() }],
            membership: mem || {
              id: `mem-${p.id}`,
              user_id: p.id,
              membership_status: isSuperAdminEmail(p.email) ? 'active' : 'pending',
              created_at: p.created_at,
              updated_at: p.updated_at,
            },
          };
        });
        setMembers(formatted);
      } else {
        setMembers([]);
      }

      if (posData && posData.length > 0) {
        const mappedBureau: BureauMemberAssignment[] = posData.map((bp: any) => {
          const assignment = bp.user_bureau_positions?.[0];
          const assignedProfile = assignment?.profiles;
          return {
            position_key: bp.key,
            position_name: bp.display_name,
            parent_position_key: bp.parent_position_key || null,
            is_custom: Boolean(bp.is_custom),
            custom_permissions: Array.isArray(bp.custom_permissions) ? bp.custom_permissions : null,
            description: bp.description || null,
            user_id: assignedProfile?.id || assignment?.user_id || null,
            member_name: assignedProfile?.full_name || 'Unassigned',
            avatar: getSafeAvatar(assignedProfile?.avatar_path),
            department: bp.display_name,
            email: assignedProfile?.email || 'No officer assigned',
          };
        });
        setBureauMembers(mappedBureau);
      } else {
        setBureauMembers([]);
      }

      if (dbTasks && dbTasks.length > 0) {
        const mappedTasks: Task[] = dbTasks
          .filter((t: any) => !t.is_deleted)
          .map((t: any) => ({
            ...t,
            assignees: t.task_assignees?.map((ta: any) => ta.profiles).filter(Boolean) || [],
          }));
        setTasks(mappedTasks);
      } else {
        setTasks([]);
      }

      setMemberXpList(dbXp || []);
      setXpRules(dbRules || []);
      setXpTransactions(dbTx || []);

      if (dbMeetings && dbMeetings.length > 0) {
        const mappedMeetings: Meeting[] = dbMeetings
          .filter((m: any) => !m.is_deleted)
          .map((m: any) => {
          const rawRecordings = Array.isArray(m.recordings)
            ? m.recordings
            : m.recordings
            ? [m.recordings]
            : [];
          const rawTranscript = Array.isArray(m.transcripts)
            ? m.transcripts[0]
            : m.transcripts || m.transcript || null;
          const rawSummary = Array.isArray(m.summaries)
            ? m.summaries[0]
            : m.summaries || m.summary || null;
          const rawActionItems = Array.isArray(m.action_items)
            ? m.action_items
            : m.action_items
            ? [m.action_items]
            : [];

          return {
            ...m,
            recordings: rawRecordings,
            transcript: rawTranscript,
            transcripts: rawTranscript ? [rawTranscript] : [],
            summary: rawSummary,
            summaries: rawSummary ? [rawSummary] : [],
            action_items: rawActionItems,
          };
        });
        setMeetings(mappedMeetings);
      } else {
        setMeetings([]);
      }

      setDepartments(dbDepts || []);
      setProjects((dbProjects || []).filter((p: any) => !p.is_deleted));
      setEvents((dbEvents || []).filter((e: any) => !e.is_deleted));
      setAnnouncements(dbAnnouncements || []);
      setDocuments(dbDocs || []);
      setTransactions(dbFin || []);
      setBudgets(dbBudgets || []);
      setPartners(dbPartners || []);
      setCampaigns(dbCamps || []);
      setInitiatives(dbInits || []);
      setDecisions(dbDecs || []);
      setRecruitmentApps(dbApps || []);
      setAuditLogs(dbLogs || []);
    } catch (err) {
      console.error('Error fetching Supabase auth, tasks & XP data:', err);
    } finally {
      clearTimeout(failsafeTimer);
      isLoadingDataRef.current = false;
      setIsLoading(false);
    }
  };

  // Check Supabase client initialization & load data
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setUser(null);
      setIsAuthenticated(false);
      setIsApproved(false);
      setIsLoading(false);
      return;
    }

    setIsLiveSupabase(true);
    loadUserData();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') {
        return;
      }
      if (session?.user) {
        setIsAuthenticated(true);
        loadUserData();
      } else {
        setIsAuthenticated(false);
        setIsApproved(false);
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Fast, targeted live refresh for tasks, notifications, and XP (used by Realtime & focus sync)
  const refreshLiveTasksAndNotifications = async (targetUserId?: string) => {
    const uid = targetUserId || user?.id;
    if (!uid || !isUuid(uid)) return;
    const supabase = createClient();
    if (!supabase) return;

    try {
      const [{ data: dbTasks }, { data: dbNotifs }, { data: dbXp }] = await Promise.all([
        supabase
          .from('tasks')
          .select(`
            *,
            department:departments(*),
            project:projects(*),
            creator:profiles!tasks_creator_id_fkey(*),
            task_assignees(user_id, profiles!task_assignees_user_id_fkey(*))
          `)
          .order('created_at', { ascending: false }),
        supabase
          .from('notifications')
          .select('*')
          .eq('recipient_id', uid)
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('member_xp')
          .select('*, profile:profiles(*)')
          .order('total_xp', { ascending: false }),
      ]);

      if (dbTasks) {
        const mappedTasks: Task[] = dbTasks
          .filter((t: any) => !t.is_deleted)
          .map((t: any) => ({
            ...t,
            assignees: t.task_assignees?.map((ta: any) => ta.profiles).filter(Boolean) || [],
          }));
        setTasks(mappedTasks);
      }

      if (dbNotifs) {
        setNotifications(dbNotifs as NotificationItem[]);
      }

      if (dbXp) {
        setMemberXpList(dbXp);
      }
    } catch {
      // Silent fallback on transient network hiccups
    }
  };

  // Authenticated Realtime subscriptions + focus/visibility & silent fallback sync
  useEffect(() => {
    if (!isLiveSupabase || !isAuthenticated || !user?.id || !isUuid(user.id)) return;
    const supabase = createClient();
    if (!supabase) return;

    const uid = user.id;
    let isCancelled = false;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    let fullDebounceTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleFastSync = () => {
      if (isCancelled) return;
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (!isCancelled) refreshLiveTasksAndNotifications(uid);
      }, 500);
    };

    const scheduleFullSync = () => {
      if (isCancelled) return;
      if (fullDebounceTimer) clearTimeout(fullDebounceTimer);
      fullDebounceTimer = setTimeout(() => {
        if (!isCancelled) loadUserData();
      }, 3000);
    };

    let realtimeChannel: ReturnType<typeof supabase.channel> | null = null;
    const isAdminOrBureauUser = activeRole === 'admin' || activeRole === 'bureau';

    const initRealtime = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData?.session?.access_token) {
          supabase.realtime.setAuth(sessionData.session.access_token);
        }
      } catch {}

      if (isCancelled) return;

      let ch = supabase
        .channel(`hub_realtime_sync_${uid}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${uid}` },
          (payload) => {
            if (payload.eventType === 'INSERT') {
              const newItem = payload.new as NotificationItem;
              setNotifications((prev) => [newItem, ...prev.filter((n) => n.id !== newItem.id)]);
              if (newItem.target_type === 'task') {
                scheduleFastSync();
              }
            } else if (payload.eventType === 'UPDATE') {
              const updatedItem = payload.new as NotificationItem;
              setNotifications((prev) =>
                prev.map((n) => (n.id === updatedItem.id ? { ...n, ...updatedItem } : n))
              );
            } else if (payload.eventType === 'DELETE') {
              const deletedId = (payload.old as any)?.id;
              if (deletedId) {
                setNotifications((prev) => prev.filter((n) => n.id !== deletedId));
              }
            }
          }
        )
        .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, scheduleFastSync)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'task_assignees' }, scheduleFastSync)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, scheduleFullSync)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, scheduleFullSync);

      // Prevent O(N^2) signup thundering herd: only Admin/Bureau subscribe to membership/role table broadcasts
      if (isAdminOrBureauUser) {
        ch = ch
          .on('postgres_changes', { event: '*', schema: 'public', table: 'club_memberships' }, scheduleFullSync)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'user_roles' }, scheduleFullSync)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'user_bureau_positions' }, scheduleFullSync);
      }

      realtimeChannel = ch.subscribe();
    };

    initRealtime();

    // Instant sync when returning to the tab or refocusing the window
    const handleVisibilityOrFocus = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        scheduleFastSync();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    // Gentle fallback sync every 45s while tab is visible (avoids saturating Supabase under high concurrency)
    const fallbackInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        refreshLiveTasksAndNotifications(uid);
      }
    }, 45000);

    return () => {
      isCancelled = true;
      if (debounceTimer) clearTimeout(debounceTimer);
      if (fullDebounceTimer) clearTimeout(fullDebounceTimer);
      clearInterval(fallbackInterval);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      if (realtimeChannel) {
        supabase.removeChannel(realtimeChannel);
      }
    };
  }, [isLiveSupabase, isAuthenticated, user?.id, activeRole]);

  // Keep iPhone / Android PWA Home Screen red icon badge synced with unread count
  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const nav = navigator as any;
    const unread = notifications.filter((n) => !n.is_read && !n.read_at).length;
    if (typeof nav.setAppBadge === 'function') {
      if (unread > 0) {
        nav.setAppBadge(unread).catch(() => {});
      } else if (typeof nav.clearAppBadge === 'function') {
        nav.clearAppBadge().catch(() => {});
      }
    }
  }, [notifications]);

  const refreshXpData = async () => {
    await loadUserData();
  };

  // Start Task (todo -> in_progress)
  const startTask = async (taskId: string): Promise<{ success: boolean; status?: string; error?: string }> => {
    if (isLiveSupabase && isUuid(taskId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase.rpc('start_task', { p_task_id: taskId });
          if (!error) {
            await loadUserData();
            return { success: true, status: data?.status || 'in_progress' };
          }
          return { success: false, error: error.message };
        } catch (e: any) {
          return { success: false, error: e?.message || 'Failed to start task' };
        }
      }
    }

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: 'in_progress', updated_at: new Date().toISOString() } : t
      )
    );
    return { success: true, status: 'in_progress' };
  };

  // Member Task Submission RPC
  const submitTaskForVerification = async (taskId: string): Promise<{ success: boolean; status?: string; error?: string }> => {
    if (isLiveSupabase && isUuid(taskId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase.rpc('submit_task_for_verification', { p_task_id: taskId });
          if (!error) {
            try {
              const targetTask = tasks.find((t) => t.id === taskId);
              if (targetTask?.creator_id && targetTask.creator_id !== user?.id) {
                fetch('/api/email/dispatch', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    action: 'task_submitted',
                    payload: {
                      taskId,
                      taskTitle: targetTask.title,
                      reviewerId: targetTask.creator_id,
                      submitterName: user?.full_name || 'A member',
                    },
                  }),
                }).catch(() => {});
              }
            } catch {}
            await loadUserData();
            return { success: true, status: data?.status };
          }
          return { success: false, error: error.message };
        } catch (e: any) {
          return { success: false, error: e?.message || 'Failed to submit task' };
        }
      }
    }

    // Mock fallback
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            status: 'waiting_verification',
            updated_at: new Date().toISOString(),
          };
        }
        return t;
      })
    );
    return { success: true, status: 'waiting_verification' };
  };

  // Task Verification Review RPC (Bureau Officers, President & Admins)
  const verifyTask = async (
    taskId: string,
    approved: boolean,
    reason?: string
  ): Promise<{ success: boolean; status?: string; points?: number; error?: string }> => {
    if (isLiveSupabase && isUuid(taskId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase.rpc('verify_task', {
            p_task_id: taskId,
            p_approved: approved,
            p_rejection_reason: reason || null,
          });
          if (!error) {
            try {
              const targetTask = tasks.find((t) => t.id === taskId);
              const assigneeId =
                targetTask?.submitted_by || targetTask?.assignees?.[0]?.id || targetTask?.creator_id;
              // Always trigger phone Web Push; Email is sent ONLY when isUrgent === true
              if (assigneeId) {
                fetch('/api/email/dispatch', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    action: 'task_verification',
                    payload: {
                      taskId,
                      taskTitle: targetTask?.title || 'Tâche ZEC',
                      assigneeId,
                      approved,
                      points: data?.points_awarded || (approved ? 10 : 0),
                      reviewerName: user?.full_name || 'Bureau Exécutif',
                      feedback: reason,
                      isUrgent: targetTask?.priority === 'urgent',
                    },
                  }),
                }).catch(() => {});
              }
            } catch {}
            await loadUserData();
            return { success: true, status: data?.status, points: data?.points_awarded };
          }
          return { success: false, error: error.message };
        } catch (e: any) {
          return { success: false, error: e?.message || 'Failed to verify task' };
        }
      }
    }

    // Mock fallback
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            status: approved ? 'done' : 'todo',
            completed_at: approved ? new Date().toISOString() : null,
            verified_by: user?.id || null,
            verified_at: approved ? new Date().toISOString() : null,
            rejection_reason: approved ? null : (reason || 'Verification rejected'),
            xp_awarded: approved,
            updated_at: new Date().toISOString(),
          };
        }
        return t;
      })
    );

    if (approved) {
      const taskObj = tasks.find((t) => t.id === taskId);
      const points = taskObj?.priority === 'urgent' || taskObj?.priority === 'high' ? 20 : 10;
      const targetUserId = taskObj?.creator_id || user?.id || 'usr-default';
      setMemberXpList((prev) =>
        prev.map((m) =>
          m.user_id === targetUserId
            ? { ...m, total_xp: m.total_xp + points, completed_tasks_count: m.completed_tasks_count + 1 }
            : m
        )
      );
      setXpTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          user_id: targetUserId,
          points,
          reason: `Verified task completion: ${taskObj?.title || 'Task'}`,
          source_type: 'task',
          source_id: taskId,
          idempotency_key: `task_${taskId}_${targetUserId}_${Date.now()}`,
          awarded_by: user?.id,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
    return { success: true, status: approved ? 'done' : 'todo' };
  };

  // Admin Manual XP Adjustment RPC
  const adminAdjustXp = async (
    userId: string,
    points: number,
    reason: string
  ): Promise<{ success: boolean; error?: string }> => {
    const isUserAdmin = isSuperAdminEmail(user?.email) || activeRole === 'admin';
    if (!isUserAdmin) {
      return { success: false, error: 'Unauthorized: Only administrators can adjust XP.' };
    }

    if (isLiveSupabase && isUuid(userId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { error } = await supabase.rpc('admin_adjust_xp', {
            p_user_id: userId,
            p_points: points,
            p_reason: reason,
          });
          if (!error) {
            await loadUserData();
            return { success: true };
          }
          console.warn('admin_adjust_xp failed on live db, updating locally:', error.message);
        } catch (e: any) {
          console.warn('admin_adjust_xp RPC error:', e?.message);
        }
      }
    }

    // Mock fallback
    setMemberXpList((prev) => {
      const existing = prev.find((m) => m.user_id === userId);
      if (existing) {
        return prev.map((m) =>
          m.user_id === userId ? { ...m, total_xp: Math.max(0, m.total_xp + points) } : m
        );
      }
      return [
        ...prev,
        {
          user_id: userId,
          total_xp: Math.max(0, points),
          completed_tasks_count: 0,
          updated_at: new Date().toISOString(),
        },
      ];
    });

    setXpTransactions((prev) => [
      {
        id: `tx-adj-${Date.now()}`,
        user_id: userId,
        points,
        reason: `Admin Adjustment: ${reason}`,
        source_type: 'adjustment',
        idempotency_key: `adj_${Date.now()}_${Math.random()}`,
        awarded_by: user?.id,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);

    return { success: true };
  };

  // XP Rule Modification (Admin Only)
  const updateXpRule = async (
    ruleId: string,
    points: number,
    isActive: boolean,
    requiresVerification: boolean
  ): Promise<{ success: boolean; error?: string }> => {
    const isUserAdmin = isSuperAdminEmail(user?.email) || activeRole === 'admin';
    if (!isUserAdmin) {
      return { success: false, error: 'Unauthorized: Only administrators can configure XP rules.' };
    }

    if (isLiveSupabase && isUuid(ruleId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { error } = await supabase
            .from('xp_rules')
            .update({ points, is_active: isActive, requires_verification: requiresVerification })
            .eq('id', ruleId);

          if (!error) {
            await loadUserData();
            return { success: true };
          }
          console.warn('updateXpRule failed on live db, updating locally:', error.message);
        } catch (e: any) {
          console.warn('updateXpRule error:', e?.message);
        }
      }
    }

    setXpRules((prev) =>
      prev.map((r) =>
        r.id === ruleId
          ? { ...r, points, is_active: isActive, requires_verification: requiresVerification, updated_at: new Date().toISOString() }
          : r
      )
    );
    return { success: true };
  };

  // Toggle task done (routes through verification workflow for members)
  const toggleTaskDone = async (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    // If task requires verification and is not yet done, submit for verification
    if (target.status === 'todo' || target.status === 'in_progress') {
      await submitTaskForVerification(taskId);
      return;
    }

    // If bureau/admin is toggling directly
    if (activeRole === 'admin' || activeRole === 'bureau') {
      if (target.status === 'waiting_verification') {
        await verifyTask(taskId, true);
        return;
      }
      const nextStatus = target.status === 'done' ? 'todo' : 'done';
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: nextStatus,
                completed_at: nextStatus === 'done' ? new Date().toISOString() : null,
              }
            : t
        )
      );
    }
  };

  // Strict Task Creation: Members CANNOT create tasks
  const addTask = async (newTaskData: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => {
    const isUserAdmin = isSuperAdminEmail(user?.email) || activeRole === 'admin';
    if (activeRole === 'member' && !isUserAdmin) {
      console.error('Access Denied: Ordinary members cannot create tasks.');
      return;
    }

    const now = new Date().toISOString();
    const targetAudience = newTaskData.target_audience || 'specific';
    // Strictly prevent self-assignment: a creator can never assign a task to themselves
    const validAssignees =
      targetAudience === 'specific'
        ? (newTaskData.assignees || []).filter((a) => a.id && a.id !== user?.id)
        : [];

    if (targetAudience === 'specific' && validAssignees.length === 0) {
      console.warn('Self-assignment blocked: a task must be assigned to another member or dynamic audience.');
      return;
    }

    const newTask: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`,
      created_at: now,
      updated_at: now,
      creator: user || INITIAL_USER,
      target_audience: targetAudience,
      assignees: validAssignees,
      requires_verification: newTaskData.requires_verification ?? true,
      xp_awarded: false,
    };

    if (isLiveSupabase) {
      const supabase = createClient();
      if (supabase && user?.id && isUuid(user.id)) {
        try {
          const { data, error } = await supabase
            .from('tasks')
            .insert({
              title: newTaskData.title,
              description: newTaskData.description || null,
              project_id: isUuid(newTaskData.project_id) ? newTaskData.project_id : null,
              department_id: isUuid(newTaskData.department_id) ? newTaskData.department_id : null,
              creator_id: user.id,
              status: newTaskData.status || 'todo',
              priority: newTaskData.priority || 'medium',
              due_at: newTaskData.due_at || null,
              requires_verification: newTaskData.requires_verification ?? true,
              target_audience: targetAudience,
            })
            .select()
            .single();

          if (!error && data) {
            // Only insert specific assignee rows when target_audience === 'specific' (never self)
            if (targetAudience === 'specific' && validAssignees.length > 0) {
              const assigneeRows = validAssignees
                .filter((a) => isUuid(a.id) && a.id !== user.id)
                .map((a) => ({
                  task_id: data.id,
                  user_id: a.id,
                  assigned_by: user.id,
                }));
              if (assigneeRows.length > 0) {
                await supabase.from('task_assignees').insert(assigneeRows);
              }
            }
            // Trigger in-app notification (and urgent email ONLY if priority === 'urgent')
            try {
              let notifyIds: string[] = [];
              if (targetAudience === 'all_members') {
                notifyIds = members.filter((m) => m.id !== user.id).map((m) => m.id);
              } else if (targetAudience === 'all_bureau') {
                notifyIds = bureauMembers
                  .map((bm) => bm.user_id)
                  .filter((id): id is string => Boolean(id && id !== user.id));
              } else {
                notifyIds = validAssignees.map((a) => a.id).filter(Boolean);
              }
              notifyIds = Array.from(new Set(notifyIds));
              if (notifyIds.length > 0) {
                fetch('/api/email/dispatch', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    action: 'task_assignment',
                    payload: {
                      taskId: data.id,
                      taskTitle: newTaskData.title,
                      description: newTaskData.description,
                      priority: newTaskData.priority || 'medium',
                      dueAt: newTaskData.due_at,
                      assigneeUserIds: notifyIds,
                      assignedByName: user?.full_name || 'Bureau Exécutif',
                      isUrgent: newTaskData.priority === 'urgent',
                    },
                  }),
                }).catch(() => {});
              }
            } catch {}
            await loadUserData();
            return;
          }
        } catch (e: any) {
          console.warn('addTask failed on live db, adding locally:', e?.message);
        }
      }
    }

    setTasks((prev) => [newTask, ...prev]);

    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        actor_id: user?.id,
        action: 'TASK_CREATE',
        entity_type: 'tasks',
        entity_id: newTask.id,
        metadata: { title: newTask.title, priority: newTask.priority },
        created_at: now,
        actor: user || INITIAL_USER,
      },
      ...prev,
    ]);
  };

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...updates, updated_at: new Date().toISOString() } : t))
    );
  };

  const addProject = async (newProjectData: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => {
    const now = new Date().toISOString();
    const newProj: Project = {
      ...newProjectData,
      id: `proj-${Date.now()}`,
      created_at: now,
      updated_at: now,
      owner: user || undefined,
      tasks_count: 0,
      completed_tasks_count: 0,
    };

    if (isLiveSupabase && user?.id && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('projects')
            .insert({
              name: newProjectData.name,
              description: newProjectData.description || null,
              status: newProjectData.status || 'planning',
              budget_tnd: newProjectData.budget_tnd || 0,
              due_date: newProjectData.due_date || null,
              department_id: isUuid(newProjectData.department_id) ? newProjectData.department_id : null,
              owner_id: user.id,
              created_by: user.id,
            })
            .select('*, owner:profiles!projects_owner_id_fkey(*)')
            .single();

          if (!error && data) {
            setProjects((prev) => [data as Project, ...prev]);
            return;
          }
        } catch (e: any) {
          console.warn('Failed to insert project into live db:', e?.message);
        }
      }
    }

    setProjects((prev) => [newProj, ...prev]);
  };

  const registerEvent = async (eventId: string) => {
    if (isLiveSupabase && user?.id && isUuid(user.id) && isUuid(eventId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const existing = events.find((e) => e.id === eventId);
          const isRegistered = existing?.user_registered;
          if (isRegistered) {
            await supabase
              .from('event_registrations')
              .delete()
              .eq('event_id', eventId)
              .eq('user_id', user.id);
          } else {
            await supabase
              .from('event_registrations')
              .insert({
                event_id: eventId,
                user_id: user.id,
                registration_status: 'confirmed',
                attendance_status: 'registered',
                registered_at: new Date().toISOString(),
              });

            // Trigger registration confirmation email
            try {
              const existingEvt = events.find((e) => e.id === eventId);
              if (existingEvt && user?.id) {
                fetch('/api/email/dispatch', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    action: 'event',
                    payload: {
                      eventId: existingEvt.id,
                      eventTitle: existingEvt.title,
                      startsAt: existingEvt.starts_at,
                      endsAt: existingEvt.ends_at,
                      location: existingEvt.location,
                      description: existingEvt.description,
                      organizerName: existingEvt.organizer?.full_name || '3ZERO Club ISIMS',
                      eventType: 'registered',
                      targetUserIds: [user.id],
                    },
                  }),
                }).catch(() => {});
              }
            } catch {}
          }
        } catch (e: any) {
          console.warn('Event registration DB error:', e?.message);
        }
      }
    }

    setEvents((prev) =>
      prev.map((e) => {
        if (e.id === eventId) {
          const registered = !e.user_registered;
          return {
            ...e,
            user_registered: registered,
            registrations_count: Math.max(0, (e.registrations_count || 0) + (registered ? 1 : -1)),
          };
        }
        return e;
      })
    );
  };

  const toggleChecklistItem = (eventId: string, itemIndex: number) => {
    // Check item
  };

  const markNotificationRead = async (notificationId: string) => {
    const now = new Date().toISOString();
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, is_read: true, read_at: now } : n))
    );

    if (isLiveSupabase && isUuid(notificationId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          await supabase
            .from('notifications')
            .update({ is_read: true, read_at: now })
            .eq('id', notificationId);
        } catch (e: any) {
          console.warn('markNotificationRead DB warning:', e?.message);
        }
      }
    }
  };

  const markAllNotificationsRead = async () => {
    const now = new Date().toISOString();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true, read_at: now })));

    if (isLiveSupabase && user?.id && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          await supabase
            .from('notifications')
            .update({ is_read: true, read_at: now })
            .or(`recipient_user_id.eq.${user.id},recipient_id.eq.${user.id}`);
        } catch (e: any) {
          console.warn('markAllNotificationsRead DB warning:', e?.message);
        }
      }
    }
  };

  const deleteNotification = async (notificationId: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));

    if (isLiveSupabase && isUuid(notificationId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          await supabase.from('notifications').delete().eq('id', notificationId);
        } catch (e: any) {
          console.warn('deleteNotification DB warning:', e?.message);
        }
      }
    }
  };

  const clearAllNotifications = async () => {
    setNotifications([]);

    if (isLiveSupabase && user?.id && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          await supabase
            .from('notifications')
            .delete()
            .or(`recipient_user_id.eq.${user.id},recipient_id.eq.${user.id}`);
        } catch (e: any) {
          console.warn('clearAllNotifications DB warning:', e?.message);
        }
      }
    }
  };

  const createInAppNotification = async (
    notifData: Omit<NotificationItem, 'id' | 'created_at'>
  ): Promise<{ success: boolean; error?: string }> => {
    const now = new Date().toISOString();
    const targetUserId = notifData.recipient_user_id || notifData.recipient_id || user?.id || 'usr-default';
    const newNotif: NotificationItem = {
      ...notifData,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      recipient_id: targetUserId,
      recipient_user_id: targetUserId,
      created_at: now,
      is_read: false,
      priority: notifData.priority || 'normal',
      category: notifData.category || 'system_alerts',
      destination_url: notifData.destination_url || '/notifications',
      body: notifData.body || notifData.description || '',
      description: notifData.description || notifData.body || '',
    };

    if (isLiveSupabase) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('notifications')
            .insert({
              recipient_user_id: isUuid(targetUserId) ? targetUserId : null,
              recipient_id: isUuid(targetUserId) ? targetUserId : null,
              title: newNotif.title,
              description: newNotif.description,
              body: newNotif.body,
              category: newNotif.category,
              priority: newNotif.priority,
              related_entity_type: newNotif.related_entity_type || null,
              target_type: newNotif.related_entity_type || null,
              related_entity_id: newNotif.related_entity_id || null,
              target_id: newNotif.related_entity_id && isUuid(newNotif.related_entity_id) ? newNotif.related_entity_id : null,
              destination_url: newNotif.destination_url,
              is_read: false,
              expires_at: newNotif.expires_at || null,
            })
            .select()
            .single();

          if (!error && data) {
            setNotifications((prev) => [data as unknown as NotificationItem, ...prev]);
            return { success: true };
          }
        } catch (e: any) {
          console.warn('createInAppNotification DB warning:', e?.message);
        }
      }
    }

    setNotifications((prev) => [newNotif, ...prev]);
    return { success: true };
  };

  const updateEmailPreferences = async (
    prefs: Partial<EmailPreferences>
  ): Promise<{ success: boolean; error?: string }> => {
    setEmailPreferences((prev) => ({
      id: prev?.id || `pref-${user?.id || 'default'}`,
      user_id: prev?.user_id || user?.id || '',
      meeting_reminders_enabled: prefs.meeting_reminders_enabled ?? prev?.meeting_reminders_enabled ?? true,
      task_emails_enabled: prefs.task_emails_enabled ?? prev?.task_emails_enabled ?? true,
      event_emails_enabled: prefs.event_emails_enabled ?? prev?.event_emails_enabled ?? true,
      announcement_emails_enabled: prefs.announcement_emails_enabled ?? prev?.announcement_emails_enabled ?? true,
      ...prefs,
      updated_at: new Date().toISOString(),
    }));

    if (isLiveSupabase && user?.id && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const payload = {
            user_id: user.id,
            meeting_reminders_enabled: prefs.meeting_reminders_enabled ?? emailPreferences?.meeting_reminders_enabled ?? true,
            task_emails_enabled: prefs.task_emails_enabled ?? emailPreferences?.task_emails_enabled ?? true,
            event_emails_enabled: prefs.event_emails_enabled ?? emailPreferences?.event_emails_enabled ?? true,
            announcement_emails_enabled: prefs.announcement_emails_enabled ?? emailPreferences?.announcement_emails_enabled ?? true,
            updated_at: new Date().toISOString(),
          };
          const { error } = await supabase
            .from('email_preferences')
            .upsert(payload, { onConflict: 'user_id' });

          if (error) {
            console.warn('updateEmailPreferences DB warning:', error.message);
            return { success: false, error: error.message };
          }
          return { success: true };
        } catch (err: any) {
          return { success: false, error: err?.message };
        }
      }
    }
    return { success: true };
  };

  const addAnnouncement = async (newAnn: Omit<Announcement, 'id' | 'created_at'>) => {
    const ann: Announcement = {
      ...newAnn,
      id: `ann-${Date.now()}`,
      created_at: new Date().toISOString(),
      author: user || undefined,
      is_read: true,
    };

    if (isLiveSupabase && user?.id && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('announcements')
            .insert({
              title: newAnn.title,
              body: newAnn.body || (newAnn as any).content || '',
              author_id: user.id,
              audience_type: newAnn.audience_type || 'club',
              department_id: isUuid(newAnn.department_id) ? newAnn.department_id : null,
              status: newAnn.status || 'published',
              is_pinned: Boolean(newAnn.is_pinned),
              published_at: new Date().toISOString(),
            })
            .select('*, author:profiles!announcements_author_id_fkey(*)')
            .single();

          if (!error && data) {
            setAnnouncements((prev) => [data as Announcement, ...prev]);

            // Dispatch transactional announcement email broadcast
            try {
              fetch('/api/email/dispatch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'announcement',
                  payload: {
                    announcementId: data.id,
                    title: data.title,
                    body: data.body,
                    authorName: user?.full_name || 'Bureau Exécutif',
                    publishedAt: data.published_at || data.created_at,
                    isPinned: data.is_pinned,
                    audienceType: data.audience_type,
                  },
                }),
              }).catch(() => {});
            } catch {}

            return;
          }
        } catch (e: any) {
          console.warn('Failed to insert announcement to live db:', e?.message);
        }
      }
    }

    setAnnouncements((prev) => [ann, ...prev]);

    // Dispatch fallback notification & email
    try {
      fetch('/api/email/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'announcement',
          payload: {
            announcementId: ann.id,
            title: ann.title,
            body: ann.body,
            authorName: user?.full_name || 'Bureau Exécutif',
            publishedAt: ann.created_at,
            isPinned: ann.is_pinned,
            audienceType: ann.audience_type,
          },
        }),
      }).catch(() => {});
    } catch {}

    // Dispatch in-app notification to all active members
    members.forEach((m) => {
      if (m.id !== user?.id) {
        createInAppNotification({
          recipient_id: m.id,
          recipient_user_id: m.id,
          title: `Announcement: ${ann.title}`,
          description: ann.body.substring(0, 120) + (ann.body.length > 120 ? '...' : ''),
          body: ann.body.substring(0, 120),
          category: 'announcements',
          priority: ann.is_pinned ? 'high' : 'normal',
          destination_url: '/announcements',
          related_entity_type: 'announcements',
          related_entity_id: ann.id,
        });
      }
    });
  };

  const addDocument = async (docData: Omit<DocumentItem, 'id' | 'created_at' | 'updated_at'>) => {
    const now = new Date().toISOString();
    const doc: DocumentItem = {
      ...docData,
      id: `doc-${Date.now()}`,
      created_at: now,
      updated_at: now,
      uploader: user || undefined,
    };

    if (isLiveSupabase && user?.id && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('documents')
            .insert({
              title: docData.title,
              description: docData.description || null,
              storage_path: docData.storage_path || (docData as any).file_url || 'documents/general.pdf',
              category: docData.category || 'general',
              visibility: docData.visibility || 'club',
              department_id: isUuid(docData.department_id) ? docData.department_id : null,
              uploaded_by: user.id,
            })
            .select('*, uploader:profiles!documents_uploaded_by_fkey(*)')
            .single();

          if (!error && data) {
            setDocuments((prev) => [data as DocumentItem, ...prev]);
            return;
          }
        } catch (e: any) {
          console.warn('Failed to insert document to live db:', e?.message);
        }
      }
    }

    setDocuments((prev) => [doc, ...prev]);
  };

  const addMeeting = async (meetingData: Omit<Meeting, 'id' | 'created_at' | 'updated_at'>): Promise<{ success: boolean; meeting?: Meeting; error?: string }> => {
    const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin';
    if (!isBureauOrAdmin) {
      return { success: false, error: 'Access Denied: Only bureau officers and administrators can schedule meetings.' };
    }

    const now = new Date().toISOString();
    const newMeet: Meeting = {
      ...meetingData,
      id: `meet-${Date.now()}`,
      created_at: now,
      updated_at: now,
      meeting_platform: meetingData.meeting_platform || 'google_meet',
      meeting_type: meetingData.meeting_type || 'bureau',
      recording_enabled: meetingData.recording_enabled ?? false,
      recording_status: meetingData.recording_status || (meetingData.recording_enabled ? 'requested' : 'none'),
      recording_consent_status: meetingData.recording_consent_status || 'pending',
      visibility: meetingData.visibility || 'club',
      status: meetingData.status || 'scheduled',
      organizer: user || INITIAL_USER,
      organizer_id: user?.id || meetingData.organizer_id,
      created_by: user?.id,
      action_items: meetingData.action_items || [],
      recordings: meetingData.recordings || [],
      transcript: meetingData.transcript || null,
      summary: meetingData.summary || null,
    };

    if (isLiveSupabase && user?.id && isUuid(user.id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('meetings')
            .insert({
              title: newMeet.title,
              description: newMeet.description || null,
              location: newMeet.location || null,
              starts_at: newMeet.starts_at,
              ends_at: newMeet.ends_at,
              department_id: isUuid(newMeet.department_id) ? newMeet.department_id : null,
              organizer_id: isUuid(newMeet.organizer_id) ? newMeet.organizer_id : user.id,
              meeting_url: newMeet.meeting_url || null,
              meeting_platform: newMeet.meeting_platform,
              meeting_type: newMeet.meeting_type,
              recording_enabled: newMeet.recording_enabled,
              recording_status: newMeet.recording_status,
              recording_consent_status: newMeet.recording_consent_status,
              visibility: newMeet.visibility,
              agenda: newMeet.agenda || null,
              status: newMeet.status,
              publication_status: (newMeet as any).publication_status || 'published',
              created_by: user.id,
            })
            .select()
            .single();

          if (!error && data) {
            newMeet.id = data.id;
            await loadUserData();
            
            // Dispatch in-app notifications
            members.forEach((m) => {
              if (m.id !== user?.id) {
                createInAppNotification({
                  recipient_id: m.id,
                  recipient_user_id: m.id,
                  title: `New Meeting: ${newMeet.title}`,
                  description: `Scheduled for ${new Date(newMeet.starts_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}.`,
                  body: `Scheduled for ${new Date(newMeet.starts_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}.`,
                  category: 'meetings',
                  priority: 'normal',
                  destination_url: `/meetings/${newMeet.id}`,
                  related_entity_type: 'meetings',
                  related_entity_id: newMeet.id,
                });
              }
            });

            // Trigger email reminder scheduling
            try {
              fetch('/api/meetings/schedule-reminders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'schedule', meetingId: newMeet.id, meetingData: newMeet }),
              }).catch(() => {});
            } catch {}

            // Trigger immediate meeting invitation email dispatch
            try {
              fetch('/api/email/dispatch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: 'meeting_invite',
                  payload: {
                    meetingId: newMeet.id,
                    meetingTitle: newMeet.title,
                    startsAt: newMeet.starts_at,
                    endsAt: newMeet.ends_at,
                    description: newMeet.description,
                    meetingUrl: newMeet.meeting_url,
                    organizerName: user?.full_name || 'Bureau Exécutif',
                    agenda: newMeet.agenda,
                    attendeeUserIds: members.map((m) => m.id),
                  },
                }),
              }).catch(() => {});
            } catch {}

            return { success: true, meeting: newMeet };
          }
          console.warn('addMeeting live db insert notice:', error?.message);
        } catch (e: any) {
          console.warn('addMeeting db error:', e?.message);
        }
      }
    }

    setMeetings((prev) => [newMeet, ...prev]);

    // Dispatch in-app notifications in mock/offline mode
    members.forEach((m) => {
      if (m.id !== user?.id) {
        createInAppNotification({
          recipient_id: m.id,
          recipient_user_id: m.id,
          title: `New Meeting: ${newMeet.title}`,
          description: `Scheduled for ${new Date(newMeet.starts_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}.`,
          body: `Scheduled for ${new Date(newMeet.starts_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}.`,
          category: 'meetings',
          priority: 'normal',
          destination_url: `/meetings/${newMeet.id}`,
          related_entity_type: 'meetings',
          related_entity_id: newMeet.id,
        });
      }
    });

    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        actor_id: user?.id,
        action: 'MEETING_SCHEDULE',
        entity_type: 'meetings',
        entity_id: newMeet.id,
        metadata: { title: newMeet.title, visibility: newMeet.visibility, type: newMeet.meeting_type },
        created_at: now,
        actor: user || INITIAL_USER,
      },
      ...prev,
    ]);

    return { success: true, meeting: newMeet };
  };

  const updateMeeting = async (meetingId: string, updates: Partial<Meeting>): Promise<{ success: boolean; error?: string }> => {
    const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin';
    if (!isBureauOrAdmin) {
      return { success: false, error: 'Access Denied: Only bureau officers and administrators can update meetings.' };
    }

    const now = new Date().toISOString();
    if (isLiveSupabase && isUuid(meetingId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const dbUpdates: any = { updated_at: now };
          if (updates.title !== undefined) dbUpdates.title = updates.title;
          if (updates.description !== undefined) dbUpdates.description = updates.description;
          if (updates.location !== undefined) dbUpdates.location = updates.location;
          if (updates.starts_at !== undefined) dbUpdates.starts_at = updates.starts_at;
          if (updates.ends_at !== undefined) dbUpdates.ends_at = updates.ends_at;
          if (updates.meeting_url !== undefined) dbUpdates.meeting_url = updates.meeting_url;
          if (updates.meeting_type !== undefined) dbUpdates.meeting_type = updates.meeting_type;
          if (updates.recording_enabled !== undefined) dbUpdates.recording_enabled = updates.recording_enabled;
          if (updates.recording_status !== undefined) dbUpdates.recording_status = updates.recording_status;
          if (updates.recording_consent_status !== undefined) dbUpdates.recording_consent_status = updates.recording_consent_status;
          if (updates.visibility !== undefined) dbUpdates.visibility = updates.visibility;
          if (updates.agenda !== undefined) dbUpdates.agenda = updates.agenda;
          if (updates.status !== undefined) dbUpdates.status = updates.status;

          const { error } = await supabase.from('meetings').update(dbUpdates).eq('id', meetingId);
          if (!error) {
            await loadUserData();
            
            // Trigger notifications and reminder adjustments
            if (updates.status === 'cancelled') {
              members.forEach((m) => {
                if (m.id !== user?.id) {
                  createInAppNotification({
                    recipient_id: m.id,
                    recipient_user_id: m.id,
                    title: `Meeting Cancelled: ${updates.title || 'Club Meeting'}`,
                    description: `The meeting scheduled has been cancelled by the organizer.`,
                    body: `The meeting scheduled has been cancelled by the organizer.`,
                    category: 'meetings',
                    priority: 'urgent',
                    destination_url: `/meetings/${meetingId}`,
                    related_entity_type: 'meetings',
                    related_entity_id: meetingId,
                  });
                }
              });
              try {
                fetch('/api/meetings/schedule-reminders', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'cancel', meetingId }),
                }).catch(() => {});
              } catch {}
            } else if (updates.starts_at || updates.meeting_url || updates.location) {
              members.forEach((m) => {
                if (m.id !== user?.id) {
                  createInAppNotification({
                    recipient_id: m.id,
                    recipient_user_id: m.id,
                    title: `Meeting Updated: ${updates.title || 'Club Meeting'}`,
                    description: `Schedule or Google Meet link updated. Click to check details.`,
                    body: `Schedule or Google Meet link updated. Click to check details.`,
                    category: 'meetings',
                    priority: 'high',
                    destination_url: `/meetings/${meetingId}`,
                    related_entity_type: 'meetings',
                    related_entity_id: meetingId,
                  });
                }
              });
              try {
                fetch('/api/meetings/schedule-reminders', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'reschedule', meetingId }),
                }).catch(() => {});
              } catch {}
            }

            return { success: true };
          }
        } catch (e: any) {
          console.warn('updateMeeting live db error:', e?.message);
        }
      }
    }

    setMeetings((prev) =>
      prev.map((m) => (m.id === meetingId ? { ...m, ...updates, updated_at: now } : m))
    );
    return { success: true };
  };

  const addMeetingRecording = async (meetingId: string, recordingData: Omit<MeetingRecording, 'id' | 'created_at'>): Promise<{ success: boolean; recording?: MeetingRecording; error?: string }> => {
    const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin';
    if (!isBureauOrAdmin) {
      return { success: false, error: 'Unauthorized: Only bureau officers can attach meeting recordings.' };
    }

    const now = new Date().toISOString();
    const newRecording: MeetingRecording = {
      ...recordingData,
      id: `rec-${Date.now()}`,
      meeting_id: meetingId,
      created_at: now,
      processing_status: recordingData.processing_status || 'completed',
    };

    if (isLiveSupabase && isUuid(meetingId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('meeting_recordings')
            .insert({
              meeting_id: meetingId,
              provider: recordingData.provider,
              provider_recording_id: recordingData.provider_recording_id || null,
              storage_path: recordingData.storage_path || null,
              duration_seconds: recordingData.duration_seconds || 0,
              file_size: recordingData.file_size || 0,
              mime_type: recordingData.mime_type || 'video/mp4',
              processing_status: newRecording.processing_status,
            })
            .select()
            .single();

          if (!error && data) {
            newRecording.id = data.id;
            await supabase
              .from('meetings')
              .update({ recording_status: 'available', updated_at: now })
              .eq('id', meetingId);
            await loadUserData();
            return { success: true, recording: newRecording };
          }
        } catch (e: any) {
          console.warn('addMeetingRecording db error:', e?.message);
        }
      }
    }

    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId
          ? {
              ...m,
              recording_status: 'available',
              recordings: [newRecording, ...(m.recordings || [])],
              updated_at: now,
            }
          : m
      )
    );
    return { success: true, recording: newRecording };
  };

  const addMeetingTranscript = async (meetingId: string, transcriptData: Omit<MeetingTranscript, 'id' | 'created_at' | 'updated_at'>): Promise<{ success: boolean; error?: string }> => {
    const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin';
    if (!isBureauOrAdmin) {
      return { success: false, error: 'Unauthorized: Only bureau officers can publish transcripts.' };
    }

    const now = new Date().toISOString();
    const newTranscript: MeetingTranscript = {
      ...transcriptData,
      id: `tx-${Date.now()}`,
      meeting_id: meetingId,
      created_at: now,
      updated_at: now,
    };

    if (isLiveSupabase && isUuid(meetingId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('meeting_transcripts')
            .insert({
              meeting_id: meetingId,
              recording_id: isUuid(transcriptData.recording_id) ? transcriptData.recording_id : null,
              language: transcriptData.language || 'fr',
              content: transcriptData.content,
              is_edited: transcriptData.is_edited ?? false,
              edited_by: isUuid(user?.id) ? user?.id : null,
              processing_status: transcriptData.processing_status || 'completed',
            })
            .select()
            .single();

          if (!error && data) {
            newTranscript.id = data.id;
            if (transcriptData.segments && transcriptData.segments.length > 0) {
              const segRows = transcriptData.segments.map((s) => ({
                transcript_id: data.id,
                meeting_id: meetingId,
                speaker_label: s.speaker_label,
                start_seconds: s.start_seconds,
                end_seconds: s.end_seconds,
                content: s.content,
              }));
              await supabase.from('meeting_transcript_segments').insert(segRows);
            }
            await loadUserData();
            return { success: true };
          }
        } catch (e: any) {
          console.warn('addMeetingTranscript db error:', e?.message);
        }
      }
    }

    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId
          ? {
              ...m,
              transcript: newTranscript,
              updated_at: now,
            }
          : m
      )
    );
    return { success: true };
  };

  const updateMeetingSummary = async (
    meetingId: string,
    summaryContent: MeetingSummaryContent,
    approve?: boolean | 'draft' | 'approved' | 'rejected',
    notes?: string
  ): Promise<{ success: boolean; error?: string }> => {
    const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin';
    if (!isBureauOrAdmin) {
      return { success: false, error: 'Unauthorized: Only bureau officers can approve summaries.' };
    }

    const isApproved = approve === true || approve === 'approved';
    const reviewStatus: 'draft' | 'approved' | 'rejected' =
      approve === 'draft' || approve === 'rejected' ? approve : isApproved ? 'approved' : 'draft';

    const now = new Date().toISOString();
    const newSummary: MeetingSummary = {
      id: `sum-${Date.now()}`,
      meeting_id: meetingId,
      summary_content: summaryContent,
      content: summaryContent,
      review_status: reviewStatus,
      processing_status: 'completed',
      generated_at: now,
      approved_by: isApproved ? (user?.id || 'usr-admin-001') : null,
      approved_at: isApproved ? now : null,
      notes: notes || null,
      updated_at: now,
    };

    if (isLiveSupabase && isUuid(meetingId)) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { error } = await supabase
            .from('meeting_summaries')
            .upsert({
              meeting_id: meetingId,
              summary_content: summaryContent,
              processing_status: 'completed',
              approved_by: isApproved && user?.id && isUuid(user.id) ? user.id : null,
              approved_at: isApproved ? now : null,
              updated_at: now,
            }, { onConflict: 'meeting_id' });

          if (!error) {
            await loadUserData();
            return { success: true };
          }
        } catch (e: any) {
          console.warn('updateMeetingSummary db error:', e?.message);
        }
      }
    }

    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId
          ? {
              ...m,
              summary: newSummary,
              updated_at: now,
            }
          : m
      )
    );
    return { success: true };
  };

  const createTaskFromMeetingAction = async (
    meetingId: string,
    actionItem: {
      title?: string;
      task?: string;
      description?: string;
      responsible?: string;
      assignee?: string;
      assigned_user_id?: string;
      due_at?: string;
      deadline?: string;
      priority?: TaskPriority;
    }
  ): Promise<{ success: boolean; task?: Task; error?: string }> => {
    const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin';
    if (!isBureauOrAdmin) {
      return { success: false, error: 'Unauthorized: Ordinary members cannot create tasks from meeting actions.' };
    }

    const targetMeeting = meetings.find((m) => m.id === meetingId);
    const assignedUserOrName = actionItem.assigned_user_id || actionItem.assignee || actionItem.responsible;
    const assignedMember =
      members.find((m) => m.id === assignedUserOrName || m.full_name?.toLowerCase() === assignedUserOrName?.toLowerCase()) ||
      user ||
      INITIAL_USER;

    const taskTitle = actionItem.title || actionItem.task || 'Action Item from Meeting';
    const taskDue = actionItem.due_at || actionItem.deadline || null;

    const newTaskData: Omit<Task, 'id' | 'created_at' | 'updated_at'> = {
      title: taskTitle,
      description: actionItem.description || `Action item agreed upon during meeting: ${targetMeeting?.title || 'Club Meeting'}`,
      status: 'todo',
      priority: actionItem.priority || 'medium',
      creator_id: user?.id || 'usr-admin-001',
      due_at: taskDue,
      department_id: targetMeeting?.department_id || null,
      assignees: [assignedMember],
      requires_verification: true,
      xp_awarded: false,
    };

    await addTask(newTaskData);

    // Notify assigned member specifically about the meeting action item
    if (assignedMember?.id && assignedMember.id !== user?.id) {
      createInAppNotification({
        recipient_id: assignedMember.id,
        recipient_user_id: assignedMember.id,
        title: `Action Item Assigned: ${taskTitle}`,
        description: `You were assigned an action item from "${targetMeeting?.title || 'Club Meeting'}".`,
        body: `You were assigned an action item from "${targetMeeting?.title || 'Club Meeting'}".`,
        category: 'tasks',
        priority: actionItem.priority === 'urgent' || actionItem.priority === 'high' ? 'high' : 'normal',
        destination_url: `/meetings/${meetingId}#actions`,
        related_entity_type: 'meetings',
        related_entity_id: meetingId,
      });
    }

    const now = new Date().toISOString();
    const newActionId = `act-${Date.now()}`;
    const newActionItem: MeetingAction = {
      id: newActionId,
      meeting_id: meetingId,
      title: taskTitle,
      description: actionItem.description,
      status: 'pending',
      due_at: taskDue,
      assigned_user: assignedMember,
      assigned_user_id: assignedMember.id,
    };

    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId
          ? {
              ...m,
              action_items: [...(m.action_items || []), newActionItem],
              updated_at: now,
            }
          : m
      )
    );

    return { success: true };
  };

  const dispatchMeetingRecordingBot = async (
    meetingId: string,
    action: 'dispatch' | 'leave' = 'dispatch'
  ): Promise<{ success: boolean; status?: string; message?: string; error?: string }> => {
    const isBureauOrAdmin = activeRole === 'bureau' || activeRole === 'admin';
    if (!isBureauOrAdmin) {
      return { success: false, error: 'Unauthorized: Only bureau officers can control the recording bot.' };
    }

    const meeting = meetings.find((m) => m.id === meetingId);
    if (!meeting) return { success: false, error: 'Meeting not found' };

    try {
      const res = await fetch('/api/meetings/recording/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meetingId, action, meetingUrl: meeting.meeting_url }),
      });
      const data = await res.json();

      const newStatus = action === 'leave' ? 'completed' : (data.status || 'requested');
      await updateMeeting(meetingId, { recording_status: newStatus, recording_enabled: action === 'dispatch' });
      return { success: data.success, status: data.status, message: data.message };
    } catch (e: any) {
      return {
        success: false,
        error: e?.message || 'Failed to communicate with bot service.',
      };
    }
  };

  // ----------------------------------------------------------------------------
  // Role-Specific Workspaces Mutations
  // ----------------------------------------------------------------------------

  const addTransaction = async (txData: Omit<FinancialTransaction, 'id' | 'created_at' | 'updated_at'>) => {
    const now = new Date().toISOString();
    const newTx: FinancialTransaction = {
      ...txData,
      id: `tx-${Date.now()}`,
      created_at: now,
      updated_at: now,
      created_by: user?.id,
    };

    if (isLiveSupabase && user?.id) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('financial_transactions')
            .insert({
              amount: txData.amount,
              currency: txData.currency || 'TND',
              transaction_type: txData.transaction_type,
              category: txData.category,
              description: txData.description,
              date: txData.date || new Date().toISOString().split('T')[0],
              approval_status: txData.approval_status || 'pending',
              created_by: user.id,
            })
            .select('*')
            .single();

          if (!error && data) {
            setTransactions((prev) => [data as FinancialTransaction, ...prev]);
            return;
          }
        } catch (e: any) {
          console.warn('Failed to insert financial transaction to live db:', e?.message);
        }
      }
    }

    setTransactions((prev) => [newTx, ...prev]);
  };

  const approveTransaction = async (id: string, status: 'approved' | 'rejected') => {
    if (isLiveSupabase && isUuid(id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          await supabase
            .from('financial_transactions')
            .update({ approval_status: status })
            .eq('id', id);
        } catch (e: any) {
          console.warn('Failed to update financial transaction in live db:', e?.message);
        }
      }
    }

    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, approval_status: status, updated_at: new Date().toISOString() } : tx))
    );
  };

  const addBudget = async (bgtData: Omit<Budget, 'id' | 'created_at'>) => {
    const newBgt: Budget = {
      ...bgtData,
      id: `bgt-${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    if (isLiveSupabase) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('budgets')
            .insert({
              title: bgtData.title,
              category: bgtData.category,
              planned_amount: bgtData.planned_amount,
              currency: bgtData.currency || 'TND',
              period: bgtData.period || '2026-Q1',
            })
            .select('*')
            .single();

          if (!error && data) {
            setBudgets((prev) => [data as Budget, ...prev]);
            return;
          }
        } catch (e: any) {
          console.warn('Failed to insert budget to live db:', e?.message);
        }
      }
    }

    setBudgets((prev) => [newBgt, ...prev]);
  };

  const addPartner = async (partnerData: Omit<Partner, 'id' | 'created_at' | 'updated_at'>) => {
    const now = new Date().toISOString();
    const newPartner: Partner = {
      ...partnerData,
      id: `partner-${Date.now()}`,
      created_at: now,
      updated_at: now,
      created_by: user?.id,
    };

    if (isLiveSupabase && user?.id) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('partners')
            .insert({
              organization_name: partnerData.organization_name,
              contact_name: partnerData.contact_name || null,
              contact_email: partnerData.contact_email || null,
              contact_phone: partnerData.contact_phone || null,
              pipeline_stage: partnerData.pipeline_stage || 'lead',
              sponsorship_amount_tnd: partnerData.sponsorship_amount_tnd || 0,
              notes: partnerData.notes || null,
              created_by: user.id,
            })
            .select('*')
            .single();

          if (!error && data) {
            setPartners((prev) => [data as Partner, ...prev]);
            return;
          }
        } catch (e: any) {
          console.warn('Failed to insert partner to live db:', e?.message);
        }
      }
    }

    setPartners((prev) => [newPartner, ...prev]);
  };

  const updatePartnerStage = async (id: string, stage: Partner['pipeline_stage']) => {
    if (isLiveSupabase && isUuid(id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          await supabase
            .from('partners')
            .update({ pipeline_stage: stage })
            .eq('id', id);
        } catch (e: any) {
          console.warn('Failed to update partner stage in live db:', e?.message);
        }
      }
    }

    setPartners((prev) =>
      prev.map((p) => (p.id === id ? { ...p, pipeline_stage: stage, updated_at: new Date().toISOString() } : p))
    );
  };

  const addCampaign = async (campData: Omit<MarketingCampaign, 'id' | 'created_at' | 'updated_at'>) => {
    const now = new Date().toISOString();
    const newCamp: MarketingCampaign = {
      ...campData,
      id: `mkt-${Date.now()}`,
      created_at: now,
      updated_at: now,
      assigned_creator_id: user?.id,
    };

    if (isLiveSupabase && user?.id) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('marketing_campaigns')
            .insert({
              title: campData.title,
              platform: campData.platform,
              status: campData.status || 'draft',
              caption_draft: campData.caption_draft || null,
              planned_date: campData.planned_date || null,
              assigned_creator_id: user.id,
            })
            .select('*')
            .single();

          if (!error && data) {
            setCampaigns((prev) => [data as MarketingCampaign, ...prev]);
            return;
          }
        } catch (e: any) {
          console.warn('Failed to insert campaign to live db:', e?.message);
        }
      }
    }

    setCampaigns((prev) => [newCamp, ...prev]);
  };

  const updateCampaignStatus = async (id: string, status: MarketingCampaign['status']) => {
    if (isLiveSupabase && isUuid(id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          await supabase
            .from('marketing_campaigns')
            .update({ status })
            .eq('id', id);
        } catch (e: any) {
          console.warn('Failed to update campaign in live db:', e?.message);
        }
      }
    }

    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status, updated_at: new Date().toISOString() } : c))
    );
  };

  const addInitiative = async (initData: Omit<SustainabilityInitiative, 'id' | 'created_at' | 'updated_at'>) => {
    const now = new Date().toISOString();
    const newInit: SustainabilityInitiative = {
      ...initData,
      id: `sust-${Date.now()}`,
      created_at: now,
      updated_at: now,
      lead_id: user?.id,
    };

    if (isLiveSupabase && user?.id) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('sustainability_initiatives')
            .insert({
              title: initData.title,
              category: initData.category,
              status: initData.status || 'active',
              target_metric: initData.target_metric,
              current_metric: initData.current_metric || 0,
              metric_unit: initData.metric_unit,
              calculation_method: initData.calculation_method || null,
              lead_id: user.id,
            })
            .select('*')
            .single();

          if (!error && data) {
            setInitiatives((prev) => [data as SustainabilityInitiative, ...prev]);
            return;
          }
        } catch (e: any) {
          console.warn('Failed to insert initiative to live db:', e?.message);
        }
      }
    }

    setInitiatives((prev) => [newInit, ...prev]);
  };

  const updateInitiativeProgress = async (id: string, current: number) => {
    if (isLiveSupabase && isUuid(id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          await supabase
            .from('sustainability_initiatives')
            .update({ current_metric: current })
            .eq('id', id);
        } catch (e: any) {
          console.warn('Failed to update initiative progress in live db:', e?.message);
        }
      }
    }

    setInitiatives((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              current_metric: current,
              status: current >= i.target_metric ? 'completed' : i.status,
              updated_at: new Date().toISOString(),
            }
          : i
      )
    );
  };

  const addDecision = async (decData: Omit<Decision, 'id' | 'decided_at'>) => {
    const newDec: Decision = {
      ...decData,
      id: `dec-${Date.now()}`,
      decided_at: new Date().toISOString(),
    };

    if (isLiveSupabase) {
      const supabase = createClient();
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('decisions')
            .insert({
              title: decData.title,
              details: decData.details || null,
              status: decData.status || 'approved',
              meeting_id: isUuid(decData.meeting_id) ? decData.meeting_id : null,
              decided_at: new Date().toISOString(),
            })
            .select('*')
            .single();

          if (!error && data) {
            setDecisions((prev) => [data as Decision, ...prev]);
            return;
          }
        } catch (e: any) {
          console.warn('Failed to insert decision to live db:', e?.message);
        }
      }
    }

    setDecisions((prev) => [newDec, ...prev]);
  };

  const updateDecisionStatus = async (id: string, status: Decision['status']) => {
    if (isLiveSupabase && isUuid(id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          await supabase.from('decisions').update({ status }).eq('id', id);
        } catch (e: any) {
          console.warn('Failed to update decision status in live db:', e?.message);
        }
      }
    }

    setDecisions((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status } : d))
    );
  };

  const updateApplicationStatus = async (id: string, status: RecruitmentApplication['status'], notes?: string) => {
    if (isLiveSupabase && isUuid(id)) {
      const supabase = createClient();
      if (supabase) {
        try {
          await supabase
            .from('recruitment_applications')
            .update({
              status,
              hr_notes: notes || undefined,
            })
            .eq('id', id);
        } catch (e: any) {
          console.warn('Failed to update application status in live db:', e?.message);
        }
      }
    }

    setRecruitmentApps((prev) =>
      prev.map((app) => (app.id === id ? { ...app, status, hr_notes: notes || app.hr_notes } : app))
    );
  };

  const assignBureauPosition = async (positionKey: string, userIdOrName: string, memberName?: string): Promise<{ success: boolean; error?: string }> => {
    const supabase = createClient();
    
    // Look for matching user in members list
    const matchedMember = members.find((m) => m.id === userIdOrName || m.full_name.toLowerCase() === userIdOrName.toLowerCase());
    const finalName = memberName || matchedMember?.full_name || (userIdOrName === 'unassigned' ? 'Unassigned' : userIdOrName);
    const finalUserId = matchedMember?.id || (userIdOrName !== 'unassigned' ? userIdOrName : null);
    const finalAvatar = getSafeAvatar(matchedMember?.avatar_path);

    // Try server-side admin API route first for rock-solid authorization and transactional reliability
    try {
      const apiRes = await fetch('/api/admin/roles/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          positionKey,
          targetUserId: finalUserId || 'unassigned',
          memberName: finalName,
        }),
      });
      const apiData = await apiRes.json();
      if (!apiRes.ok || !apiData.success) {
        return { success: false, error: apiData?.error || 'Failed to update bureau assignment' };
      }

      // Server assignment succeeded! Update local state immediately and re-sync from Supabase
      setBureauMembers((prev) =>
        prev.map((bm) =>
          bm.position_key === positionKey
            ? {
                ...bm,
                member_name: finalName,
                avatar: finalAvatar,
                email: matchedMember?.email || (finalName === 'Unassigned' ? 'No officer assigned' : bm.email),
              }
            : bm
        )
      );

      await loadUserData();
      return { success: true };
    } catch (apiErr) {
      console.warn('Admin API route unavailable, proceeding with direct client:', apiErr);
    }

    if (supabase) {
      try {
        // Find position record
        const { data: pos, error: posErr } = await supabase
          .from('bureau_positions')
          .select('id, key, display_name')
          .eq('key', positionKey)
          .single();

        if (posErr) {
          console.error('Error finding bureau position:', posErr);
          return { success: false, error: posErr.message };
        }

        if (pos) {
          // Capture previous assignment for undo and audit logging
          const { data: prevAssign } = await supabase
            .from('user_bureau_positions')
            .select('user_id, profiles!user_bureau_positions_user_id_fkey(full_name)')
            .eq('position_id', pos.id)
            .maybeSingle();

          const prevUserId = prevAssign?.user_id || null;
          const prevMemberName = (prevAssign as any)?.profiles?.full_name || 'Unassigned';

          // Remove old assignment
          const { error: delErr } = await supabase
            .from('user_bureau_positions')
            .delete()
            .eq('position_id', pos.id);

          if (delErr) {
            console.error('Error clearing previous bureau position:', delErr);
          }

          if (finalUserId && isUuid(finalUserId)) {
            // Assign new member
            const { error: insErr } = await supabase
              .from('user_bureau_positions')
              .insert({
                position_id: pos.id,
                user_id: finalUserId,
                assigned_by: user?.id && isUuid(user.id) ? user.id : null,
              });

            if (insErr) {
              console.error('Error inserting new bureau assignment:', insErr);
              return { success: false, error: insErr.message };
            }

            // Ensure member has bureau role in user_roles
            const { data: bRole } = await supabase.from('roles').select('id').eq('key', 'bureau').single();
            if (bRole) {
              await supabase.from('user_roles').upsert({
                user_id: finalUserId,
                role_id: bRole.id,
              });
            }
          }

          // Write auditable and undoable transaction
          await supabase.from('audit_logs').insert({
            actor_id: user?.id && isUuid(user.id) ? user.id : null,
            action: 'ASSIGN_BUREAU_POSITION',
            entity_type: 'bureau_position',
            entity_id: pos.id,
            details: `Assigned ${finalName} to ${pos.display_name}`,
            previous_state: {
              position_key: positionKey,
              position_id: pos.id,
              position_name: pos.display_name,
              user_id: prevUserId,
              member_name: prevMemberName,
            },
            new_state: {
              position_key: positionKey,
              position_id: pos.id,
              position_name: pos.display_name,
              user_id: finalUserId,
              member_name: finalName,
            },
            can_undo: true,
            is_undone: false,
          });
        }
      } catch (err: any) {
        console.error('Error assigning bureau position in Supabase:', err);
        return { success: false, error: err?.message || 'Failed to update bureau position' };
      }
    }

    // Update local state
    setBureauMembers((prev) =>
      prev.map((bm) =>
        bm.position_key === positionKey
          ? {
              ...bm,
              member_name: finalName,
              avatar: finalAvatar,
            }
          : bm
      )
    );

    // If assigned member exists, grant them bureau role locally
    if (finalUserId) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === finalUserId
            ? {
                ...m,
                roles: [{ id: 'role-bureau', key: 'bureau', display_name: 'Bureau Officer' }],
              }
            : m
        )
      );
    }

    return { success: true };
  };

  const setUserRole = async (userId: string, roleKey: 'admin' | 'bureau' | 'member'): Promise<{ success: boolean; error?: string }> => {
    const supabase = createClient();
    const targetMember = members.find((m) => m.id === userId);
    const prevRole = targetMember?.roles?.[0]?.key || 'member';

    if (supabase && isUuid(userId)) {
      try {
        const { data: roleRow } = await supabase.from('roles').select('id').eq('key', roleKey).single();
        if (roleRow) {
          await supabase.from('user_roles').delete().eq('user_id', userId);
          await supabase.from('user_roles').insert({
            user_id: userId,
            role_id: roleRow.id,
            assigned_by: user?.id && isUuid(user.id) ? user.id : null,
          });

          // Log in audit_logs
          await supabase.from('audit_logs').insert({
            actor_id: user?.id && isUuid(user.id) ? user.id : null,
            action: 'ASSIGN_USER_ROLE',
            entity_type: 'user_role',
            entity_id: userId,
            details: `Changed role of ${targetMember?.full_name || 'member'} from ${prevRole.toUpperCase()} to ${roleKey.toUpperCase()}`,
            previous_state: {
              user_id: userId,
              member_name: targetMember?.full_name || 'Member',
              role: prevRole,
            },
            new_state: {
              user_id: userId,
              member_name: targetMember?.full_name || 'Member',
              role: roleKey,
            },
            can_undo: true,
            is_undone: false,
          });
        }
      } catch (err: any) {
        console.error('Error setting user role in Supabase:', err);
      }
    }

    // Update local members state
    setMembers((prev) =>
      prev.map((m) =>
        m.id === userId
          ? {
              ...m,
              roles: [{ id: `role-${roleKey}`, key: roleKey, display_name: roleKey.toUpperCase() }],
            }
          : m
      )
    );

    // If changing active user's role
    if (user && user.id === userId) {
      setActiveRole(roleKey);
    }

    return { success: true };
  };

  const updateProfileOnboarding = async (data: {
    fullName?: string;
    studentId: string;
    studyField: string;
    phone?: string;
    skills: string[];
    interestedDepartmentId?: string;
    impactPillars?: string[];
    availability?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    bio?: string;
    avatarPath?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const supabase = createClient();
    const dbPayload: Record<string, any> = {
      student_id: data.studentId,
      study_field: data.studyField,
      skills: data.skills,
      interested_department_id: data.interestedDepartmentId || null,
      bio: data.bio ?? user?.bio ?? '',
      updated_at: new Date().toISOString(),
    };
    if (data.fullName !== undefined && data.fullName.trim()) dbPayload.full_name = data.fullName.trim();
    if (data.phone !== undefined) dbPayload.phone = data.phone.trim() || null;
    if (data.impactPillars !== undefined) dbPayload.impact_pillars = data.impactPillars;
    if (data.availability !== undefined) dbPayload.availability = data.availability || null;
    if (data.linkedinUrl !== undefined) dbPayload.linkedin_url = data.linkedinUrl.trim() || null;
    if (data.githubUrl !== undefined) dbPayload.github_url = data.githubUrl.trim() || null;
    if (data.portfolioUrl !== undefined) dbPayload.portfolio_url = data.portfolioUrl.trim() || null;
    if (data.avatarPath !== undefined && data.avatarPath.trim()) dbPayload.avatar_path = data.avatarPath.trim();

    if (supabase && user?.id) {
      try {
        const { error } = await supabase.from('profiles').update(dbPayload).eq('id', user.id);

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }
      } catch (err: any) {
        setIsLoading(false);
        return { success: false, error: err?.message || 'Failed to update profile' };
      }
    }

    setUser((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        ...dbPayload,
      };
    });

    setMembers((prev) =>
      prev.map((m) => (m.id === user?.id ? { ...m, ...dbPayload } : m))
    );

    setNeedsOnboarding(false);
    setIsLoading(false);
    return { success: true };
  };

  // ----------------------------------------------------------------------------
  // Auth Operations
  // ----------------------------------------------------------------------------

  const signIn = async (email: string, pass: string) => {
    setIsLoading(true);
    const trimmedEmail = email.trim().toLowerCase();

    const supabase = createClient();
    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email: trimmedEmail, password: pass });
        if (!error && data?.user) {
          // Fetch user profile from Supabase
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profile) {
            setUser({
              ...INITIAL_USER,
              ...profile,
            });

            // Check if profile is complete
            if (!profile.student_id || !profile.study_field || !profile.skills || (profile.skills as string[]).length === 0) {
              setNeedsOnboarding(true);
            }
          }

          // Fetch user role
          const { data: roleRecords } = await supabase
            .from('user_roles')
            .select('role_id, roles(key, display_name)')
            .eq('user_id', data.user.id);

          if (roleRecords && roleRecords.length > 0) {
            const roleKey = (roleRecords[0].roles as any)?.key;
            if (roleKey === 'admin') setActiveRole('admin');
            else if (roleKey === 'bureau') setActiveRole('bureau');
            else setActiveRole('member');
          }

          setIsAuthenticated(true);
          setIsLoading(false);
          return { success: true };
        }

        setIsLoading(false);
        return { success: false, error: error?.message || 'Invalid login credentials' };
      } catch (err: any) {
        setIsLoading(false);
        return { success: false, error: err?.message || 'Authentication error occurred' };
      }
    }

    // Demo fallback authentication
    await new Promise((res) => setTimeout(res, 400));
    setIsLoading(false);
    if (!email || !pass) {
      return { success: false, error: 'Please enter both email and password.' };
    }
    setUser(INITIAL_USER);
    setIsAuthenticated(true);
    return { success: true };
  };

  const getAuthRedirectUrl = (path: string = '/auth/callback') => {
    if (typeof window !== 'undefined' && window.location.origin) {
      return `${window.location.origin}${path}`;
    }
    if (process.env.NEXT_PUBLIC_SITE_URL) {
      return `${process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')}${path}`;
    }
    if (process.env.NEXT_PUBLIC_VERCEL_URL) {
      return `https://${process.env.NEXT_PUBLIC_VERCEL_URL}${path}`;
    }
    return path;
  };

  const signInWithGoogle = async () => {
    const supabase = createClient();
    if (supabase) {
      try {
        const redirectUrl = getAuthRedirectUrl('/auth/callback');
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: redirectUrl,
            skipBrowserRedirect: true,
            queryParams: {
              access_type: 'offline',
              prompt: 'select_account',
            },
          },
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        if (data?.url && typeof window !== 'undefined') {
          window.location.assign(data.url);
          return { success: true };
        }

        setIsLoading(false);
        return { success: false, error: 'Could not generate Google sign-in URL. Please try email & password.' };
      } catch (err: any) {
        setIsLoading(false);
        return { success: false, error: err?.message || 'Failed to initialize Google authentication' };
      }
    }

    // Demo fallback
    await new Promise((res) => setTimeout(res, 400));
    setIsLoading(false);
    setUser(INITIAL_USER);
    setIsAuthenticated(true);
    setNeedsOnboarding(true);
    return { success: true };
  };

  const signUp = async (data: {
    fullName: string;
    email: string;
    password: string;
    studentId: string;
    studyField: string;
    phone?: string;
    skills?: string[];
    departmentId?: string;
    impactPillars?: string[];
    availability?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    bio?: string;
  }) => {
    setIsLoading(true);
    const supabase = createClient();
    if (supabase) {
      const { data: authData, error: authErr } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: getAuthRedirectUrl('/auth/callback'),
          data: {
            full_name: data.fullName,
            student_id: data.studentId,
            study_field: data.studyField,
          },
        },
      });

      if (authErr) {
        setIsLoading(false);
        return { success: false, error: authErr.message };
      }

      if (authData.user) {
        try {
          await supabase.from('profiles').upsert({
            id: authData.user.id,
            full_name: data.fullName,
            student_id: data.studentId,
            study_field: data.studyField,
            phone: data.phone?.trim() || null,
            skills: data.skills || ['Climate Action', 'Innovation'],
            interested_department_id: data.departmentId || null,
            impact_pillars: data.impactPillars || ['Zero Exclusion', 'Zero Carbon', 'Zero Poverty'],
            availability: data.availability || null,
            linkedin_url: data.linkedinUrl?.trim() || null,
            github_url: data.githubUrl?.trim() || null,
            bio: data.bio || '',
          });

          await supabase.from('club_memberships').upsert({
            user_id: authData.user.id,
            membership_status: 'pending',
          });

          // Ensure default role is 'member'
          const { data: memberRole } = await supabase.from('roles').select('id').eq('key', 'member').single();
          if (memberRole) {
            await supabase.from('user_roles').upsert({
              user_id: authData.user.id,
              role_id: memberRole.id,
            });
          }
        } catch {
          // Trigger handles automatic creation
        }

        const newMemberProfile: Profile = {
          id: authData.user.id,
          full_name: data.fullName,
          student_id: data.studentId,
          study_field: data.studyField,
          skills: data.skills || ['Climate Action', 'Innovation'],
          contact_preferences: { email: true, in_app: true },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          membership: {
            id: `mem-${Date.now()}`,
            user_id: authData.user.id,
            membership_status: 'pending',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          roles: [{ id: 'role-member', key: 'member', display_name: 'Club Member' }],
        };

        setMembers((prev) => [newMemberProfile, ...prev]);
        setUser(newMemberProfile);
        setActiveRole('member');
        setIsAuthenticated(true);
      }

      setIsLoading(false);
      return { success: true };
    }

    // Demo fallback signup
    await new Promise((res) => setTimeout(res, 400));
    setIsLoading(false);
    const newMemberProfile: Profile = {
      id: `usr-${Date.now()}`,
      full_name: data.fullName,
      student_id: data.studentId,
      study_field: data.studyField,
      skills: data.skills || ['Climate Action', 'Innovation'],
      contact_preferences: { email: true, in_app: true },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      membership: {
        id: `mem-${Date.now()}`,
        user_id: `usr-${Date.now()}`,
        membership_status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      roles: [{ id: 'role-member', key: 'member', display_name: 'Club Member' }],
    };
    setMembers((prev) => [newMemberProfile, ...prev]);
    setUser(newMemberProfile);
    setActiveRole('member');
    setIsAuthenticated(true);
    return { success: true };
  };

  const approveMembership = async (userId: string): Promise<{ success: boolean; error?: string }> => {
    const supabase = createClient();
    if (supabase && isUuid(userId)) {
      const { data: updated, error: updateErr } = await supabase
        .from('club_memberships')
        .update({
          membership_status: 'active',
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .select();

      if (updateErr) {
        return { success: false, error: updateErr.message };
      }

      if (!updated || updated.length === 0) {
        const { error: insertErr } = await supabase
          .from('club_memberships')
          .insert({
            user_id: userId,
            membership_status: 'active',
            updated_at: new Date().toISOString(),
          });
        if (insertErr) {
          return { success: false, error: insertErr.message };
        }
      }
    }

    setMembers((prev) =>
      prev.map((m) =>
        m.id === userId
          ? {
              ...m,
              membership: {
                ...(m.membership || {
                  id: `mem-${userId}`,
                  user_id: userId,
                  created_at: new Date().toISOString(),
                }),
                membership_status: 'active',
                updated_at: new Date().toISOString(),
              },
            }
          : m
      )
    );

    if (user?.id === userId) {
      setIsApproved(true);
    }

    return { success: true };
  };

  const rejectMembership = async (userId: string): Promise<{ success: boolean; error?: string }> => {
    const supabase = createClient();
    if (supabase && isUuid(userId)) {
      const { data: updated, error: updateErr } = await supabase
        .from('club_memberships')
        .update({
          membership_status: 'suspended',
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)
        .select();

      if (updateErr) {
        return { success: false, error: updateErr.message };
      }

      if (!updated || updated.length === 0) {
        const { error: insertErr } = await supabase
          .from('club_memberships')
          .insert({
            user_id: userId,
            membership_status: 'suspended',
            updated_at: new Date().toISOString(),
          });
        if (insertErr) {
          return { success: false, error: insertErr.message };
        }
      }
    }

    setMembers((prev) =>
      prev.map((m) =>
        m.id === userId
          ? {
              ...m,
              membership: {
                ...(m.membership || {
                  id: `mem-${userId}`,
                  user_id: userId,
                  created_at: new Date().toISOString(),
                }),
                membership_status: 'suspended',
                updated_at: new Date().toISOString(),
              },
            }
          : m
      )
    );

    if (user?.id === userId) {
      setIsApproved(false);
    }

    return { success: true };
  };

  // =========================================================================
  // HR & MEMBER MANAGEMENT FUNCTIONS
  // =========================================================================
  const removeMember = async (userId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/members/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove', userId, reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to remove member' };
      }

      setMembers((prev) =>
        prev.map((m) =>
          m.id === userId
            ? {
                ...m,
                membership: {
                  ...(m.membership || { id: `mem-${userId}`, user_id: userId, created_at: new Date().toISOString() }),
                  membership_status: 'removed',
                  removal_reason: reason,
                  updated_at: new Date().toISOString(),
                },
              }
            : m
        )
      );

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error removing member' };
    }
  };

  const suspendMember = async (userId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/members/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'suspend', userId, reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to suspend member' };
      }

      setMembers((prev) =>
        prev.map((m) =>
          m.id === userId
            ? {
                ...m,
                membership: {
                  ...(m.membership || { id: `mem-${userId}`, user_id: userId, created_at: new Date().toISOString() }),
                  membership_status: 'suspended',
                  suspension_reason: reason,
                  updated_at: new Date().toISOString(),
                },
              }
            : m
        )
      );

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error suspending member' };
    }
  };

  const reactivateMember = async (userId: string, reason?: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/members/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reactivate', userId, reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to reactivate member' };
      }

      setMembers((prev) =>
        prev.map((m) =>
          m.id === userId
            ? {
                ...m,
                membership: {
                  ...(m.membership || { id: `mem-${userId}`, user_id: userId, created_at: new Date().toISOString() }),
                  membership_status: 'active',
                  suspension_reason: undefined,
                  removal_reason: undefined,
                  updated_at: new Date().toISOString(),
                },
              }
            : m
        )
      );

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error reactivating member' };
    }
  };

  const deleteMemberAccount = async (
    userId: string,
    reason: string,
    permanent?: boolean
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/members/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete_account', userId, reason, permanent }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to delete member account' };
      }

      if (permanent) {
        setMembers((prev) => prev.filter((m) => m.id !== userId));
      } else {
        setMembers((prev) =>
          prev.map((m) =>
            m.id === userId
              ? {
                  ...m,
                  membership: {
                    ...(m.membership || { id: `mem-${userId}`, user_id: userId, created_at: new Date().toISOString() }),
                    membership_status: 'removed',
                    removal_reason: reason,
                    is_deleted: true,
                    updated_at: new Date().toISOString(),
                  },
                }
              : m
          )
        );
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error deleting account' };
    }
  };

  // =========================================================================
  // EVENT MANAGEMENT FUNCTIONS
  // =========================================================================
  const editEvent = async (
    eventId: string,
    updates: Partial<EventItem>,
    reason?: string
  ): Promise<{ success: boolean; error?: string; event?: EventItem }> => {
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates, reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to update event' };
      }

      if (data.event) {
        setEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, ...data.event } : e)));
      }

      return { success: true, event: data.event };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error updating event' };
    }
  };

  const deleteEvent = async (eventId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to delete event' };
      }

      setEvents((prev) => prev.filter((e) => e.id !== eventId));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error deleting event' };
    }
  };

  const restoreEvent = async (eventId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to restore event' };
      }

      // Re-fetch events
      const supabase = createClient();
      if (supabase) {
        const { data: refreshed } = await supabase
          .from('events')
          .select('*, organizer:profiles!events_organizer_id_fkey(*), department:departments(*)')
          .order('starts_at', { ascending: true });
        if (refreshed) setEvents(refreshed);
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error restoring event' };
    }
  };

  // =========================================================================
  // MEETING MANAGEMENT FUNCTIONS
  // =========================================================================
  const editMeeting = async (
    meetingId: string,
    updates: Partial<Meeting>,
    reason?: string
  ): Promise<{ success: boolean; error?: string; meeting?: Meeting }> => {
    try {
      const res = await fetch(`/api/meetings/${meetingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates, reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to update meeting' };
      }

      if (data.meeting) {
        setMeetings((prev) => prev.map((m) => (m.id === meetingId ? { ...m, ...data.meeting } : m)));
      }

      return { success: true, meeting: data.meeting };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error updating meeting' };
    }
  };

  const deleteMeeting = async (meetingId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/meetings/${meetingId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to delete meeting' };
      }

      setMeetings((prev) => prev.filter((m) => m.id !== meetingId));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error deleting meeting' };
    }
  };

  const restoreMeeting = async (meetingId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/meetings/${meetingId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to restore meeting' };
      }

      if (data.meeting) {
        setMeetings((prev) => [data.meeting, ...prev.filter((m) => m.id !== meetingId)]);
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error restoring meeting' };
    }
  };

  // =========================================================================
  // TASK MANAGEMENT FUNCTIONS
  // =========================================================================
  const editTask = async (
    taskId: string,
    updates: Partial<Task>,
    reason?: string
  ): Promise<{ success: boolean; error?: string; task?: Task }> => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates, reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to update task' };
      }

      if (data.task) {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, ...data.task } : t)));
      }

      return { success: true, task: data.task };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error updating task' };
    }
  };

  const deleteTask = async (taskId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to delete task' };
      }

      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error deleting task' };
    }
  };

  const restoreTask = async (taskId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to restore task' };
      }

      if (data.task) {
        setTasks((prev) => [data.task, ...prev.filter((t) => t.id !== taskId)]);
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error restoring task' };
    }
  };

  // =========================================================================
  // PROJECT MANAGEMENT FUNCTIONS
  // =========================================================================
  const editProject = async (
    projectId: string,
    updates: Partial<Project>,
    reason?: string
  ): Promise<{ success: boolean; error?: string; project?: Project }> => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates, reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to update project' };
      }

      if (data.project) {
        setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, ...data.project } : p)));
      }

      return { success: true, project: data.project };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error updating project' };
    }
  };

  const deleteProject = async (projectId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to delete project' };
      }

      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error deleting project' };
    }
  };

  const restoreProject = async (projectId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to restore project' };
      }

      if (data.project) {
        setProjects((prev) => [data.project, ...prev.filter((p) => p.id !== projectId)]);
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error restoring project' };
    }
  };

  // =========================================================================
  // RECYCLE BIN FUNCTIONS
  // =========================================================================
  const restoreRecycleBinRecord = async (
    entityType: string,
    recordId: string,
    reason?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/recycle-bin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore', entityType, recordId, reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to restore record' };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error restoring record' };
    }
  };

  const permanentPurgeRecord = async (
    entityType: string,
    recordId: string,
    reason?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/recycle-bin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'permanent_delete', entityType, recordId, reason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Failed to purge record' };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error purging record' };
    }
  };

  const updateUserProfile = async (updates: {
    fullName?: string;
    studentId?: string;
    studyField?: string;
    phone?: string;
    interestedDepartmentId?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    availability?: string;
    impactPillars?: string[];
    bio?: string;
    skills?: string[];
    avatarPath?: string;
    contactPreferences?: { email: boolean; in_app: boolean };
  }): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const supabase = createClient();

    const dbUpdates: any = {};
    if (updates.fullName !== undefined) dbUpdates.full_name = updates.fullName;
    if (updates.studentId !== undefined) dbUpdates.student_id = updates.studentId;
    if (updates.studyField !== undefined) dbUpdates.study_field = updates.studyField;
    if (updates.phone !== undefined) dbUpdates.phone = updates.phone.trim() || null;
    if (updates.interestedDepartmentId !== undefined) dbUpdates.interested_department_id = updates.interestedDepartmentId || null;
    if (updates.linkedinUrl !== undefined) dbUpdates.linkedin_url = updates.linkedinUrl.trim() || null;
    if (updates.githubUrl !== undefined) dbUpdates.github_url = updates.githubUrl.trim() || null;
    if (updates.portfolioUrl !== undefined) dbUpdates.portfolio_url = updates.portfolioUrl.trim() || null;
    if (updates.availability !== undefined) dbUpdates.availability = updates.availability || null;
    if (updates.impactPillars !== undefined) dbUpdates.impact_pillars = updates.impactPillars;
    if (updates.bio !== undefined) dbUpdates.bio = updates.bio;
    if (updates.skills !== undefined) dbUpdates.skills = updates.skills;
    if (updates.avatarPath !== undefined) dbUpdates.avatar_path = updates.avatarPath;
    if (updates.contactPreferences !== undefined) dbUpdates.contact_preferences = updates.contactPreferences;
    dbUpdates.updated_at = new Date().toISOString();

    if (supabase && user?.id && isUuid(user.id)) {
      const { error } = await supabase
        .from('profiles')
        .update(dbUpdates)
        .eq('id', user.id);

      if (error) {
        setIsLoading(false);
        return { success: false, error: error.message };
      }
    }

    setUser((prev: any) => {
      if (!prev) return prev;
      return {
        ...prev,
        ...dbUpdates,
      };
    });

    setMembers((prev) =>
      prev.map((m) => (m.id === user?.id ? { ...m, ...dbUpdates } : m))
    );

    setIsLoading(false);
    return { success: true };
  };

  const uploadAvatar = async (file: File): Promise<{ success: boolean; url?: string; error?: string }> => {
    try {
      if (!file) {
        return { success: false, error: 'No image file was selected.' };
      }

      if (!file.type.startsWith('image/')) {
        return { success: false, error: 'Unsupported format. Please select an image file (PNG, JPG, WEBP).' };
      }

      if (file.size > 5 * 1024 * 1024) {
        return { success: false, error: 'Image size exceeds maximum limit of 5MB.' };
      }

      setIsLoading(true);
      const supabase = createClient();
      let publicUrl = '';

      if (supabase && user?.id && isUuid(user.id)) {
        const fileExt = file.name.split('.').pop() || 'jpg';
        const sanitized = file.name.replace(/[^a-zA-Z0-9]/g, '_');
        const filePath = `${user.id}/${Date.now()}_${sanitized}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true,
          });

        if (uploadError) {
          console.warn('Storage bucket upload notice, falling back to data URL:', uploadError.message);
          publicUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        } else {
          const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
          publicUrl = urlData.publicUrl;
        }
      } else {
        publicUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }

      const saveRes = await updateUserProfile({ avatarPath: publicUrl });
      setIsLoading(false);
      if (!saveRes.success) {
        return { success: false, error: saveRes.error };
      }

      return { success: true, url: publicUrl };
    } catch (err: any) {
      setIsLoading(false);
      console.error('Error in uploadAvatar:', err);
      return { success: false, error: err?.message || 'Failed to upload image' };
    }
  };

  const signOut = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    setUser(null);
    if (typeof window !== 'undefined') {
      window.location.assign('/login');
    }
  };

  const resetPassword = async (email: string) => {
    const supabase = createClient();
    if (supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: getAuthRedirectUrl('/reset-password'),
      });
      if (error) return { success: false, error: error.message };
      return { success: true };
    }
    await new Promise((res) => setTimeout(res, 300));
    return { success: true };
  };

  const isRealAdmin = Boolean(
    isSuperAdminEmail(user?.email) ||
    Boolean(user?.student_id?.toUpperCase().startsWith('ISIMS-ADMIN'))
  );

  const effectiveAdmin = isRealAdmin
    ? activeRole === 'admin'
    : (activeRole === 'admin' && Boolean(user?.student_id?.toUpperCase().startsWith('ISIMS-ADMIN')));

  const effectiveBureauPositions = activeRole === 'bureau'
    ? (activeBureauPosition !== 'all' ? [activeBureauPosition] : (userBureauPositions.length > 0 ? userBureauPositions : ['all']))
    : [];

  return (
    <AuthContext.Provider
      value={{
        user,
        activeRole,
        setActiveRole,
        activeBureauPosition,
        setActiveBureauPosition,
        userBureauPositions: effectiveBureauPositions,
        isAuthenticated,
        isApproved,
        isLoading,
        isLiveSupabase,
        isAdmin: effectiveAdmin,
        isRealAdmin,
        tasks,
        projects,
        events,
        meetings,
        announcements,
        notifications,
        unreadNotificationCount,
        emailPreferences,
        updateEmailPreferences,
        createInAppNotification,
        deleteNotification,
        clearAllNotifications,
        documents,
        departments,
        members,
        auditLogs,
        memberXpList,
        currentUserXp,
        xpTransactions,
        xpRules,
        userAchievements,
        bureauMembers,
        transactions,
        budgets,
        partners,
        campaigns,
        initiatives,
        decisions,
        recruitmentApps,
        toggleTaskDone,
        startTask,
        submitTaskForVerification,
        verifyTask,
        adminAdjustXp,
        updateXpRule,
        refreshXpData,
        addTask,
        updateTask,
        addProject,
        registerEvent,
        toggleChecklistItem,
        markNotificationRead,
        markAllNotificationsRead,
        addAnnouncement,
        addDocument,
        addMeeting,
        updateMeeting,
        addMeetingRecording,
        addMeetingTranscript,
        updateMeetingSummary,
        createTaskFromMeetingAction,
        dispatchMeetingRecordingBot,
        addTransaction,
        approveTransaction,
        addBudget,
        addPartner,
        updatePartnerStage,
        addCampaign,
        updateCampaignStatus,
        addInitiative,
        updateInitiativeProgress,
        addDecision,
        updateDecisionStatus,
        updateApplicationStatus,
        assignBureauPosition,
        setUserRole,
        approveMembership,
        rejectMembership,
        removeMember,
        suspendMember,
        reactivateMember,
        deleteMemberAccount,
        editEvent,
        deleteEvent,
        restoreEvent,
        editMeeting,
        deleteMeeting,
        restoreMeeting,
        editTask,
        deleteTask,
        restoreTask,
        editProject,
        deleteProject,
        restoreProject,
        restoreRecycleBinRecord,
        permanentPurgeRecord,
        updateUserProfile,
        uploadAvatar,
        needsOnboarding,
        setNeedsOnboarding,
        updateProfileOnboarding,
        signIn,
        signInWithGoogle,
        signUp,
        signOut,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
