import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Globe,
  LogOut,
  Menu,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import {
  resolveRoleNavPath,
  type RoleNavGroup,
  type RoleNavItem,
} from '@/config/navigation';
import type { DashboardRole } from '@/types/platform';
import {
  formatTimeAgo,
  getDefaultDashboardRoute,
  type AuthorizedClubWorkspace,
} from '@/utils/permissions';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import {
  CommandSearchDialog,
  type CommandSearchEntry,
} from './CommandSearchDialog';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';

const SIDEBAR_STORAGE_KEY = 'campus_connect_sidebar_collapsed_v1';

export interface BreadcrumbEntry {
  label: string;
  to?: string;
}

export interface DashboardShellProps {
  role: DashboardRole;
  roleLabel: string;
  navGroups: RoleNavGroup[];
  activeClubId?: string;
  workspaces?: AuthorizedClubWorkspace[];
  workspaceScopeLabel?: string;
  onSelectWorkspace?: (clubId: string) => void;
  breadcrumbs: BreadcrumbEntry[];
  children: ReactNode;
}

function BrandMark({
  collapsed,
  roleLabel,
  onNavigate,
}: {
  collapsed: boolean;
  roleLabel: string;
  onNavigate?: () => void;
}) {
  return (
    <Link
      to="/"
      onClick={onNavigate}
      aria-label="Campus Connect home"
      className={cn(
        'flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-[#9FD0FF]',
        collapsed && 'justify-center'
      )}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#9FD0FF]/35 bg-[#132542] text-[11px] font-bold tracking-[0.06em] text-[#9FD0FF]">
        CC
      </span>
      {!collapsed && (
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold tracking-[0.04em] text-white">
            Campus Connect
          </p>
          <p className="truncate text-[11px] text-white/55">{roleLabel}</p>
        </div>
      )}
    </Link>
  );
}

