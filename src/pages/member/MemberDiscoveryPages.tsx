import type { MouseEvent, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentAnnouncementsPage } from '@/pages/student/StudentAnnouncementsPage';
import { StudentClubsPage } from '@/pages/student/StudentClubsPage';
import { StudentEventsPage } from '@/pages/student/StudentEventsPage';
import { StudentInductionsPage } from '@/pages/student/StudentInductionsPage';
import { StudentRegistrationsPage } from '@/pages/student/StudentRegistrationsPage';

const STUDENT_TO_MEMBER_ROUTE_MAP: Array<[string, string]> = [
  ['/student/clubs', '/member/explore-clubs'],
  ['/student/events', '/member/events'],
  ['/student/inductions', '/member/inductions'],
  ['/student/applications', '/member/inductions'],
  ['/student/registrations', '/member/registrations'],
  ['/student/announcements', '/member/announcements'],
  ['/student/profile', '/member/profile'],
];

/**
 * Club Member-scoped wrapper that keeps internal discovery links inside the
 * `/member/*` namespace (preserving MemberTopNavShell & Select Club Workspace)
 * without modifying any Student Dashboard source file.
 */
function MemberScopedPortalWrapper({ children }: { children: ReactNode }) {
  const navigate = useNavigate();

  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href) return;

    for (const [prefix, replacement] of STUDENT_TO_MEMBER_ROUTE_MAP) {
      if (href === prefix || href.startsWith(`${prefix}?`) || href.startsWith(`${prefix}/`)) {
        event.preventDefault();
        event.stopPropagation();
        navigate(href.replace(prefix, replacement));
        return;
      }
    }
  };

  return (
    <div onClickCapture={handleClickCapture} className="min-w-0">
      {children}
    </div>
  );
}

export function MemberExploreClubsPage() {
  return (
    <MemberScopedPortalWrapper>
      <StudentClubsPage />
    </MemberScopedPortalWrapper>
  );
}

export function MemberDiscoveryEventsPage() {
  return (
    <MemberScopedPortalWrapper>
      <StudentEventsPage />
    </MemberScopedPortalWrapper>
  );
}

export function MemberDiscoveryInductionsPage() {
  return (
    <MemberScopedPortalWrapper>
      <StudentInductionsPage />
    </MemberScopedPortalWrapper>
  );
}

export function MemberDiscoveryRegistrationsPage() {
  return (
    <MemberScopedPortalWrapper>
      <StudentRegistrationsPage />
    </MemberScopedPortalWrapper>
  );
}

export function MemberDiscoveryAnnouncementsPage() {
  return (
    <MemberScopedPortalWrapper>
      <StudentAnnouncementsPage />
    </MemberScopedPortalWrapper>
  );
}
