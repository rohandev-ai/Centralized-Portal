import { lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  ClubPermissionGuard,
  RoleRouteBoundary,
} from './components/RoleRouteBoundary';
import { PlatformProvider } from './context/PlatformContext';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { ClubsPage } from './pages/ClubsPage';
import { EventsPage } from './pages/EventsPage';
import { InductionsPage } from './pages/InductionsPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';

// Lazy-load each dashboard experience into its own chunk
const ExternalEventsPage = lazy(() =>
  import('./pages/external/ExternalEventsPage').then((m) => ({ default: m.ExternalEventsPage }))
);
const ExternalClubsPage = lazy(() =>
  import('./pages/external/ExternalClubsPage').then((m) => ({ default: m.ExternalClubsPage }))
);
const ExternalRegistrationsPage = lazy(() =>
  import('./pages/external/ExternalRegistrationsPage').then((m) => ({ default: m.ExternalRegistrationsPage }))
);
const ExternalAnnouncementsPage = lazy(() =>
  import('./pages/external/ExternalAnnouncementsPage').then((m) => ({ default: m.ExternalAnnouncementsPage }))
);
const ExternalProfilePage = lazy(() =>
  import('./pages/external/ExternalProfilePage').then((m) => ({ default: m.ExternalProfilePage }))
);

const StudentClubsPage = lazy(() =>
  import('./pages/student/StudentClubsPage').then((m) => ({ default: m.StudentClubsPage }))
);
const StudentEventsPage = lazy(() =>
  import('./pages/student/StudentEventsPage').then((m) => ({ default: m.StudentEventsPage }))
);
const StudentInductionsPage = lazy(() =>
  import('./pages/student/StudentInductionsPage').then((m) => ({ default: m.StudentInductionsPage }))
);
const StudentRegistrationsPage = lazy(() =>
  import('./pages/student/StudentRegistrationsPage').then((m) => ({ default: m.StudentRegistrationsPage }))
);
const StudentAnnouncementsPage = lazy(() =>
  import('./pages/student/StudentAnnouncementsPage').then((m) => ({ default: m.StudentAnnouncementsPage }))
);
const StudentProfilePage = lazy(() =>
  import('./pages/student/StudentProfilePage').then((m) => ({ default: m.StudentProfilePage }))
);

const MemberMyClubsPage = lazy(() =>
  import('./pages/member/MemberMyClubsPage').then((m) => ({ default: m.MemberMyClubsPage }))
);
const MemberExploreClubsPage = lazy(() =>
  import('./pages/member/MemberDiscoveryPages').then((m) => ({ default: m.MemberExploreClubsPage }))
);
const MemberDiscoveryEventsPage = lazy(() =>
  import('./pages/member/MemberDiscoveryPages').then((m) => ({ default: m.MemberDiscoveryEventsPage }))
);
const MemberDiscoveryInductionsPage = lazy(() =>
  import('./pages/member/MemberDiscoveryPages').then((m) => ({ default: m.MemberDiscoveryInductionsPage }))
);
const MemberDiscoveryRegistrationsPage = lazy(() =>
  import('./pages/member/MemberDiscoveryPages').then((m) => ({ default: m.MemberDiscoveryRegistrationsPage }))
);
const MemberDiscoveryAnnouncementsPage = lazy(() =>
  import('./pages/member/MemberDiscoveryPages').then((m) => ({ default: m.MemberDiscoveryAnnouncementsPage }))
);
const MemberEventsPage = lazy(() =>
  import('./pages/member/MemberEventsPage').then((m) => ({ default: m.MemberEventsPage }))
);
const MemberOverviewPage = lazy(() =>
  import('./pages/member/MemberOverviewPage').then((m) => ({ default: m.MemberOverviewPage }))
);
const MemberAnnouncementsPage = lazy(() =>
  import('./pages/member/MemberAnnouncementsPage').then((m) => ({ default: m.MemberAnnouncementsPage }))
);
const MemberTasksPage = lazy(() =>
  import('./pages/member/MemberTasksPage').then((m) => ({ default: m.MemberTasksPage }))
);
const MemberMeetingsPage = lazy(() =>
  import('./pages/member/MemberMeetingsPage').then((m) => ({ default: m.MemberMeetingsPage }))
);
const MemberAttendancePage = lazy(() =>
  import('./pages/member/MemberAttendancePage').then((m) => ({ default: m.MemberAttendancePage }))
);
const MemberDirectoryPage = lazy(() =>
  import('./pages/member/MemberDirectoryPage').then((m) => ({ default: m.MemberDirectoryPage }))
);
const MemberProfilePage = lazy(() =>
  import('./pages/member/MemberProfilePage').then((m) => ({ default: m.MemberProfilePage }))
);
const MemberDocumentsPage = lazy(() =>
  import('./pages/member/MemberDocumentsPage').then((m) => ({ default: m.MemberDocumentsPage }))
);
const MemberAchievementsPage = lazy(() =>
  import('./pages/member/MemberAchievementsPage').then((m) => ({ default: m.MemberAchievementsPage }))
);

