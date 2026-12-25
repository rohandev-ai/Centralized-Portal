import type {
  Club,
  ClubAdminPermission,
  ClubHandoverRecord,
  ClubMembership,
  HandoverChecklistItem,
  PlatformState,
  User,
} from '@/types/platform';

/**
 * Human-readable labels & descriptions for every granular Club Admin / EB permission.
 */
export const CLUB_PERMISSION_METADATA: Record<
  ClubAdminPermission,
  { label: string; description: string }
> = {
  manage_members: {
    label: 'Manage Members',
    description: 'Update member designations, active status, and roster records.',
  },
  manage_inductions: {
    label: 'Manage Inductions',
    description: 'Create, edit, open, close, and archive induction cycles.',
  },
  manage_applications: {
    label: 'Review Applications',
    description: 'Review applicants, update statuses, and confirm approved memberships.',
  },
  manage_events: {
    label: 'Manage Events',
    description: 'Create, edit, configure external eligibility, and archive club events.',
  },
  manage_registrations: {
    label: 'Manage Registrations',
    description: 'Review student/external participants, update statuses, and export lists.',
  },
  manage_announcements: {
    label: 'Manage Announcements',
    description: 'Create, edit, archive, and publish public or members-only notices.',
  },
  manage_tasks: {
    label: 'Manage Tasks',
    description: 'Assign tasks to members, set deadlines/priorities, and track progress.',
  },
  manage_meetings: {
    label: 'Manage Meetings',
    description: 'Schedule and edit meetings, venues, links, and agendas.',
  },
  manage_attendance: {
    label: 'Manage Attendance',
    description: 'Record and review member attendance across club meetings.',
  },
  view_reports: {
    label: 'View Reports',
    description: 'Access club-level membership, application, task, and event summaries.',
  },
  manage_archives: {
    label: 'Manage Archives',
    description: 'Browse and restore archived events, inductions, members, and notices.',
  },
  manage_handover: {
    label: 'Manage Handover',
    description: 'Maintain EB handover notes and transition checklists.',
  },
  manage_club_settings: {
    label: 'Manage Club Settings',
    description: 'Edit core club profile details.',
  },
  manage_eb_permissions: {
    label: 'Manage EB Permissions',
    description: 'Promote/demote EB accounts and delegate permissions you already hold.',
  },
};

export interface ClubRosterRow {
  membership: ClubMembership;
  user: User;
}

export function getClubById(state: PlatformState, clubId: string): Club | null {
  return state.clubs.find((c) => c.id === clubId) ?? null;
}

export function getClubRoster(state: PlatformState, clubId: string): ClubRosterRow[] {
  return state.memberships
    .filter((m) => m.clubId === clubId)
    .map((membership) => {
      const user = state.users.find((u) => u.id === membership.userId);
      return user ? { membership, user } : null;
    })
    .filter((row): row is ClubRosterRow => row !== null)
    .sort((a, b) => {
      if (a.membership.status !== b.membership.status) {
        return a.membership.status === 'active' ? -1 : 1;
      }
      if (a.membership.role !== b.membership.role) {
        return a.membership.role === 'club_admin' ? -1 : 1;
      }
      return a.user.name.localeCompare(b.user.name);
    });
}

export const DEFAULT_HANDOVER_CHECKLIST: HandoverChecklistItem[] = [
  { id: 'chk-roster', label: 'Verify active member roster and designations', done: false },
  { id: 'chk-apps', label: 'Resolve all pending induction applications', done: false },
  { id: 'chk-tasks', label: 'Close or reassign open member tasks', done: false },
  { id: 'chk-events', label: 'Archive completed events and reconcile registrations', done: false },
  { id: 'chk-eb', label: 'Transfer authorized EB permissions to incoming team', done: false },
];

export function getClubHandoverRecord(
  state: PlatformState,
  clubId: string
): ClubHandoverRecord {
  const existing = state.handoverRecords?.find((r) => r.clubId === clubId);
  if (existing) return existing;
  return {
    clubId,
    notes: '',
    checklist: DEFAULT_HANDOVER_CHECKLIST.map((item) => ({ ...item })),
    updatedAt: '',
    updatedByName: 'Not saved yet',
  };
}
