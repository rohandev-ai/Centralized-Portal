import { Suspense, type ReactNode } from 'react';
import { Navigate, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  ClipboardList,
  Compass,
  History,
  Megaphone,
  User as UserIcon,
} from 'lucide-react';
import {
  ROLE_NAVIGATION_CONFIGS,
  resolveRoleNavPath,
  type RoleNavGroup,
  type RoleNavigationConfig,
} from '@/config/navigation';
import { usePlatform } from '@/context/PlatformContext';
import type { ClubAdminPermission, DashboardRole } from '@/types/platform';
import {
  canAccessDashboardRole,
  getAuthorizedClubWorkspaces,
  hasClubPermission,
} from '@/utils/permissions';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { AccessDenied } from './AccessDenied';
import {
  ContentContainer,
  ExternalTopNavShell,
  StudentTopNavShell,
  MemberTopNavShell,
  ClubAdminTopNavShell,
  SuperAdminTopNavShell,
  LoadingState,
  PageHeader,
  type BreadcrumbEntry,
} from './dashboard';

interface RoleRouteBoundaryProps {
  role: DashboardRole;
}

/**
 * Shared layout boundary integrating all five finalized role namespaces with
 * their dedicated University Editorial shells.
 */
export function RoleRouteBoundary({ role }: RoleRouteBoundaryProps) {
  const { clubId } = useParams<{ clubId?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { state, currentUser } = usePlatform();

  const config: RoleNavigationConfig = ROLE_NAVIGATION_CONFIGS[role];

  if (!currentUser) {
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  }

  if (currentUser.accountStatus === 'inactive') {
    return (
      <AccessDenied
        title="Account Deactivated"
        description="This account has been deactivated by a platform administrator and cannot access dashboard workspaces."
        actionLabel="Return to Public Site"
        actionTo="/"
      />
    );
  }

  const isMemberLanding =
    role === 'member' &&
    (location.pathname === '/member' ||
      location.pathname === '/member/' ||
      location.pathname === '/member/explore-clubs' ||
      location.pathname === '/member/events' ||
      location.pathname === '/member/inductions' ||
      location.pathname === '/member/registrations' ||
      location.pathname === '/member/announcements' ||
      location.pathname === '/member/profile');

  if (config.supportsClubWorkspace && !clubId) {
    const scope = role === 'club_admin' ? 'club_admin' : 'member';
    const workspaces = getAuthorizedClubWorkspaces(
      currentUser,
      state.memberships,
      state.clubs,
      scope
    );

    if (workspaces.length > 0 && !isMemberLanding) {
      const target =
        role === 'club_admin'
          ? `/club-admin/${workspaces[0].club.id}`
          : '/member';
      return <Navigate to={target} replace />;
    }

    if (workspaces.length === 0) {
      return (
        <AccessDenied
          title={`No Authorized ${config.label} Workspace`}
          description={`Your account does not currently have an authorized ${config.label.toLowerCase()} assignment for any club.`}
          actionLabel="Return to Public Site"
          actionTo="/"
        />
      );
    }
  }

  const activeClub = clubId
    ? state.clubs.find((c) => c.id === clubId) ?? null
    : null;

  if (config.supportsClubWorkspace && clubId && !activeClub) {
    return (
      <AccessDenied
        title="Club Workspace Not Found"
        description="The requested club workspace does not exist in the registry."
        actionLabel="Return to Clubs Directory"
        actionTo="/clubs"
      />
    );
  }

  if (!canAccessDashboardRole(currentUser, role, state.memberships, clubId)) {
    return (
      <AccessDenied
        title={`${config.label} Access Required`}
        description={`This route boundary (${config.basePath}/*) is restricted to authorized ${config.label.toLowerCase()} accounts.`}
        actionLabel="Return to Public Site"
        actionTo="/"
      />
    );
  }

  const authorizedWorkspaces = config.supportsClubWorkspace
    ? getAuthorizedClubWorkspaces(
        currentUser,
        state.memberships,
        state.clubs,
        role === 'club_admin' ? 'club_admin' : 'member'
      )
    : [];

  const memberPortalNavGroups: RoleNavGroup[] = [
    {
      id: 'member-discovery',
      label: 'Campus Portal',
      items: [
        { id: 'explore-clubs', label: 'Explore Clubs', path: '/member/explore-clubs', icon: Compass, mobilePrimary: true },
        { id: 'events', label: 'Events', path: '/member/events', icon: Calendar, mobilePrimary: true },
        { id: 'inductions', label: 'Inductions', path: '/member/inductions', icon: ClipboardList },
        { id: 'registration', label: 'Registration', path: '/member/registrations', icon: History },
        { id: 'announcements', label: 'Announcements', path: '/member/announcements', icon: Megaphone },
        { id: 'my-clubs', label: 'My Clubs', path: '/member', icon: Compass, mobilePrimary: true },
        { id: 'profile', label: 'Profile', path: '/member/profile', icon: UserIcon, mobilePrimary: true },
      ],
    },
  ];

  const navGroups: RoleNavGroup[] =
    role === 'member' && !clubId
      ? memberPortalNavGroups
      : config.groups
          .map((group) => ({
            ...group,
            items: group.items
              .filter((item) => {
                if (!item.requiredPermission || !clubId) return true;
                return hasClubPermission(
                  currentUser,
                  clubId,
                  item.requiredPermission,
                  state.memberships
                );
              }),
          }))
          .filter((group) => group.items.length > 0);

  const flatItems = navGroups.flatMap((g) => g.items);
  const activeItem =
    flatItems.find((item) => {
      const href = resolveRoleNavPath(item.path, clubId);
      return location.pathname === href;
    }) ??
    flatItems.find((item) => {
      const href = resolveRoleNavPath(item.path, clubId);
      return location.pathname.startsWith(`${href}/`);
    });

  const homePath = clubId
    ? role === 'club_admin'
      ? `/club-admin/${clubId}`
      : `/member/clubs/${clubId}`
    : config.basePath;

  const breadcrumbs: BreadcrumbEntry[] = [{ label: config.label, to: homePath }];
  if (activeClub) {
    breadcrumbs.push({ label: activeClub.name, to: homePath });
  }
  if (activeItem && location.pathname !== homePath) {
    breadcrumbs.push({ label: activeItem.label });
  } else {
    breadcrumbs.push({ label: activeItem?.label ?? 'Overview' });
  }

  const handleSelectWorkspace = (nextClubId: string) => {
    const encodedNext = encodeURIComponent(nextClubId);
    const currentBase =
      role === 'club_admin'
        ? `/club-admin/${clubId ?? ''}`
        : `/member/clubs/${clubId ?? ''}`;
    const subPath =
      clubId && location.pathname.startsWith(currentBase)
        ? location.pathname.slice(currentBase.length)
        : '';

    const nextBase =
      role === 'club_admin'
        ? `/club-admin/${encodedNext}`
        : `/member/clubs/${encodedNext}`;

    navigate(role === 'member' ? `${nextBase}${subPath}` : nextBase);
  };

  const routeContent = (
    <Suspense
      fallback={
        <ContentContainer>
          <LoadingState variant="overview" label={`Loading ${config.label} section`} />
        </ContentContainer>
      }
    >
      <Outlet />
    </Suspense>
  );

  if (role === 'external') {
    return (
      <ExternalTopNavShell
        roleLabel={config.label}
        navGroups={navGroups}
        breadcrumbs={breadcrumbs}
      >
        {routeContent}
      </ExternalTopNavShell>
    );
  }

  if (role === 'student') {
    return (
      <StudentTopNavShell
        roleLabel={config.label}
        navGroups={navGroups}
        breadcrumbs={breadcrumbs}
      >
        {routeContent}
      </StudentTopNavShell>
    );
  }

  if (role === 'member') {
    return (
      <MemberTopNavShell
        roleLabel={config.label}
        navGroups={navGroups}
        activeClubId={clubId}
        workspaces={authorizedWorkspaces}
        onSelectWorkspace={handleSelectWorkspace}
        breadcrumbs={breadcrumbs}
      >
        {routeContent}
      </MemberTopNavShell>
    );
  }

  if (role === 'club_admin') {
    return (
      <ClubAdminTopNavShell
        roleLabel={config.label}
        navGroups={navGroups}
        activeClubId={clubId}
        workspaces={authorizedWorkspaces}
        onSelectWorkspace={handleSelectWorkspace}
        breadcrumbs={breadcrumbs}
      >
        {routeContent}
      </ClubAdminTopNavShell>
    );
  }

  return (
    <SuperAdminTopNavShell
      roleLabel={config.label}
      navGroups={navGroups}
      breadcrumbs={breadcrumbs}
    >
      {routeContent}
    </SuperAdminTopNavShell>
  );
}

export function ClubPermissionGuard({
  permission,
  children,
}: {
  permission: ClubAdminPermission;
  children: ReactNode;
}) {
  const { clubId } = useParams<{ clubId?: string }>();
  const { state, currentUser } = usePlatform();

  if (
    !clubId ||
    !hasClubPermission(currentUser, clubId, permission, state.memberships)
  ) {
    return (
      <ContentContainer>
        <AccessDenied
          variant="inline"
          title="Permission Restricted"
          description={`Your Executive Body account does not hold the "${permission}" permission for this club workspace.`}
          actionLabel="Back to Club Overview"
          actionTo={clubId ? `/club-admin/${clubId}` : '/club-admin'}
        />
      </ContentContainer>
    );
  }

  return <>{children}</>;
}

export function RoleRoutePlaceholder({
  roleLabel,
  sectionLabel,
}: {
  roleLabel: string;
  sectionLabel: string;
}) {
  const { clubId } = useParams<{ clubId?: string }>();
  const location = useLocation();

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={roleLabel}
        badge={<Badge variant="primary">Shell Ready</Badge>}
        title={sectionLabel}
        description="This route is integrated with the University Editorial dashboard shell."
      />
      <Card className="p-5">
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-[#52627A]">Active Route</dt>
            <dd className="mt-1 truncate font-mono text-xs text-[#0F1B2D]">
              {location.pathname}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#52627A]">
              Dashboard Experience
            </dt>
            <dd className="mt-1 text-xs font-medium text-[#0F1B2D]">
              {roleLabel}
            </dd>
          </div>
          {clubId && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-[#52627A]">
                Scoped Club Workspace ID
              </dt>
              <dd className="mt-1 truncate font-mono text-xs text-[#0F1B2D]">
                {clubId}
              </dd>
            </div>
          )}
        </dl>
      </Card>
    </ContentContainer>
  );
}