const ClubAdminOverviewPage = lazy(() =>
  import('./pages/club-admin/ClubAdminOverviewPage').then((m) => ({ default: m.ClubAdminOverviewPage }))
);
const ClubAdminMembersPage = lazy(() =>
  import('./pages/club-admin/ClubAdminMembersPage').then((m) => ({ default: m.ClubAdminMembersPage }))
);
const ClubAdminInductionsPage = lazy(() =>
  import('./pages/club-admin/ClubAdminInductionsPage').then((m) => ({ default: m.ClubAdminInductionsPage }))
);
const ClubAdminApplicationsPage = lazy(() =>
  import('./pages/club-admin/ClubAdminApplicationsPage').then((m) => ({ default: m.ClubAdminApplicationsPage }))
);
const ClubAdminEventsPage = lazy(() =>
  import('./pages/club-admin/ClubAdminEventsPage').then((m) => ({ default: m.ClubAdminEventsPage }))
);
const ClubAdminRegistrationsPage = lazy(() =>
  import('./pages/club-admin/ClubAdminRegistrationsPage').then((m) => ({ default: m.ClubAdminRegistrationsPage }))
);
const ClubAdminAnnouncementsPage = lazy(() =>
  import('./pages/club-admin/ClubAdminAnnouncementsPage').then((m) => ({ default: m.ClubAdminAnnouncementsPage }))
);
const ClubAdminTasksPage = lazy(() =>
  import('./pages/club-admin/ClubAdminTasksPage').then((m) => ({ default: m.ClubAdminTasksPage }))
);
const ClubAdminMeetingsPage = lazy(() =>
  import('./pages/club-admin/ClubAdminMeetingsPage').then((m) => ({ default: m.ClubAdminMeetingsPage }))
);
const ClubAdminAttendancePage = lazy(() =>
  import('./pages/club-admin/ClubAdminAttendancePage').then((m) => ({ default: m.ClubAdminAttendancePage }))
);
const ClubAdminReportsPage = lazy(() =>
  import('./pages/club-admin/ClubAdminReportsPage').then((m) => ({ default: m.ClubAdminReportsPage }))
);
const ClubAdminArchivesPage = lazy(() =>
  import('./pages/club-admin/ClubAdminArchivesPage').then((m) => ({ default: m.ClubAdminArchivesPage }))
);
const ClubAdminHandoverPage = lazy(() =>
  import('./pages/club-admin/ClubAdminHandoverPage').then((m) => ({ default: m.ClubAdminHandoverPage }))
);
const ClubAdminPermissionsPage = lazy(() =>
  import('./pages/club-admin/ClubAdminPermissionsPage').then((m) => ({ default: m.ClubAdminPermissionsPage }))
);
const ClubAdminProfilePage = lazy(() =>
  import('./pages/club-admin/ClubAdminProfilePage').then((m) => ({ default: m.ClubAdminProfilePage }))
);

