import type {
  Club,
  ClubAdminPermission,
  ClubMembership,
  ClubRole,
  DashboardRole,
  PlatformEvent,
  User,
} from '../types/platform';

/**
 * NOTE: Client-side helpers below are strictly UX guards for the frontend prototype.
 * Real authorization and club isolation must be enforced server-side against
 * authenticated user records and club membership ACLs.
 */

export const ALL_CLUB_ADMIN_PERMISSIONS: readonly ClubAdminPermission[] = [
  'manage_members',
  'manage_inductions',
  'manage_applications',
  'manage_events',
  'manage_registrations',
  'manage_announcements',
  'manage_tasks',
  'manage_meetings',
  'manage_attendance',
  'view_reports',
  'manage_archives',
  'manage_handover',
  'manage_club_settings',
  'manage_eb_permissions',
];

export const DEFAULT_CLUB_EB_PERMISSIONS: readonly ClubAdminPermission[] = [
  'manage_members',
  'manage_inductions',
  'manage_applications',
  'manage_events',
  'manage_registrations',
  'manage_announcements',
  'manage_tasks',
  'manage_meetings',
  'manage_attendance',
  'view_reports',
  'manage_archives',
];

export interface AuthorizedClubWorkspace {
  club: Club;
  membership: ClubMembership | null;
  role: ClubRole | 'super_admin';
  designation: string;
  permissions: ClubAdminPermission[];
}

export function getUserMemberships(
  userId: string,
  memberships: ClubMembership[]
): ClubMembership[] {
  return memberships.filter((m) => m.userId === userId && m.status === 'active');
}

export function getUserClubMembership(
  user: User | null,
  clubId: string,
  memberships: ClubMembership[]
): ClubMembership | null {
  if (!user) return null;
  return (
    memberships.find(
      (m) => m.userId === user.id && m.clubId === clubId && m.status === 'active'
    ) ?? null
  );
}

export function getUserClubRole(
  user: User | null,
  clubId: string,
  memberships: ClubMembership[]
): ClubRole | null {
  return getUserClubMembership(user, clubId, memberships)?.role ?? null;
}

export function getUserClubPermissions(
  user: User | null,
  clubId: string,
  memberships: ClubMembership[]
): ClubAdminPermission[] {
  if (!user) return [];
  if (user.platformRole === 'super_admin') {
    return [...ALL_CLUB_ADMIN_PERMISSIONS];
  }
  const membership = getUserClubMembership(user, clubId, memberships);
  if (!membership || membership.role !== 'club_admin') return [];
  return membership.permissions ?? [...DEFAULT_CLUB_EB_PERMISSIONS];
}

export function hasClubPermission(
  user: User | null,
  clubId: string,
  permission: ClubAdminPermission,
  memberships: ClubMembership[]
): boolean {
  if (!user) return false;
  if (user.platformRole === 'super_admin') return true;
  return getUserClubPermissions(user, clubId, memberships).includes(permission);
}

export function canAccessClubWorkspace(
  user: User | null,
  clubId: string,
  memberships: ClubMembership[]
): boolean {
  if (!user) return false;
  if (user.platformRole === 'super_admin') return true;
  return getUserClubRole(user, clubId, memberships) !== null;
}

export function canManageClub(
  user: User | null,
  clubId: string,
  memberships: ClubMembership[]
): boolean {
  if (!user) return false;
  if (user.platformRole === 'super_admin') return true;
  return getUserClubRole(user, clubId, memberships) === 'club_admin';
}

export function getMemberClubIds(
  user: User | null,
  memberships: ClubMembership[],
  allClubs: Club[]
): string[] {
  if (!user) return [];
  if (user.platformRole === 'super_admin') return allClubs.map((c) => c.id);
  return getUserMemberships(user.id, memberships).map((m) => m.clubId);
}

