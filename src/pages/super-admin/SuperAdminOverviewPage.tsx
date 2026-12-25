import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  ClipboardList,
  Info,
  Megaphone,
  Shield,
  Users,
} from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
  PageSectionHeader,
  StatCard,
  StatsStrip,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import {
  getSamplePendingClubRequests,
  getSamplePlatformActivity,
} from '@/data/superAdminDemoData';
import { resolveInductionWindowState } from '@/services/studentPortal';
import { formatTimeAgo, getEventLifecycle } from '@/utils/permissions';

export function SuperAdminOverviewPage() {
  const { state } = usePlatform();

  const samplePending = useMemo(() => getSamplePendingClubRequests(), []);
  const sampleActivity = useMemo(() => getSamplePlatformActivity(), []);

  const metrics = useMemo(() => {
    const totalUsers = state.users.length;
    const studentCount = state.users.filter((u) => u.platformRole === 'student').length;
    const externalCount = state.users.filter((u) => u.platformRole === 'external').length;
    const activeClubs = state.clubs.filter((c) => c.isVisible && c.sacApproved).length;
    const realPendingClubs = state.clubs.filter((c) => !c.sacApproved).length;
    const pendingClubApprovals = realPendingClubs + samplePending.length;
    const totalEvents = state.events.filter((e) => !e.archived).length;
    const upcomingEvents = state.events.filter(
      (e) => !e.archived && getEventLifecycle(e) !== 'Completed'
    ).length;

    const activeInductions = state.inductions.filter((ind) => {
      if (ind.archived) return false;
      const club = state.clubs.find((c) => c.id === ind.clubId);
      if (!club) return false;
      return resolveInductionWindowState(club, ind) === 'Open';
    }).length;

    const pendingApps = state.applications.filter((a) =>
      ['Submitted', 'Under Review', 'Shortlisted'].includes(a.status)
    ).length;

    return {
      totalUsers,
      studentCount,
      externalCount,
      totalClubs: state.clubs.length,
      activeClubs,
      realPendingClubs,
      pendingClubApprovals,
      totalEvents,
      upcomingEvents,
      activeInductions,
      pendingApps,
    };
  }, [state, samplePending.length]);

  const { activityFeed, hasDemoActivity } = useMemo(() => {
    const realLogs = (state.auditLogs ?? []).slice(0, 5).map((log) => ({
      id: log.id,
      entityType: log.entityType,
      action: log.action,
      entityLabel: log.entityLabel,
      actorName: log.actorName,
      timestamp: log.timestamp,
      isDemo: false,
    }));
    if (realLogs.length >= 4) return { activityFeed: realLogs, hasDemoActivity: false };
    const needed = 5 - realLogs.length;
    return {
      activityFeed: [...realLogs, ...sampleActivity.slice(0, needed)],
      hasDemoActivity: true,
    };
  }, [state.auditLogs, sampleActivity]);

  const topClubs = useMemo(
    () =>
      [...state.clubs]
        .map((club) => ({
          club,
          members: state.memberships.filter(
            (m) => m.clubId === club.id && m.status === 'active'
          ).length,
          events: state.events.filter((e) => e.clubId === club.id && !e.archived).length,
        }))
        .sort((a, b) => b.members - a.members)
        .slice(0, 5),
    [state.clubs, state.memberships, state.events]
  );
  const maxMembers = Math.max(1, ...topClubs.map((c) => c.members));

  return (
    <ContentContainer className="space-y-8">
      <PageHeader
        eyebrow="Central Administration"
        badge={<Badge variant="navy">Super Admin</Badge>}
        title="Platform Overview"
        description={`High-level oversight for ${state.platformSettings.institutionName}. Club operations remain isolated inside each Club Admin workspace.`}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link to="/super-admin/announcements">
                <Megaphone className="h-4 w-4" strokeWidth={1.75} />
                <span>Announcements</span>
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/super-admin/clubs">
                <Building2 className="h-4 w-4" strokeWidth={1.75} />
                <span>Review Clubs</span>
              </Link>
            </Button>
          </>
        }
      />

      {/* Primary Summary Strip */}
      <StatsStrip className="xl:grid-cols-5">
        <StatCard
          label="Registered Users"
          value={metrics.totalUsers}
          meta={`${metrics.studentCount} students · ${metrics.externalCount} external`}
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Active Clubs"
          value={metrics.activeClubs}
          meta={`${metrics.totalClubs} total registered`}
          icon={Building2}
          tone="default"
        />
        <StatCard
          label="Total Events"
          value={metrics.totalEvents}
          meta={`${metrics.upcomingEvents} upcoming or ongoing`}
          icon={Calendar}
          tone="success"
        />
        <StatCard
          label="Active Inductions"
          value={metrics.activeInductions}
          meta={`${metrics.pendingApps} open applications`}
          icon={ClipboardList}
          tone="default"
        />
        <StatCard
          label="Pending Club Approvals"
          value={metrics.pendingClubApprovals}
          meta={
            metrics.realPendingClubs > 0
              ? `${metrics.realPendingClubs} live · ${samplePending.length} sample`
              : `${samplePending.length} sample requests`
          }
          icon={Shield}
          tone="warning"
        />
      </StatsStrip>

      {/* Important Pending Actions */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FDF6E7] text-[#8A5A00]">
              <AlertCircle className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#0F1B2D]">
                Important Pending Actions
              </h2>
              <p className="mt-0.5 text-xs text-[#52627A]">
                {metrics.pendingClubApprovals} club registration request
                {metrics.pendingClubApprovals === 1 ? '' : 's'} awaiting approval and{' '}
                {metrics.activeInductions} active induction window
                {metrics.activeInductions === 1 ? '' : 's'} across campus.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="navy" size="sm">
              <Link to="/super-admin/clubs?status=Pending">
                <span>Approve Clubs ({metrics.pendingClubApprovals})</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/super-admin/events">
                <span>Monitor Events &amp; Inductions</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/super-admin/users">
                <span>Manage Users</span>
              </Link>
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Compact Club Snapshot */}
        <Card className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Top Active Clubs</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/super-admin/reports">
                <span>Open Reports</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {topClubs.map(({ club, members, events }) => (
              <div key={club.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-[#0F1B2D]">{club.name}</span>
                  <span className="shrink-0 text-[#52627A] tabular-nums">
                    {members} members · {events} events
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF3F9]">
                  <div
                    className="h-full rounded-full bg-[#3B6EA5]"
                    style={{ width: `${Math.round((members / maxMembers) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Compact Recent Platform Activity */}
        <section className="space-y-3 lg:col-span-6">
          <PageSectionHeader
            title="Recent Platform Activity"
            actions={
              hasDemoActivity ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-[#52627A]">
                  <Info className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
                  Includes sample activity
                </span>
              ) : undefined
            }
          />
          {activityFeed.length === 0 ? (
            <EmptyState
              icon={Shield}
              title="No recent platform activity"
              description="Governance changes, club approvals, and portal notices appear here."
            />
          ) : (
            <Card className="divide-y divide-[#DCE3EE]">
              {activityFeed.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline">{item.entityType}</Badge>
                      {item.isDemo && <Badge variant="warning">Sample</Badge>}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#0F1B2D]">
                      {item.action}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#52627A]">
                      {item.entityLabel} · {item.actorName}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#52627A]">
                    {formatTimeAgo(item.timestamp)}
                  </span>
                </div>
              ))}
            </Card>
          )}
        </section>
      </div>
    </ContentContainer>
  );
}
