import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { BarChart3, CheckSquare, ClipboardCheck, FileText, Users } from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
  StatCard,
  StatsStrip,
} from '@/components/dashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import { getClubById, getClubRoster } from '@/services/clubAdminPortal';

function BreakdownBar({
  label,
  count,
  total,
  colorClass,
}: {
  label: string;
  count: number;
  total: number;
  colorClass: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#0F1B2D]">{label}</span>
        <span className="text-[#52627A] tabular-nums">
          {count} ({pct}%)
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF3F9]">
        <div
          className={`h-full rounded-full ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function ClubAdminReportsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state } = usePlatform();

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const roster = useMemo(() => getClubRoster(state, clubId), [state, clubId]);

  const activeMembers = roster.filter((r) => r.membership.status === 'active').length;
  const ebMembers = roster.filter(
    (r) => r.membership.status === 'active' && r.membership.role === 'club_admin'
  ).length;
  const apps = state.applications.filter((a) => a.clubId === clubId);
  const regs = state.eventRegistrations.filter((r) => r.clubId === clubId);
  const tasks = state.tasks.filter((t) => t.clubId === clubId);
  const attendance = state.attendance.filter((a) => a.clubId === clubId);

  const taskCompleted = tasks.filter((t) => t.status === 'Completed').length;
  const taskPct = tasks.length > 0 ? Math.round((taskCompleted / tasks.length) * 100) : null;
  const attPresent = attendance.filter((a) => a.status === 'Present').length;
  const attPct = attendance.length > 0 ? Math.round((attPresent / attendance.length) * 100) : null;

  if (!club) return null;

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Reports & Analytics"
        description={`Operational summaries derived strictly from live ${club.name} records. Sections without data display empty states rather than fabricated numbers.`}
      />

      <StatsStrip>
        <StatCard
          label="Active Members"
          value={activeMembers}
          meta={`${ebMembers} Club Admin / EB`}
          icon={Users}
        />
        <StatCard
          label="Induction Applications"
          value={apps.length}
          meta={`${apps.filter((a) => a.status === 'Selected').length} selected`}
          icon={FileText}
          tone="primary"
        />
        <StatCard
          label="Task Completion"
          value={taskPct !== null ? `${taskPct}%` : 'N/A'}
          meta={tasks.length > 0 ? `${taskCompleted} of ${tasks.length} completed` : 'No tasks yet'}
          icon={CheckSquare}
          tone="success"
        />
        <StatCard
          label="Attendance Rate"
          value={attPct !== null ? `${attPct}%` : 'N/A'}
          meta={attendance.length > 0 ? `${attPresent} of ${attendance.length} Present` : 'No attendance recorded'}
          icon={ClipboardCheck}
          tone="warning"
        />
      </StatsStrip>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Induction Applications Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {apps.length === 0 ? (
              <EmptyState
                icon={BarChart3}
                title="No application data"
                description="No induction applications exist for this club yet."
              />
            ) : (
              <>
                <BreakdownBar label="Submitted" count={apps.filter((a) => a.status === 'Submitted').length} total={apps.length} colorClass="bg-[#52627A]" />
                <BreakdownBar label="Under Review" count={apps.filter((a) => a.status === 'Under Review').length} total={apps.length} colorClass="bg-[#3B6EA5]" />
                <BreakdownBar label="Shortlisted" count={apps.filter((a) => a.status === 'Shortlisted').length} total={apps.length} colorClass="bg-[#8A5A00]" />
                <BreakdownBar label="Selected" count={apps.filter((a) => a.status === 'Selected').length} total={apps.length} colorClass="bg-[#17734A]" />
                <BreakdownBar label="Rejected" count={apps.filter((a) => a.status === 'Rejected').length} total={apps.length} colorClass="bg-[#B42318]" />
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Event Registration Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {regs.length === 0 ? (
              <EmptyState
                icon={BarChart3}
                title="No registration data"
                description="No event registrations have been submitted for this club yet."
              />
            ) : (
              <>
                <BreakdownBar label="Registered" count={regs.filter((r) => r.status === 'Registered').length} total={regs.length} colorClass="bg-[#3B6EA5]" />
                <BreakdownBar label="Confirmed" count={regs.filter((r) => r.status === 'Confirmed').length} total={regs.length} colorClass="bg-[#17734A]" />
                <BreakdownBar label="Under Review" count={regs.filter((r) => r.status === 'Under Review').length} total={regs.length} colorClass="bg-[#8A5A00]" />
                <BreakdownBar label="Waitlisted" count={regs.filter((r) => r.status === 'Waitlisted').length} total={regs.length} colorClass="bg-[#52627A]" />
                <BreakdownBar label="Cancelled" count={regs.filter((r) => r.status === 'Cancelled').length} total={regs.length} colorClass="bg-[#B42318]" />
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Task Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tasks.length === 0 ? (
              <EmptyState
                icon={CheckSquare}
                title="No task data"
                description="Assign tasks to track completion metrics."
              />
            ) : (
              <>
                <BreakdownBar label="Completed" count={taskCompleted} total={tasks.length} colorClass="bg-[#17734A]" />
                <BreakdownBar label="In Progress" count={tasks.filter((t) => t.status === 'In Progress').length} total={tasks.length} colorClass="bg-[#3B6EA5]" />
                <BreakdownBar label="Pending" count={tasks.filter((t) => t.status === 'Pending').length} total={tasks.length} colorClass="bg-[#8A5A00]" />
                <BreakdownBar label="Overdue" count={tasks.filter((t) => t.status === 'Overdue').length} total={tasks.length} colorClass="bg-[#B42318]" />
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Attendance Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {attendance.length === 0 ? (
              <EmptyState
                icon={ClipboardCheck}
                title="No attendance data"
                description="Record meeting attendance to view participation summaries."
              />
            ) : (
              <>
                <BreakdownBar label="Present" count={attPresent} total={attendance.length} colorClass="bg-[#17734A]" />
                <BreakdownBar label="Excused" count={attendance.filter((a) => a.status === 'Excused').length} total={attendance.length} colorClass="bg-[#8A5A00]" />
                <BreakdownBar label="Absent" count={attendance.filter((a) => a.status === 'Absent').length} total={attendance.length} colorClass="bg-[#B42318]" />
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </ContentContainer>
  );
}