export function DashboardShell({
  role,
  roleLabel,
  navGroups,
  activeClubId,
  workspaces = [],
  workspaceScopeLabel = 'Club Workspace',
  onSelectWorkspace,
  breadcrumbs,
  children,
}: DashboardShellProps) {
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

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close mobile/tablet drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const userNotifications = useMemo(
    () =>
      currentUser
        ? state.notifications.filter((n) => n.userId === currentUser.id)
        : [],
    [state.notifications, currentUser]
  );
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const demoAccounts = useMemo(
    () => state.users.filter((u) => Boolean(u.demoAccountLabel)),
    [state.users]
  );

  const commandEntries = useMemo<CommandSearchEntry[]>(() => {
    const list: CommandSearchEntry[] = [];
    for (const group of navGroups) {
      for (const item of group.items) {
        list.push({
          id: `${group.id}-${item.id}`,
          label: item.label,
          group: group.label,
          href: resolveRoleNavPath(item.path, activeClubId),
          icon: item.icon,
        });
      }
    }
    return list;
  }, [navGroups, activeClubId]);

  // Maximum 4 primary links + "More" trigger = 5 bottom nav items on mobile
  const mobilePrimaryItems = useMemo<RoleNavItem[]>(() => {
    const all = navGroups.flatMap((g) => g.items);
    const flagged = all.filter((item) => item.mobilePrimary);
    return (flagged.length > 0 ? flagged : all).slice(0, 4);
  }, [navGroups]);

  const isNavItemActive = (item: RoleNavItem): boolean => {
    const href = resolveRoleNavPath(item.path, activeClubId);
    if (location.pathname === href) return true;
    const isIndex =
      href === '/student' ||
      href === '/super-admin' ||
      href === `/member/clubs/${activeClubId}` ||
      href === `/club-admin/${activeClubId}`;
    if (isIndex) return false;
    return location.pathname.startsWith(`${href}/`);
  };

  const renderNavGroups = (isCollapsed: boolean, onItemClick?: () => void) => (
    <nav
      aria-label={`${roleLabel} navigation`}
      className={cn('space-y-5', isCollapsed ? 'px-2 py-4' : 'px-3 py-4')}
    >
      {navGroups.map((group, groupIdx) => (
        <div key={group.id}>
          {isCollapsed ? (
            groupIdx > 0 && (
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-px w-6 bg-white/10"
              />
            )
          ) : (
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-[0.12em] text-white/45 uppercase">
              {group.label}
            </p>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const href = resolveRoleNavPath(item.path, activeClubId);
              const active = isNavItemActive(item);

              const linkEl = (
                <Link
                  to={href}
                  onClick={onItemClick}
                  aria-current={active ? 'page' : undefined}
                  aria-label={isCollapsed ? item.label : undefined}
                  className={cn(
                    'group relative flex items-center rounded-md text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#9FD0FF]',
                    isCollapsed
                      ? 'mx-auto h-10 w-10 justify-center'
                      : 'gap-2.5 px-2.5 py-2',
                    active
                      ? 'bg-[#132542] text-white'
                      : 'text-white/70 hover:bg-white/[0.06] hover:text-white'
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full bg-[#9FD0FF]',
                        isCollapsed && 'top-2 bottom-2'
                      )}
                    />
                  )}
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      active
                        ? 'text-[#9FD0FF]'
                        : 'text-white/55 group-hover:text-white/90'
                    )}
                    strokeWidth={1.75}
                  />
                  {!isCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </Link>
              );

              return (
                <li key={item.id}>
                  {isCollapsed ? (
                    <Tooltip>
                      <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                      <TooltipContent side="right">{item.label}</TooltipContent>
                    </Tooltip>
                  ) : (
                    linkEl
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const renderSidebarFooter = (isCollapsed: boolean, onAction?: () => void) => (
    <div
      className={cn(
        'border-t border-white/10',
        isCollapsed ? 'space-y-1.5 p-2' : 'space-y-2 p-3'
      )}
    >
      {isCollapsed ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              to="/"
              onClick={onAction}
              aria-label="Public Site"
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-md text-white/65 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-[#9FD0FF]"
            >
              <Globe className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">Public Site</TooltipContent>
        </Tooltip>
      ) : (
        <Link
          to="/"
          onClick={onAction}
          className="flex items-center gap-2 rounded-md border border-white/10 px-2.5 py-2 text-xs font-medium text-white/75 transition-colors hover:border-[#9FD0FF]/35 hover:bg-white/[0.04] hover:text-white focus-visible:outline-2 focus-visible:outline-[#9FD0FF]"
        >
          <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          <span className="truncate">Back to Public Site</span>
        </Link>
      )}

      {!isCollapsed && (
        <p className="px-1 text-[10px] tracking-[0.06em] text-white/35 uppercase">
          NIT Rourkela · SAC
        </p>
      )}
    </div>
  );

  const hasWorkspaceSwitcher =
    workspaces.length > 0 && Boolean(onSelectWorkspace);

  return (
    <TooltipProvider delayDuration={120}>
      <div className="editorial-shell flex min-h-screen w-full overflow-x-clip bg-[#F5F8FC] text-[#0F1B2D]">
        <a
          href="#dashboard-main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-[#132542] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>

        {/* Persistent Desktop Sidebar (lg+) */}
        <aside
          data-role={role}
          className={cn(
            'sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r border-white/10 bg-[#060D1A] text-white transition-[width] duration-200 ease-out lg:flex',
            collapsed ? 'w-16' : 'w-64'
          )}
        >
          <div
            className={cn(
              'flex h-14 shrink-0 items-center border-b border-white/10',
              collapsed ? 'justify-center px-2' : 'px-4'
            )}
          >
            <BrandMark collapsed={collapsed} roleLabel={roleLabel} />
          </div>

          {hasWorkspaceSwitcher && (
            <div
              className={cn(
                'shrink-0 border-b border-white/10',
                collapsed ? 'p-2' : 'p-3'
              )}
            >
              <WorkspaceSwitcher
                workspaces={workspaces}
                activeClubId={activeClubId}
                scopeLabel={workspaceScopeLabel}
                collapsed={collapsed}
                onSelectWorkspace={onSelectWorkspace!}
              />
            </div>
          )}

          <div className="editorial-sidebar-scroll min-h-0 flex-1 overflow-y-auto">
            {renderNavGroups(collapsed)}
          </div>

          {renderSidebarFooter(collapsed)}
        </aside>

        {/* Mobile / Tablet Navigation Sheet */}
        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetContent side="left" className="p-0">
            <SheetTitle className="sr-only">{roleLabel} Navigation</SheetTitle>
            <SheetDescription className="sr-only">
              Navigate sections and authorized workspaces for the {roleLabel}{' '}
              dashboard.
            </SheetDescription>

            <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-4">
              <BrandMark
                collapsed={false}
                roleLabel={roleLabel}
                onNavigate={() => setDrawerOpen(false)}
              />
              <SheetClose
                aria-label="Close navigation menu"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-white/65 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#9FD0FF]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </SheetClose>
            </div>

            {hasWorkspaceSwitcher && (
              <div className="shrink-0 border-b border-white/10 p-3">
                <WorkspaceSwitcher
                  workspaces={workspaces}
                  activeClubId={activeClubId}
                  scopeLabel={workspaceScopeLabel}
                  onSelectWorkspace={(nextId) => {
                    setDrawerOpen(false);
                    onSelectWorkspace!(nextId);
                  }}
                />
              </div>
            )}

            <div className="editorial-sidebar-scroll min-h-0 flex-1 overflow-y-auto">
              {renderNavGroups(false, () => setDrawerOpen(false))}
            </div>

            {renderSidebarFooter(false, () => setDrawerOpen(false))}
          </SheetContent>
        </Sheet>

        {/* Main Column */}
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          {/* Topbar (56px) */}
          <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#DCE3EE] bg-white px-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              {/* Desktop Collapse Toggle */}
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-expanded={!collapsed}
                className="hidden h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#52627A] transition-colors hover:bg-[#EEF3F9] hover:text-[#0F1B2D] lg:flex"
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>

              {/* Mobile / Tablet Drawer Trigger */}
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#52627A] transition-colors hover:bg-[#EEF3F9] hover:text-[#0F1B2D] lg:hidden"
              >
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              </button>

              {/* Breadcrumbs */}
              <nav aria-label="Breadcrumb" className="min-w-0">
                <ol className="flex min-w-0 items-center gap-1.5 text-[13px]">
                  {breadcrumbs.map((crumb, idx) => {
                    const isLast = idx === breadcrumbs.length - 1;
                    return (
                      <li
                        key={`${crumb.label}-${idx}`}
                        className={cn(
                          'flex min-w-0 items-center gap-1.5',
                          !isLast && 'hidden sm:flex'
                        )}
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
            </div>

            {/* Right Utility Actions */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* Search / Command Entry */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search navigation"
                className="flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] px-2.5 text-xs text-[#52627A] transition-colors hover:border-[#3B6EA5]/40 hover:bg-[#EEF3F9] hover:text-[#0F1B2D] sm:px-3"
              >
                <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span className="hidden md:inline">Search...</span>
                <kbd className="hidden rounded border border-[#DCE3EE] bg-white px-1 py-0.5 text-[10px] font-medium text-[#52627A] md:inline-block">
                  ⌘K
                </kbd>
              </button>

              {/* Notifications Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={
                      unreadCount > 0
                        ? `Notifications (${unreadCount} unread)`
                        : 'Notifications'
                    }
                    className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE3EE] bg-white text-[#52627A] transition-colors hover:bg-[#EEF3F9] hover:text-[#0F1B2D]"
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
                      Notifications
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
                            navigate(n.targetRoute);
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

              {/* Profile Menu */}
              {currentUser && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Account menu for ${currentUser.name}`}
                      className="flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-[#DCE3EE] bg-white pr-1 pl-1 text-left transition-colors hover:bg-[#EEF3F9] sm:pr-2.5"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#132542] text-[10px] font-semibold text-[#9FD0FF]">
                        {currentUser.avatarInitials}
                      </span>
                      <span className="hidden max-w-[112px] truncate text-xs font-medium text-[#0F1B2D] sm:inline">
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
                        <Badge variant="primary">{roleLabel}</Badge>
                      </div>
                    </div>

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

                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => navigate('/')}>
                      <Globe
                        className="h-4 w-4 text-[#52627A]"
                        strokeWidth={1.75}
                      />
                      <span>Public Site</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => {
                        logout();
                        navigate('/login');
                      }}
                      className="text-[#B42318] data-[highlighted]:bg-[#FDF2F1] data-[highlighted]:text-[#B42318]"
                    >
                      <LogOut className="h-4 w-4" strokeWidth={1.75} />
                      <span>Sign Out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </header>

          {/* Main Content Area */}
          <main
            id="dashboard-main"
            tabIndex={-1}
            className="min-w-0 flex-1 pb-20 focus:outline-none md:pb-0"
          >
            {children}
          </main>
        </div>

        {/* Mobile Bottom Navigation (max 5 items: 4 primary + More) */}
        <nav
          aria-label="Mobile quick navigation"
          className="fixed right-0 bottom-0 left-0 z-20 flex h-16 items-stretch border-t border-[#DCE3EE] bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {mobilePrimaryItems.map((item) => {
            const Icon = item.icon;
            const href = resolveRoleNavPath(item.path, activeClubId);
            const active = isNavItemActive(item);
            return (
              <Link
                key={item.id}
                to={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors',
                  active
                    ? 'text-[#3B6EA5]'
                    : 'text-[#52627A] hover:text-[#0F1B2D]'
                )}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-4 left-4 h-0.5 rounded-b-full bg-[#3B6EA5]"
                  />
                )}
                <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                <span className="max-w-full truncate">{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open more navigation options"
            className="flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium text-[#52627A] transition-colors hover:text-[#0F1B2D]"
          >
            <MoreHorizontal className="h-5 w-5 shrink-0" strokeWidth={1.75} />
            <span>More</span>
          </button>
        </nav>

        <CommandSearchDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          navEntries={commandEntries}
          workspaces={workspaces}
          onSelectWorkspace={onSelectWorkspace}
          roleLabel={roleLabel}
        />
      </div>
    </TooltipProvider>
  );
}
