import { useMemo, useState } from 'react';
import { Building2, ClipboardList, Info, Ticket, Users } from 'lucide-react';
import {
  ContentContainer,
  PageHeader,
  StatCard,
  StatsStrip,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import { getSampleGrowthTrends } from '@/data/superAdminDemoData';

type TrendMetric = 'users' | 'registrations' | 'applications';

export function SuperAdminReportsPage() {
  const { state } = usePlatform();
  const [trendMetric, setTrendMetric] = useState<TrendMetric>('users');

  const trends = useMemo(() => getSampleGrowthTrends(), []);
  const maxTrendValue = Math.max(1, ...trends.map((t) => t[trendMetric]));

  const clubTable = useMemo(
    () =>
      [...state.clubs]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((club) => ({
          club,
          members: state.memberships.filter(
            (m) => m.clubId === club.id && m.status === 'active'
          ).length,
          admins: state.memberships.filter(
            (m) => m.clubId === club.id && m.status === 'active' && m.role === 'club_admin'
          ).length,
          events: state.events.filter((e) => e.clubId === club.id && !e.archived).length,
          registrations: state.eventRegistrations.filter(
            (r) => r.clubId === club.id && r.status !== 'Cancelled'
          ).length,
          applications: state.applications.filter((a) => a.clubId === club.id).length,
        })),
    [state]
  );

  const userBreakdown = useMemo(() => {
    const external = state.users.filter((u) => u.platformRole === 'external').length;
    const superAdmins = state.users.filter((u) => u.platformRole === 'super_admin').length;
    const students = state.users.filter((u) => u.platformRole === 'student');
    const ebIds = new Set(
      state.memberships
        .filter((m) => m.status === 'active' && m.role === 'club_admin')
        .map((m) => m.userId)
    );
    const memberIds = new Set(
      state.memberships.filter((m) => m.status === 'active').map((m) => m.userId)
    );
    const ebCount = students.filter((u) => ebIds.has(u.id)).length;
    const memberOnly = students.filter((u) => memberIds.has(u.id) && !ebIds.has(u.id)).length;
    const plainStudents = students.filter((u) => !memberIds.has(u.id)).length;
    return [
      { label: 'Students (Non-Member)', count: plainStudents, color: 'bg-[#9FD0FF]' },
      { label: 'Club Members (Students)', count: memberOnly, color: 'bg-[#3B6EA5]' },
      { label: 'Club Admins / EB', count: ebCount, color: 'bg-[#132542]' },
      { label: 'External Users', count: external, color: 'bg-[#8A5A00]' },
      { label: 'Super Admin', count: superAdmins, color: 'bg-[#060D1A]' },
    ];
  }, [state.users, state.memberships]);

  const activeClubs = state.clubs.filter((c) => c.sacApproved && c.isVisible).length;
  const totalRegs = state.eventRegistrations.filter((r) => r.status !== 'Cancelled').length;
  const totalUsers = Math.max(1, state.users.length);

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Central Administration"
        title="Reports"
        description="Readable platform-wide metrics combining live prototype counts with clearly labelled sample growth projections."
      />

      <StatsStrip>
        <StatCard
          label="Total Users"
          value={state.users.length}
          meta="Across all portal roles"
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Active Clubs"
          value={activeClubs}
          meta={`${state.clubs.length} total registered`}
          icon={Building2}
        />
        <StatCard
          label="Event Registrations"
          value={totalRegs}
          meta={`Across ${state.events.length} events`}
          icon={Ticket}
          tone="success"
        />
        <StatCard
          label="Induction Applications"
          value={state.applications.length}
          meta={`${state.clubs.filter((c) => c.inductionStatus === 'OPEN').length} clubs open`}
          icon={ClipboardList}
          tone="warning"
        />
      </StatsStrip>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 6-Month Growth Trend Bar Chart */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>6-Month Activity Trend</CardTitle>
                <Badge variant="warning">Sample Projection</Badge>
              </div>
              <p className="mt-1 flex items-center gap-1 text-xs text-[#52627A]">
                <Info className="h-3.5 w-3.5 text-[#3B6EA5]" />
                Historical time-series requires backend persistence.
              </p>
            </div>
            <div className="inline-flex gap-1 rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] p-1">
              {(
                [
                  ['users', 'Users'],
                  ['registrations', 'Regs'],
                  ['applications', 'Apps'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTrendMetric(id)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium ${
                    trendMetric === id
                      ? 'bg-[#132542] text-white'
                      : 'text-[#52627A] hover:text-[#0F1B2D]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex h-52 items-end justify-between gap-3 pt-4">
              {trends.map((pt) => {
                const value = pt[trendMetric];
                const pct = Math.max(8, Math.round((value / maxTrendValue) * 100));
                return (
                  <div key={pt.month} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#0F1B2D] tabular-nums">
                      {value}
                    </span>
                    <div className="flex h-36 w-full max-w-[52px] items-end rounded-t-lg bg-[#EEF3F9]">
                      <div
                        className="w-full rounded-t-lg bg-[#3B6EA5] transition-all duration-300"
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-[#52627A]">{pt.month}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* User Composition */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>User Role Composition</CardTitle>
            <p className="text-xs text-[#52627A]">Live breakdown from current accounts</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#EEF3F9]">
              {userBreakdown.map((item) =>
                item.count > 0 ? (
                  <div
                    key={item.label}
                    className={item.color}
                    style={{ width: `${(item.count / totalUsers) * 100}%` }}
                    title={`${item.label}: ${item.count}`}
                  />
                ) : null
              )}
            </div>
            <ul className="space-y-2.5 text-xs">
              {userBreakdown.map((item) => (
                <li key={item.label} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[#0F1B2D]">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`} />
                    {item.label}
                  </span>
                  <span className="font-semibold text-[#0F1B2D] tabular-nums">
                    {item.count}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Club-Wise Live Summary */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Club-Wise Activity Summary</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-y border-[#DCE3EE] bg-[#F5F8FC] text-[11px] font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                <tr>
                  <th className="px-5 py-3">Club</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3 text-right">Members</th>
                  <th className="px-5 py-3 text-right">EB Admins</th>
                  <th className="px-5 py-3 text-right">Events</th>
                  <th className="px-5 py-3 text-right">Registrations</th>
                  <th className="px-5 py-3 text-right">Applications</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EE]">
                {clubTable.map((row) => (
                  <tr key={row.club.id} className="hover:bg-[#F5F8FC]/70">
                    <td className="px-5 py-3 font-semibold text-[#0F1B2D]">{row.club.name}</td>
                    <td className="px-5 py-3 text-xs text-[#52627A]">{row.club.category}</td>
                    <td className="px-5 py-3 text-right text-xs tabular-nums">{row.members}</td>
                    <td className="px-5 py-3 text-right text-xs tabular-nums">{row.admins}</td>
                    <td className="px-5 py-3 text-right text-xs tabular-nums">{row.events}</td>
                    <td className="px-5 py-3 text-right text-xs tabular-nums">{row.registrations}</td>
                    <td className="px-5 py-3 text-right text-xs tabular-nums">{row.applications}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ContentContainer>
  );
}