export function getManagedClubIds(
  user: User | null,
  memberships: ClubMembership[],
  allClubs: Club[]
): string[] {
  if (!user) return [];
  if (user.platformRole === 'super_admin') return allClubs.map((c) => c.id);
  return getUserMemberships(user.id, memberships)
    .filter((m) => m.role === 'club_admin')
    .map((m) => m.clubId);
}

export function getAuthorizedClubWorkspaces(
  user: User | null,
  memberships: ClubMembership[],
  clubs: Club[],
  scope: 'member' | 'club_admin'
): AuthorizedClubWorkspace[] {
  if (!user) return [];

  if (user.platformRole === 'super_admin') {
    return clubs.map((club) => ({
      club,
      membership: getUserClubMembership(user, club.id, memberships),
      role: 'super_admin',
      designation: 'Super Admin Oversight',
      permissions: [...ALL_CLUB_ADMIN_PERMISSIONS],
    }));
  }

  return getUserMemberships(user.id, memberships)
    .filter((m) => (scope === 'club_admin' ? m.role === 'club_admin' : true))
    .map((membership): AuthorizedClubWorkspace | null => {
      const club = clubs.find((c) => c.id === membership.clubId);
      if (!club) return null;
      return {
        club,
        membership,
        role: membership.role,
        designation: membership.designation,
        permissions:
          membership.role === 'club_admin'
            ? membership.permissions ?? [...DEFAULT_CLUB_EB_PERMISSIONS]
            : [],
      };
    })
    .filter((item): item is AuthorizedClubWorkspace => item !== null);
}

export function canManageEvent(
  user: User | null,
  event: PlatformEvent,
  memberships: ClubMembership[]
): boolean {
  return hasClubPermission(user, event.clubId, 'manage_events', memberships);
}

export function canAccessSuperAdmin(user: User | null): boolean {
  if (!user) return false;
  return user.platformRole === 'super_admin';
}

export function canAccessDashboardRole(
  user: User | null,
  role: DashboardRole,
  memberships: ClubMembership[],
  clubId?: string
): boolean {
  if (!user) return false;
  if (user.platformRole === 'super_admin') return true;

  switch (role) {
    case 'external':
      return user.platformRole === 'external';
    case 'student':
      return user.platformRole === 'student';
    case 'member':
      if (clubId) return canAccessClubWorkspace(user, clubId, memberships);
      return getUserMemberships(user.id, memberships).length > 0;
    case 'club_admin':
      if (clubId) return canManageClub(user, clubId, memberships);
      return getUserMemberships(user.id, memberships).some(
        (m) => m.role === 'club_admin'
      );
    case 'super_admin':
      return false;
  }
}

export function resolvePrimaryDashboardRole(
  user: User,
  memberships: ClubMembership[]
): DashboardRole {
  if (user.platformRole === 'super_admin') return 'super_admin';
  if (user.platformRole === 'external') return 'external';

  const active = getUserMemberships(user.id, memberships);
  if (active.some((m) => m.role === 'club_admin')) return 'club_admin';
  if (active.length > 0) return 'member';
  return 'student';
}

export function getDefaultDashboardRoute(
  user: User,
  memberships: ClubMembership[]
): string {
  if (user.platformRole === 'super_admin') return '/super-admin';
  if (user.platformRole === 'external') return '/external/events';

  const active = getUserMemberships(user.id, memberships);
  const adminMembership = active.find((m) => m.role === 'club_admin');
  if (adminMembership) return `/club-admin/${adminMembership.clubId}`;

  const memberMembership = active[0];
  if (memberMembership) return '/member';

  return '/student/clubs';
}

export function getEventLifecycle(
  event: PlatformEvent
): 'Upcoming' | 'Ongoing' | 'Completed' {
  if (event.lifecycleOverride) return event.lifecycleOverride;
  const today = new Date().toISOString().slice(0, 10);
  if (event.date < today) return 'Completed';
  if (event.date === today) return 'Ongoing';
  return 'Upcoming';
}

export function formatIsoDate(iso: string): string {
  const parsed = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimeAgo(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  const diffMs = Date.now() - parsed.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatIsoDate(iso);
}
