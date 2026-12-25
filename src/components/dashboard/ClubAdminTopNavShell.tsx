import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Globe,
  LogOut,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { ClubEmblem } from '@/components/ClubEmblem';
import { GooeyNav, type GooeyNavItem } from '@/components/GooeyNav';
import { usePlatform } from '@/context/PlatformContext';
import {
  resolveRoleNavPath,
  type RoleNavGroup,
  type RoleNavItem,
} from '@/config/navigation';
import {
  formatTimeAgo,
  getDefaultDashboardRoute,
  type AuthorizedClubWorkspace,
} from '@/utils/permissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { BreadcrumbEntry } from './DashboardShell';

interface ClubAdminTopNavShellProps {
  roleLabel: string;
  navGroups: RoleNavGroup[];
  activeClubId?: string;
  workspaces: AuthorizedClubWorkspace[];
  onSelectWorkspace: (clubId: string) => void;
  breadcrumbs: BreadcrumbEntry[];
  children: ReactNode;
}

/**
 * Horizontal top-navigation shell dedicated exclusively to the Club Admin / EB Dashboard.
 * Completely removes the left sidebar and uses the shared React Bits Gooey Nav
 * matching External User, Student, and Club Member Dashboards.
 */
export function ClubAdminTopNavShell({
  roleLabel,
  navGroups,
  activeClubId,
  workspaces,
  onSelectWorkspace,
  breadcrumbs,
  children,
}: ClubAdminTopNavShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    state,
    currentUser,
    logout,
    loginAsDemoUser,
    updateOwnProfile,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePlatform();

  const [accountOpen, setAccountOpen] = useState(false);
  const [accName, setAccName] = useState(currentUser?.name ?? '');
  const [accDept, setAccDept] = useState(currentUser?.department ?? '');
  const [accPhone, setAccPhone] = useState(currentUser?.phone ?? '');
  const [accBio, setAccBio] = useState(currentUser?.bio ?? '');
  const [accSavedMsg, setAccSavedMsg] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    setAccName(currentUser.name);
    setAccDept(currentUser.department);
    setAccPhone(currentUser.phone ?? '');
    setAccBio(currentUser.bio);
  }, [currentUser, accountOpen]);

  const handleAccountSave = (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const res = updateOwnProfile({
      name: accName.trim() || currentUser.name,
      department: accDept.trim() || currentUser.department,
      year: currentUser.year,
      phone: accPhone.trim(),
      bio: accBio.trim(),
    });
    setAccSavedMsg(res.message);
    setTimeout(() => setAccSavedMsg(''), 3000);
  };

  const activeWorkspace = activeClubId
    ? workspaces.find((ws) => ws.club.id === activeClubId) ?? null
    : null;

  const navItems = useMemo<Array<RoleNavItem & { resolvedPath: string }>>(
    () =>
      navGroups
        .flatMap((g) => g.items)
        .map((item) => ({
          ...item,
          resolvedPath: resolveRoleNavPath(item.path, activeClubId),
        })),
    [navGroups, activeClubId]
  );

  const activeNavIndex = useMemo(() => {
    const exact = navItems.findIndex(
      (item) => location.pathname === item.resolvedPath
    );
    if (exact >= 0) return exact;
    const prefix = navItems.findIndex(
      (item) =>
        item.resolvedPath !== `/club-admin/${activeClubId ?? ''}` &&
        location.pathname.startsWith(`${item.resolvedPath}/`)
    );
    return prefix >= 0 ? prefix : 0;
  }, [navItems, location.pathname, activeClubId]);

  const gooeyItems = useMemo<GooeyNavItem[]>(
    () =>
      navItems.map((item) => ({
        label: item.label,
        href: item.resolvedPath,
      })),
    [navItems]
  );

  const gooeyThemeStyle = useMemo<CSSProperties>(
    () =>
      ({
        '--gn-frame': 'rgba(19, 37, 66, 0.72)',
        '--gn-frame-edge': 'rgba(159, 208, 255, 0.18)',
        '--gn-frame-highlight': 'rgba(255, 255, 255, 0.08)',
        '--gn-frame-shadow': 'none',
        '--gn-ink': '#FFFFFF',
        '--gn-muted': 'rgba(226, 232, 240, 0.78)',
        '--gn-x': '10px',
        '--gn-y': '6px',
        '--gn-font': '12.5px',
        '--gn-pad': '4px',
        '--gn-gap': '2px',
      }) as CSSProperties,
    []
  );

  const handleGooeyClick = (
    event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    index: number
  ) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    const target = navItems[index];
    if (target && location.pathname !== target.resolvedPath) {
      navigate(target.resolvedPath);
    }
  };

  const userNotifications = useMemo(
    () =>
      currentUser
        ? [...state.notifications]
            .filter((n) => n.userId === currentUser.id)
            .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
        : [],
    [state.notifications, currentUser]
  );
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const demoAccounts = useMemo(
    () => state.users.filter((u) => Boolean(u.demoAccountLabel)),
    [state.users]
  );

  return (
    <div className="editorial-shell flex min-h-screen w-full flex-col overflow-x-clip bg-[#F5F8FC] text-[#0F1B2D]">
      <a
        href="#club-admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-[#132542] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Sticky Top Header (No Left Sidebar) */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060D1A] text-white">
        {/* Row 1: Brand + Active Club Workspace Switcher + Top-Right Admin Controls */}
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={activeClubId ? `/club-admin/${activeClubId}` : '/club-admin'}
              aria-label="Campus Connect Club Admin Portal"
              className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-[#9FD0FF]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#9FD0FF]/35 bg-[#132542] text-[11px] font-bold tracking-[0.06em] text-[#9FD0FF]">
                CC
              </span>
              <div className="hidden min-w-0 leading-tight sm:block">
                <p className="truncate text-[13px] font-semibold tracking-[0.03em] text-white">
                  Campus Connect
                </p>
                <p className="truncate text-[11px] text-white/55">{roleLabel}</p>
              </div>
            </Link>

            {activeWorkspace && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Managed club: ${activeWorkspace.club.name}`}
                    className="flex h-9 min-w-0 max-w-[230px] cursor-pointer items-center gap-2 rounded-lg border border-[#9FD0FF]/25 bg-[#132542]/80 px-2.5 text-left transition-colors hover:border-[#9FD0FF]/55 hover:bg-[#132542] focus-visible:outline-2 focus-visible:outline-[#9FD0FF] sm:max-w-[280px]"
                  >
                    <div className="shrink-0 overflow-hidden rounded-md [&_div]:h-5 [&_div]:w-5 [&_div]:rounded-md [&_div]:border-0 [&_svg]:h-3.5 [&_svg]:w-3.5">
                      <ClubEmblem
                        kind={activeWorkspace.club.emblem}
                        monogram={activeWorkspace.club.monogram}
                        variant="light"
                        size="sm"
                      />
                    </div>
                    <span className="truncate text-xs font-semibold text-white">
                      {activeWorkspace.club.name}
                    </span>
                    <ChevronDown
                      className="ml-auto h-3.5 w-3.5 shrink-0 text-[#9FD0FF]/80"
                      strokeWidth={1.75}
                    />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-72">
                  <DropdownMenuLabel>Authorized Admin Clubs</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {workspaces.map((ws) => {
                    const isSelected = ws.club.id === activeClubId;
                    return (
                      <DropdownMenuItem
                        key={ws.club.id}
                        onSelect={() => onSelectWorkspace(ws.club.id)}
                        className={cn(
                          'flex items-center justify-between gap-2 py-2',
                          isSelected && 'bg-[#EEF3F9]'
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="shrink-0 overflow-hidden rounded-md [&_div]:h-7 [&_div]:w-7 [&_div]:rounded-md [&_div]:border-[#DCE3EE]">
                            <ClubEmblem
                              kind={ws.club.emblem}
                              monogram={ws.club.monogram}
                              variant="light"
                              size="sm"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#0F1B2D]">
                              {ws.club.name}
                            </p>
                            <p className="truncate text-[11px] font-normal text-[#52627A]">
                              {ws.designation}
                            </p>
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#3B6EA5]" />
                        )}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Top-Right Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={
                    unreadCount > 0
                      ? `Updates (${unreadCount} unread)`
                      : 'Updates'
                  }
                  className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-white/85 transition-colors hover:border-[#9FD0FF]/40 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-[#9FD0FF]"
                >
                  <Bell className="h-4 w-4" strokeWidth={1.75} />
                  {unreadCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#3B6EA5] px-1 text-[9px] font-semibold text-white tabular-nums"
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-[calc(100vw-2rem)] max-w-[340px] p-0"
              >
                <div className="flex items-center justify-between border-b border-[#DCE3EE] px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-[#0F1B2D]">
                    Updates
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="cursor-pointer text-[11px] font-medium text-[#3B6EA5] hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 divide-y divide-[#DCE3EE] overflow-y-auto">
                  {userNotifications.length === 0 ? (
                    <p className="px-4 py-8 text-center text-xs text-[#52627A]">
                      You are all caught up.
                    </p>
                  ) : (
                    userNotifications.slice(0, 8).map((n) => (
                      <DropdownMenuItem
                        key={n.id}
                        onSelect={() => {
                          markNotificationRead(n.id);
                          navigate(
                            n.targetRoute.startsWith('/club-admin')
                              ? n.targetRoute
                              : activeClubId
                              ? `/club-admin/${activeClubId}`
                              : '/club-admin'
                          );
                        }}
                        className={cn(
                          'flex-col items-start gap-1 rounded-none px-3.5 py-2.5',
                          !n.read && 'bg-[#F5F8FC]'
                        )}
                      >
                        <div className="flex w-full items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-[#0F1B2D]">
                            {n.title}
                          </p>
                          {!n.read && (
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B6EA5]" />
                          )}
                        </div>
                        <p className="line-clamp-2 text-[11px] leading-relaxed font-normal text-[#52627A]">
                          {n.description}
                        </p>
                        <span className="text-[10px] font-normal text-[#52627A]/80">
                          {formatTimeAgo(n.timestamp)}
                        </span>
                      </DropdownMenuItem>
                    ))
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {currentUser && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Account menu for ${currentUser.name}`}
                    className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] pr-1.5 pl-1.5 text-left transition-colors hover:border-[#9FD0FF]/40 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-[#9FD0FF] sm:pr-2.5"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#132542] text-[10px] font-semibold text-[#9FD0FF]">
                      {currentUser.avatarInitials}
                    </span>
                    <span className="hidden max-w-[110px] truncate text-xs font-medium text-white sm:inline">
                      {currentUser.name.split(' ')[0]}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <div className="px-2.5 py-2">
                    <p className="truncate text-[13px] font-semibold text-[#0F1B2D]">
                      {currentUser.name}
                    </p>
                    <p className="truncate text-xs text-[#52627A]">
                      {currentUser.email}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge variant="navy">{roleLabel}</Badge>
                      {activeWorkspace && (
                        <Badge variant="outline">
                          {activeWorkspace.designation}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      setAccSavedMsg('');
                      setAccountOpen(true);
                    }}
                  >
                    <UserIcon
                      className="h-4 w-4 text-[#52627A]"
                      strokeWidth={1.75}
                    />
                    <span>My Account</span>
                  </DropdownMenuItem>
                  {activeClubId && (
                    <DropdownMenuItem
                      onSelect={() => navigate(`/club-admin/${activeClubId}/profile`)}
                    >
                      <span>Club Profile</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onSelect={() => navigate('/')}>
                    <Globe
                      className="h-4 w-4 text-[#52627A]"
                      strokeWidth={1.75}
                    />
                    <span>Public Site</span>
                  </DropdownMenuItem>

                  {demoAccounts.length > 0 && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuLabel className="flex items-center gap-1.5">
                        <Users className="h-3 w-3" strokeWidth={1.75} />
                        <span>Prototype Role Switcher</span>
                      </DropdownMenuLabel>
                      <div className="max-h-48 overflow-y-auto">
                        {demoAccounts.map((acc) => (
                          <DropdownMenuItem
                            key={acc.id}
                            onSelect={() => {
                              const res = loginAsDemoUser(acc.id);
                              if (res.user) {
                                navigate(
                                  getDefaultDashboardRoute(
                                    res.user,
                                    state.memberships
                                  )
                                );
                              }
                            }}
                            className={cn(
                              'flex-col items-start gap-0.5 py-1.5',
                              acc.id === currentUser.id && 'bg-[#EEF3F9]'
                            )}
                          >
                            <span className="text-xs font-medium text-[#0F1B2D]">
                              {acc.demoAccountLabel}
                            </span>
                            <span className="text-[11px] font-normal text-[#52627A]">
                              {acc.name}
                            </span>
                          </DropdownMenuItem>
                        ))}
                      </div>
                    </>
                  )}

                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      logout();
                      navigate('/login');
                    }}
                    className="text-[#B42318] data-[highlighted]:bg-[#FDF2F1] data-[highlighted]:text-[#B42318]"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.75} />
                    <span>Sign Out (Demo)</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Row 2: Horizontal React Bits Gooey Nav (exact 10 Club Admin sections) */}
        <div className="border-t border-white/10 bg-[#060D1A]/95 px-3 py-2 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1400px] justify-start overflow-x-auto [scrollbar-width:none] xl:justify-center [&::-webkit-scrollbar]:hidden">
            <GooeyNav
              items={gooeyItems}
              activeIndex={activeNavIndex}
              onItemClick={handleGooeyClick}
              theme="dark"
              color="#9FD0FF"
              activeTextColor="#060D1A"
              colors={['#3B6EA5', '#9FD0FF', '#38BDF8']}
              size="sm"
              frame
              animationTime={500}
              particleCount={10}
              timeVariance={180}
              spread={34}
              gooeyness={0.48}
              wobble={0.32}
              ariaLabel="Club Admin navigation"
              style={gooeyThemeStyle}
            />
          </div>
        </div>
      </header>

      {/* Secondary Breadcrumb Strip */}
      <div className="border-b border-[#DCE3EE] bg-white">
        <div className="mx-auto flex h-10 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex min-w-0 items-center gap-1.5 text-xs">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <li
                    key={`${crumb.label}-${idx}`}
                    className="flex min-w-0 items-center gap-1.5"
                  >
                    {idx > 0 && (
                      <ChevronRight
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-[#52627A]/60"
                        strokeWidth={1.75}
                      />
                    )}
                    {crumb.to && !isLast ? (
                      <Link
                        to={crumb.to}
                        className="truncate text-[#52627A] transition-colors hover:text-[#0F1B2D]"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        aria-current={isLast ? 'page' : undefined}
                        className={cn(
                          'truncate',
                          isLast
                            ? 'font-semibold text-[#0F1B2D]'
                            : 'text-[#52627A]'
                        )}
                      >
                        {crumb.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          {activeWorkspace && (
            <span className="hidden shrink-0 items-center gap-2 text-xs text-[#52627A] sm:inline-flex">
              <Badge variant="outline">{activeWorkspace.designation}</Badge>
            </span>
          )}
        </div>
      </div>

      <main
        id="club-admin-main"
        tabIndex={-1}
        className="min-w-0 flex-1 focus:outline-none"
      >
        {children}
      </main>

      {/* Separate Personal Account Modal (kept out of Club Profile) */}
      {currentUser && (
        <Dialog open={accountOpen} onOpenChange={setAccountOpen}>
          <DialogContent className="top-1/2 max-w-md -translate-y-1/2 p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#132542] text-xs font-semibold text-[#9FD0FF]">
                {currentUser.avatarInitials}
              </span>
              <div className="min-w-0">
                <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
                  My Account
                </DialogTitle>
                <DialogDescription className="truncate text-xs text-[#52627A]">
                  Personal details kept separate from Club Profile.
                </DialogDescription>
              </div>
            </div>

            <form onSubmit={handleAccountSave} className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="eb-acc-name" className="block text-xs font-semibold text-[#0F1B2D]">
                  Full Name
                </label>
                <input
                  id="eb-acc-name"
                  required
                  value={accName}
                  onChange={(e) => setAccName(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="eb-acc-email" className="block text-xs font-semibold text-[#0F1B2D]">
                  Official Email
                </label>
                <input
                  id="eb-acc-email"
                  type="email"
                  readOnly
                  disabled
                  value={currentUser.email}
                  className="mt-1 h-9 w-full cursor-not-allowed rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] px-3 text-sm text-[#52627A]"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="eb-acc-dept" className="block text-xs font-semibold text-[#0F1B2D]">
                    Department
                  </label>
                  <input
                    id="eb-acc-dept"
                    value={accDept}
                    onChange={(e) => setAccDept(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="eb-acc-phone" className="block text-xs font-semibold text-[#0F1B2D]">
                    Contact Number
                  </label>
                  <input
                    id="eb-acc-phone"
                    type="tel"
                    value={accPhone}
                    onChange={(e) => setAccPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="eb-acc-bio" className="block text-xs font-semibold text-[#0F1B2D]">
                  Bio
                </label>
                <textarea
                  id="eb-acc-bio"
                  rows={2}
                  value={accBio}
                  onChange={(e) => setAccBio(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm focus:border-[#3B6EA5] focus:outline-none"
                />
              </div>

              {accSavedMsg && (
                <p role="status" className="flex items-center gap-1.5 text-xs font-medium text-[#17734A]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span>{accSavedMsg}</span>
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setAccountOpen(false)}>
                  Close
                </Button>
                <Button type="submit" size="sm">
                  Save Account
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
