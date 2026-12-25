import type {
  Achievement,
  Announcement,
  AttendanceRecord,
  AttendanceStatus,
  Club,
  ClubMeeting,
  ClubTask,
  PlatformEvent,
  PlatformState,
  TaskPriority,
  TaskStatus,
  User,
} from '@/types/platform';
import { getAuthorizedClubWorkspaces, type AuthorizedClubWorkspace } from '@/utils/permissions';

/**
 * Backend-ready selector/service layer for the Club Member Dashboard.
 * Every selector is strictly scoped to an authorized `clubId` and `user.id`.
 */

export interface MemberTaskView {
  task: ClubTask;
  assignedByName: string;
  isOverdue: boolean;
}

export interface MemberMeetingView {
  meeting: ClubMeeting;
  isPast: boolean;
  myAttendance: AttendanceRecord | null;
}

export interface MemberAttendanceView {
  record: AttendanceRecord;
  meeting: ClubMeeting | null;
}

export interface MemberAttendanceSummary {
  total: number;
  present: number;
  absent: number;
  excused: number;
  percentage: number | null;
}

/**
 * Member-safe directory entry strictly limited to fields ordinary club members
 * are permitted to view (excludes roll number, personal email, and phone).
 */
export interface MemberDirectoryEntry {
  membershipId: string;
  userId: string;
  name: string;
  avatarInitials: string;
  department: string;
  year: string;
  designation: string;
  role: 'member' | 'club_admin';
  joinedAt: string;
}

export interface ClubDocumentPlaceholder {
  id: string;
  clubId: string;
  title: string;
  description: string;
  fileType: string;
  uploadedAt: string;
  url?: string;
}

export function getMemberWorkspaces(
  state: PlatformState,
  user: User | null
): AuthorizedClubWorkspace[] {
  return getAuthorizedClubWorkspaces(user, state.memberships, state.clubs, 'member');
}

export function getMemberActiveClub(
  state: PlatformState,
  clubId: string
): Club | null {
  return state.clubs.find((c) => c.id === clubId) ?? null;
}

export function getMemberTasksForClub(
  state: PlatformState,
  user: User,
  clubId: string
): MemberTaskView[] {
  const today = new Date().toISOString().slice(0, 10);
  return state.tasks
    .filter((t) => t.clubId === clubId && t.assignedToUserId === user.id)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .map((task) => {
      const assigner = state.users.find((u) => u.id === task.assignedByUserId);
      const isOverdue =
        task.status === 'Overdue' ||
        (task.status !== 'Completed' && task.deadline < today);
      return {
        task,
        assignedByName: assigner?.name ?? 'Club Executive',
        isOverdue,
      };
    });
}

export function getMemberMeetingsForClub(
  state: PlatformState,
  user: User,
  clubId: string
): MemberMeetingView[] {
  const today = new Date().toISOString().slice(0, 10);
  return state.meetings
    .filter((m) => m.clubId === clubId)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((meeting) => {
      const myAttendance =
        state.attendance.find(
          (a) =>
            a.meetingId === meeting.id &&
            a.clubId === clubId &&
            a.userId === user.id
        ) ?? null;
      return {
        meeting,
        isPast: meeting.date < today,
        myAttendance,
      };
    });
}

/**
 * Strictly personal attendance records for the signed-in member inside the selected club.
 */
export function getMemberAttendanceForClub(
  state: PlatformState,
  user: User,
  clubId: string
): MemberAttendanceView[] {
  return state.attendance
    .filter((a) => a.clubId === clubId && a.userId === user.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((record) => ({
      record,
      meeting: state.meetings.find((m) => m.id === record.meetingId) ?? null,
    }));
}

export function computeAttendanceSummary(
  records: MemberAttendanceView[]
): MemberAttendanceSummary {
  const total = records.length;
  const present = records.filter((r) => r.record.status === 'Present').length;
  const absent = records.filter((r) => r.record.status === 'Absent').length;
  const excused = records.filter((r) => r.record.status === 'Excused').length;
  return {
    total,
    present,
    absent,
    excused,
    percentage: total > 0 ? Math.round((present / total) * 100) : null,
  };
}

/**
 * Club-scoped announcements visible to authorized members of `clubId`
 * (includes both internal `Members` notices and `Public` notices published by that club).
 */
export function getMemberAnnouncementsForClub(
  state: PlatformState,
  clubId: string
): Announcement[] {
  return [...state.announcements]
    .filter((a) => a.clubId === clubId && !a.archived)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getClubAchievements(
  state: PlatformState,
  clubId: string
): Achievement[] {
  return [...state.achievements]
    .filter((a) => a.clubId === clubId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getClubEventsForMember(
  state: PlatformState,
  clubId: string
): PlatformEvent[] {
  return [...state.events]
    .filter((e) => !e.archived && e.clubId === clubId)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Approved active member directory for a selected club.
 * Excludes roll numbers, personal emails, and phone numbers for member privacy.
 */
export function getClubMemberDirectory(
  state: PlatformState,
  clubId: string
): MemberDirectoryEntry[] {
  return state.memberships
    .filter((m) => m.clubId === clubId && m.status === 'active')
    .map((m): MemberDirectoryEntry | null => {
      const user = state.users.find((u) => u.id === m.userId);
      if (!user || user.accountStatus === 'inactive') return null;
      return {
        membershipId: m.id,
        userId: user.id,
        name: user.name,
        avatarInitials: user.avatarInitials,
        department: user.department,
        year: user.year,
        designation: m.designation,
        role: m.role,
        joinedAt: m.joinedAt,
      };
    })
    .filter((entry): entry is MemberDirectoryEntry => entry !== null)
    .sort((a, b) => {
      if (a.role !== b.role) return a.role === 'club_admin' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
}

export function getClubExecutiveBody(
  state: PlatformState,
  clubId: string
): MemberDirectoryEntry[] {
  return getClubMemberDirectory(state, clubId).filter(
    (entry) => entry.role === 'club_admin'
  );
}

/**
 * Document storage is not yet modeled in PlatformState/backend.
 * Returns an empty list intentionally rather than fabricating download links.
 */
export function getClubDocuments(_clubId: string): ClubDocumentPlaceholder[] {
  return [];
}

export function getTaskStatusTone(
  status: TaskStatus
): 'success' | 'warning' | 'danger' | 'primary' | 'default' {
  switch (status) {
    case 'Completed':
      return 'success';
    case 'In Progress':
      return 'primary';
    case 'Overdue':
      return 'danger';
    case 'Pending':
      return 'warning';
  }
}

export function getTaskPriorityTone(
  priority: TaskPriority
): 'danger' | 'warning' | 'primary' | 'default' {
  switch (priority) {
    case 'Urgent':
      return 'danger';
    case 'High':
      return 'warning';
    case 'Medium':
      return 'primary';
    case 'Low':
      return 'default';
  }
}

export function getAttendanceTone(
  status: AttendanceStatus
): 'success' | 'warning' | 'danger' {
  switch (status) {
    case 'Present':
      return 'success';
    case 'Excused':
      return 'warning';
    case 'Absent':
      return 'danger';
  }
}