const SuperAdminOverviewPage = lazy(() =>
  import('./pages/super-admin/SuperAdminOverviewPage').then((m) => ({ default: m.SuperAdminOverviewPage }))
);
const SuperAdminUsersPage = lazy(() =>
  import('./pages/super-admin/SuperAdminUsersPage').then((m) => ({ default: m.SuperAdminUsersPage }))
);
const SuperAdminClubsPage = lazy(() =>
  import('./pages/super-admin/SuperAdminClubsPage').then((m) => ({ default: m.SuperAdminClubsPage }))
);
const SuperAdminEventsPage = lazy(() =>
  import('./pages/super-admin/SuperAdminEventsPage').then((m) => ({ default: m.SuperAdminEventsPage }))
);
const SuperAdminAnnouncementsPage = lazy(() =>
  import('./pages/super-admin/SuperAdminAnnouncementsPage').then((m) => ({ default: m.SuperAdminAnnouncementsPage }))
);
const SuperAdminReportsPage = lazy(() =>
  import('./pages/super-admin/SuperAdminReportsPage').then((m) => ({ default: m.SuperAdminReportsPage }))
);
const SuperAdminSettingsPage = lazy(() =>
  import('./pages/super-admin/SuperAdminSettingsPage').then((m) => ({ default: m.SuperAdminSettingsPage }))
);

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PlatformProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Website Routes (Preserved) */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/clubs" element={<ClubsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/inductions" element={<InductionsPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* 1. External User Dashboard Namespace */}
            <Route path="/external" element={<RoleRouteBoundary role="external" />}>
              <Route index element={<Navigate to="/external/events" replace />} />
              <Route path="events" element={<ExternalEventsPage />} />
              <Route path="clubs" element={<ExternalClubsPage />} />
              <Route path="registrations" element={<ExternalRegistrationsPage />} />
              <Route path="announcements" element={<ExternalAnnouncementsPage />} />
              <Route path="profile" element={<ExternalProfilePage />} />
              <Route path="*" element={<Navigate to="/external/events" replace />} />
            </Route>

            {/* 2. Student Dashboard Namespace (6 Sections Only) */}
            <Route path="/student" element={<RoleRouteBoundary role="student" />}>
              <Route index element={<Navigate to="/student/clubs" replace />} />
              <Route path="clubs" element={<StudentClubsPage />} />
              <Route path="events" element={<StudentEventsPage />} />
              <Route path="inductions" element={<StudentInductionsPage variant="scroll-stack" />} />
              <Route path="registrations" element={<StudentRegistrationsPage />} />
              <Route path="announcements" element={<StudentAnnouncementsPage />} />
              <Route path="profile" element={<StudentProfilePage />} />
              <Route path="*" element={<Navigate to="/student/clubs" replace />} />
            </Route>

            {/* 3. Club Member Dashboard Namespace (Multi-Club Scoped) */}
            <Route path="/member" element={<RoleRouteBoundary role="member" />}>
              <Route index element={<MemberMyClubsPage />} />
              <Route path="explore-clubs" element={<MemberExploreClubsPage />} />
              <Route path="events" element={<MemberDiscoveryEventsPage />} />
              <Route path="inductions" element={<MemberDiscoveryInductionsPage />} />
              <Route path="registrations" element={<MemberDiscoveryRegistrationsPage />} />
              <Route path="announcements" element={<MemberDiscoveryAnnouncementsPage />} />
              <Route path="profile" element={<MemberProfilePage />} />
              <Route path="*" element={<Navigate to="/member" replace />} />
            </Route>
            <Route path="/member/clubs/:clubId" element={<RoleRouteBoundary role="member" />}>
              <Route index element={<MemberOverviewPage />} />
              <Route path="events" element={<MemberEventsPage />} />
              <Route path="announcements" element={<MemberAnnouncementsPage />} />
              <Route path="tasks" element={<MemberTasksPage />} />
              <Route path="meetings" element={<MemberMeetingsPage />} />
              <Route path="attendance" element={<MemberAttendancePage />} />
              <Route path="members" element={<MemberDirectoryPage />} />
              <Route path="profile" element={<MemberProfilePage />} />
              <Route path="documents" element={<MemberDocumentsPage />} />
              <Route path="achievements" element={<MemberAchievementsPage />} />
              <Route path="*" element={<Navigate to="." replace />} />
            </Route>

            {/* 4. Club Admin / EB Dashboard Namespace (Isolated Per-Club Workspace) */}
            <Route path="/club-admin" element={<RoleRouteBoundary role="club_admin" />} />
            <Route path="/club-admin/:clubId" element={<RoleRouteBoundary role="club_admin" />}>
              <Route index element={<ClubAdminOverviewPage />} />
              <Route path="members" element={<ClubPermissionGuard permission="manage_members"><ClubAdminMembersPage /></ClubPermissionGuard>} />
              <Route path="inductions" element={<ClubPermissionGuard permission="manage_inductions"><ClubAdminInductionsPage /></ClubPermissionGuard>} />
              <Route path="applications" element={<ClubPermissionGuard permission="manage_applications"><ClubAdminApplicationsPage /></ClubPermissionGuard>} />
              <Route path="events" element={<ClubPermissionGuard permission="manage_events"><ClubAdminEventsPage /></ClubPermissionGuard>} />
              <Route path="registrations" element={<ClubPermissionGuard permission="manage_registrations"><ClubAdminRegistrationsPage /></ClubPermissionGuard>} />
              <Route path="announcements" element={<ClubPermissionGuard permission="manage_announcements"><ClubAdminAnnouncementsPage /></ClubPermissionGuard>} />
              <Route path="tasks" element={<ClubPermissionGuard permission="manage_tasks"><ClubAdminTasksPage /></ClubPermissionGuard>} />
              <Route path="meetings" element={<ClubPermissionGuard permission="manage_meetings"><ClubAdminMeetingsPage /></ClubPermissionGuard>} />
              <Route path="attendance" element={<ClubPermissionGuard permission="manage_attendance"><ClubAdminAttendancePage /></ClubPermissionGuard>} />
              <Route path="reports" element={<ClubPermissionGuard permission="view_reports"><ClubAdminReportsPage /></ClubPermissionGuard>} />
              <Route path="archives" element={<ClubPermissionGuard permission="manage_archives"><ClubAdminArchivesPage /></ClubPermissionGuard>} />
              <Route path="handover" element={<ClubPermissionGuard permission="manage_handover"><ClubAdminHandoverPage /></ClubPermissionGuard>} />
              <Route path="permissions" element={<ClubPermissionGuard permission="manage_eb_permissions"><ClubAdminPermissionsPage /></ClubPermissionGuard>} />
              <Route path="profile" element={<ClubAdminProfilePage />} />
              <Route path="*" element={<Navigate to="." replace />} />
            </Route>

            {/* 5. Super Admin Dashboard Namespace (Platform-Wide Oversight — 7 Core Sections) */}
            <Route path="/super-admin" element={<RoleRouteBoundary role="super_admin" />}>
              <Route index element={<SuperAdminOverviewPage />} />
              <Route path="clubs" element={<SuperAdminClubsPage />} />
              <Route path="users" element={<SuperAdminUsersPage />} />
              <Route path="events" element={<SuperAdminEventsPage />} />
              <Route path="announcements" element={<SuperAdminAnnouncementsPage />} />
              <Route path="reports" element={<SuperAdminReportsPage />} />
              <Route path="settings" element={<SuperAdminSettingsPage />} />
              {/* Legacy routes redirected cleanly to consolidated sections */}
              <Route path="club-admins" element={<Navigate to="/super-admin/clubs" replace />} />
              <Route path="permissions" element={<Navigate to="/super-admin/settings" replace />} />
              <Route path="audit-logs" element={<Navigate to="/super-admin" replace />} />
              <Route path="*" element={<Navigate to="/super-admin" replace />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PlatformProvider>
    </MotionConfig>
  );
}

export default App;
