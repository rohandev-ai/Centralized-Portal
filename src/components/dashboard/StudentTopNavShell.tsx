import { useMemo, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Globe,
  LogOut,
  Users,
} from 'lucide-react';
import { GooeyNav, type GooeyNavItem } from '@/components/GooeyNav';
import { usePlatform } from '@/context/PlatformContext';
import type { RoleNavGroup, RoleNavItem } from '@/config/navigation';
import { formatTimeAgo, getDefaultDashboardRoute } from '@/utils/permissions';
import { Badge } from '@/components/ui/badge';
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

interface StudentTopNavShellProps {
  roleLabel: string;
  navGroups: RoleNavGroup[];
  breadcrumbs: BreadcrumbEntry[];
  children: ReactNode;
}

const VALID_STUDENT_ROUTES = new Set([
  '/student/clubs',
  '/student/events',
  '/student/inductions',
  '/student/registrations',
  '/student/announcements',
  '/student/profile',
]);

function resolveNotificationRoute(raw: string): string {
  if (VALID_STUDENT_ROUTES.has(raw)) return raw;
  if (raw.startsWith('/student/applications')) return '/student/inductions';
  if (raw.startsWith('/student/events')) return '/student/events';
  if (raw.startsWith('/student/registrations')) return '/student/registrations';
  if (raw.startsWith('/student/announcements')) return '/student/announcements';
  if (raw.startsWith('/student/profile')) return '/student/profile';
  return '/student/clubs';
}

/**
 * Horizontal top-navigation shell dedicated exclusively to the Student / Non-Member Dashboard.
 * Matches ExternalTopNavShell visually (single sticky #060D1A bar on desktop with centered
 * React Bits Gooey Nav + compact responsive Gooey Nav strip on tablet/mobile) with zero
 * left sidebar and exactly 6 sections:
 * Clubs, Events, Inductions, Registration, Announcements, Profile.
 *
 * Completely independent from ExternalTopNavShell so External User remains untouched.
 */
export function StudentTopNavShell({
  roleLabel,
  navGroups,
  breadcrumbs,
  children,
}: StudentTopNavShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    state,
    currentUser,
    logout,
    loginAsDemoUser,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePlatform();

  const navItems = useMemo<RoleNavItem[]>(
    () => navGroups.flatMap((g) => g.items),
    [navGroups]
  );

  const activeNavIndex = useMemo(() => {
    const exact = navItems.findIndex((item) => location.pathname === item.path);
    if (exact >= 0) return exact;
    const prefix = navItems.findIndex((item) =>
      location.pathname.startsWith(`${item.path}/`)
    );
    return prefix >= 0 ? prefix : 0;
  }, [navItems, location.pathname]);

  const desktopGooeyItems = useMemo<GooeyNavItem[]>(
    () =>
      navItems.map((item) => {
        const Icon = item.icon;
        return {
          label: item.label,
          href: item.path,
          icon: <Icon strokeWidth={1.75} />,
        };
      }),
    [navItems]
  );

  const compactGooeyItems = useMemo<GooeyNavItem[]>(
    () =>
      navItems.map((item) => ({
        label: item.label,
        href: item.path,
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
    if (target && location.pathname !== target.path) {
      navigate(target.path);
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
        href="#student-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-[#132542] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Sticky Horizontal Top Navigation Bar (matching External User) */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060D1A] text-white">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link
            to="/student/clubs"
            aria-label="Campus Connect Student Portal"
            className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-[#9FD0FF]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#9FD0FF]/35 bg-[#132542] text-[11px] font-bold tracking-[0.06em] text-[#9FD0FF]">
              CC
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[13px] font-semibold tracking-[0.03em] text-white">
                Campus Connect
              </p>
              <p className="truncate text-[11px] text-white/55">{roleLabel}</p>
            </div>
          </Link>

          {/* Desktop Horizontal Navigation — React Bits Gooey Nav (6 exact items) */}
          <div className="hidden lg:flex lg:items-center lg:overflow-x-clip">
            <GooeyNav
              items={desktopGooeyItems}
              activeIndex={activeNavIndex}
              onItemClick={handleGooeyClick}
              theme="dark"
              color="#9FD0FF"
              activeTextColor="#060D1A"
              colors={['#3B6EA5', '#9FD0FF', '#38BDF8']}
              size="sm"
              frame
              animationTime={520}
              particleCount={12}
              timeVariance={220}
              spread={40}
              gooeyness={0.5}
              wobble={0.35}
              ariaLabel="Student navigation"
              style={
                {
                  ...gooeyThemeStyle,
                  '--gn-x': '12px',
                  '--gn-y': '7px',
                  '--gn-font': '13px',
                } as CSSProperties
              }
            />
          </div>

          {/* Top-Right Account Controls */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Compact Notification Indicator Popover (no separate Notifications page) */}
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
                          navigate(resolveNotificationRoute(n.targetRoute));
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

            {/* Student Account / Institutional Email Dropdown */}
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
                    <span className="hidden max-w-[100px] truncate text-xs font-medium text-white sm:inline">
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
                    <div className="mt-2">
                      <Badge variant="primary">{roleLabel} · NIT Rourkela</Badge>
                    </div>
                  </div>

                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => navigate('/student/profile')}>
                    <span>Profile</span>
                  </DropdownMenuItem>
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
                        {demoAccounts.map((acc) => {
                          const isCurrent = acc.id === currentUser.id;
                          return (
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
                                isCurrent && 'bg-[#EEF3F9]'
                              )}
                            >
                              <span className="text-xs font-medium text-[#0F1B2D]">
                                {acc.demoAccountLabel}
                              </span>
                              <span className="text-[11px] font-normal text-[#52627A]">
                                {acc.name}
                              </span>
                            </DropdownMenuItem>
                          );
                        })}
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

        {/* Mobile / Tablet Gooey Nav Strip (retains full Gooey Nav interaction) */}
        <div className="border-t border-white/10 px-3 py-2 lg:hidden">
          <div className="flex w-full justify-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <GooeyNav
              items={compactGooeyItems}
              activeIndex={activeNavIndex}
              onItemClick={handleGooeyClick}
              theme="dark"
              color="#9FD0FF"
              activeTextColor="#060D1A"
              colors={['#3B6EA5', '#9FD0FF', '#38BDF8']}
              size="sm"
              frame
              animationTime={480}
              particleCount={10}
              timeVariance={180}
              spread={34}
              gooeyness={0.48}
              wobble={0.32}
              ariaLabel="Student navigation"
              style={
                {
                  ...gooeyThemeStyle,
                  '--gn-x': '10px',
                  '--gn-y': '6px',
                  '--gn-font': '12px',
                  '--gn-pad': '4px',
                } as CSSProperties
              }
            />
          </div>
        </div>
      </header>

      {/* Secondary Breadcrumb Strip (matching External User) */}
      <div className="border-b border-[#DCE3EE] bg-white">
        <div className="mx-auto flex h-10 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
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

          <Link
            to="/"
            className="hidden shrink-0 items-center gap-1.5 text-xs font-medium text-[#52627A] transition-colors hover:text-[#3B6EA5] sm:inline-flex"
          >
            <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Public Site</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <main id="student-main" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
        {children}
      </main>
    </div>
  );
}
