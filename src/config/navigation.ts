import {
  Award,
  BarChart3,
  Building2,
  Calendar,
  CalendarClock,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  Compass,
  FileText,
  History,
  LayoutDashboard,
  Megaphone,
  Settings,
  User as UserIcon,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { ClubAdminPermission, DashboardRole } from '../types/platform';

export interface RoleNavItem {
  id: string;
  label: string;
  /** Route template relative to role base path. Supports `:clubId` substitution. */
  path: string;
  icon: LucideIcon;
  requiredPermission?: ClubAdminPermission;
  mobilePrimary?: boolean;
}

export interface RoleNavGroup {
  id: string;
  label: string;
  items: RoleNavItem[];
}

export interface RoleNavigationConfig {
  role: DashboardRole;
  label: string;
  description: string;
  basePath: string;
  supportsClubWorkspace: boolean;
  groups: RoleNavGroup[];
}

export const EXTERNAL_NAV_CONFIG: RoleNavigationConfig = {
  role: 'external',
  label: 'External User',
  description: 'Explore eligible public events, discover clubs, track registration status, read announcements, and manage your profile.',
  basePath: '/external/events',
  supportsClubWorkspace: false,
  groups: [
    {
      id: 'portal',
      label: 'Portal',
      items: [
        { id: 'events', label: 'Events', path: '/external/events', icon: Calendar },
        { id: 'clubs', label: 'Clubs', path: '/external/clubs', icon: Compass },
        { id: 'registration', label: 'Registration', path: '/external/registrations', icon: History },
        { id: 'announcements', label: 'Announcements', path: '/external/announcements', icon: Megaphone },
        { id: 'profile', label: 'Profile', path: '/external/profile', icon: UserIcon },
      ],
    },
  ],
};

export const STUDENT_NAV_CONFIG: RoleNavigationConfig = {
  role: 'student',
  label: 'Student',
  description: 'NIT Rourkela student portal for explore clubs, events, inductions, registration, announcements, and profile.',
  basePath: '/student/clubs',
  supportsClubWorkspace: false,
  groups: [
    {
      id: 'student-portal',
      label: 'Student Portal',
      items: [
        { id: 'clubs', label: 'Explore Clubs', path: '/student/clubs', icon: Compass },
        { id: 'events', label: 'Events', path: '/student/events', icon: Calendar },
        { id: 'inductions', label: 'Inductions', path: '/student/inductions', icon: ClipboardList },
        { id: 'registration', label: 'Registration', path: '/student/registrations', icon: History },
        { id: 'announcements', label: 'Announcements', path: '/student/announcements', icon: Megaphone },
        { id: 'profile', label: 'Profile', path: '/student/profile', icon: UserIcon },
      ],
    },
  ],
};

export const MEMBER_NAV_CONFIG: RoleNavigationConfig = {
  role: 'member',
  label: 'Club Member',
  description: 'Multi-club student membership workspace. Switch between approved clubs without changing accounts.',
  basePath: '/member',
  supportsClubWorkspace: true,
  groups: [
    {
      id: 'clubs-home',
      label: 'Memberships',
      items: [
        { id: 'my-clubs', label: 'My Clubs', path: '/member', icon: Compass, mobilePrimary: true },
      ],
    },
    {
      id: 'workspace',
      label: 'Club Workspace',
      items: [
        { id: 'events', label: 'Club Events', path: '/member/clubs/:clubId/events', icon: Calendar, mobilePrimary: true },
        { id: 'overview', label: 'Club Achievements', path: '/member/clubs/:clubId', icon: Award, mobilePrimary: true },
        { id: 'tasks', label: 'Tasks', path: '/member/clubs/:clubId/tasks', icon: CheckSquare, mobilePrimary: true },
        { id: 'meetings', label: 'Meetings', path: '/member/clubs/:clubId/meetings', icon: CalendarClock, mobilePrimary: true },
        { id: 'announcements', label: 'Announcements', path: '/member/clubs/:clubId/announcements', icon: Megaphone },
        { id: 'attendance', label: 'Attendance', path: '/member/clubs/:clubId/attendance', icon: ClipboardCheck },
        { id: 'members', label: 'Members', path: '/member/clubs/:clubId/members', icon: Users },
        { id: 'profile', label: 'Profile', path: '/member/clubs/:clubId/profile', icon: UserIcon, mobilePrimary: true },
      ],
    },
  ],
};

export const CLUB_ADMIN_NAV_CONFIG: RoleNavigationConfig = {
  role: 'club_admin',
  label: 'Club Admin / EB',
  description: 'Isolated per-club executive workspace supporting multiple EB accounts and granular permissions.',
  basePath: '/club-admin',
  supportsClubWorkspace: true,
  groups: [
    {
      id: 'club-admin',
      label: 'Club Management',
      items: [
        { id: 'club', label: 'Club', path: '/club-admin/:clubId', icon: Award, mobilePrimary: true },
        { id: 'members', label: 'Members', path: '/club-admin/:clubId/members', icon: Users, requiredPermission: 'manage_members', mobilePrimary: true },
        { id: 'inductions', label: 'Inductions', path: '/club-admin/:clubId/inductions', icon: ClipboardList, requiredPermission: 'manage_inductions' },
        { id: 'applications', label: 'Applications', path: '/club-admin/:clubId/applications', icon: FileText, requiredPermission: 'manage_applications', mobilePrimary: true },
        { id: 'events', label: 'Events', path: '/club-admin/:clubId/events', icon: Calendar, requiredPermission: 'manage_events', mobilePrimary: true },
        { id: 'announcements', label: 'Announcements', path: '/club-admin/:clubId/announcements', icon: Megaphone, requiredPermission: 'manage_announcements' },
        { id: 'tasks', label: 'Tasks', path: '/club-admin/:clubId/tasks', icon: CheckSquare, requiredPermission: 'manage_tasks' },
        { id: 'meetings', label: 'Meetings', path: '/club-admin/:clubId/meetings', icon: CalendarClock, requiredPermission: 'manage_meetings' },
        { id: 'attendance', label: 'Attendance', path: '/club-admin/:clubId/attendance', icon: ClipboardCheck, requiredPermission: 'manage_attendance' },
        { id: 'profile', label: 'Club Profile', path: '/club-admin/:clubId/profile', icon: Settings, mobilePrimary: true },
      ],
    },
  ],
};

export const SUPER_ADMIN_NAV_CONFIG: RoleNavigationConfig = {
  role: 'super_admin',
  label: 'Super Admin',
  description: 'Central platform-wide administration, oversight, announcements, reports, and settings.',
  basePath: '/super-admin',
  supportsClubWorkspace: false,
  groups: [
    {
      id: 'platform',
      label: 'Central Administration',
      items: [
        { id: 'overview', label: 'Overview', path: '/super-admin', icon: LayoutDashboard, mobilePrimary: true },
        { id: 'clubs', label: 'Clubs', path: '/super-admin/clubs', icon: Building2, mobilePrimary: true },
        { id: 'users', label: 'Users', path: '/super-admin/users', icon: Users, mobilePrimary: true },
        { id: 'events', label: 'Events & Inductions', path: '/super-admin/events', icon: Calendar, mobilePrimary: true },
        { id: 'announcements', label: 'Announcements', path: '/super-admin/announcements', icon: Megaphone },
        { id: 'reports', label: 'Reports', path: '/super-admin/reports', icon: BarChart3 },
        { id: 'settings', label: 'Settings', path: '/super-admin/settings', icon: Settings, mobilePrimary: true },
      ],
    },
  ],
};

export const ROLE_NAVIGATION_CONFIGS: Record<DashboardRole, RoleNavigationConfig> = {
  external: EXTERNAL_NAV_CONFIG,
  student: STUDENT_NAV_CONFIG,
  member: MEMBER_NAV_CONFIG,
  club_admin: CLUB_ADMIN_NAV_CONFIG,
  super_admin: SUPER_ADMIN_NAV_CONFIG,
};

export function resolveRoleNavPath(pathTemplate: string, clubId?: string): string {
  if (!clubId) return pathTemplate;
  return pathTemplate.replace(':clubId', encodeURIComponent(clubId));
}
