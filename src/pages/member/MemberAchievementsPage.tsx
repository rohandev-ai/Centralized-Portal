import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Award, Calendar, CheckSquare, ClipboardCheck } from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
  PageSectionHeader,
  StatCard,
  StatsStrip,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import {
  computeAttendanceSummary,
  getClubAchievements,
  getMemberActiveClub,
  getMemberAttendanceForClub,
  getMemberTasksForClub,
} from '@/services/memberPortal';
import { formatIsoDate } from '@/utils/permissions';

export function MemberAchievementsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, currentUser } = usePlatform();

  const club = useMemo(
    () => getMemberActiveClub(state, clubId),
    [state, clubId]
  );

  const achievements = useMemo(
    () => getClubAchievements(state, clubId),
    [state, clubId]
  );

  const myTasks = useMemo(
    () => (currentUser ? getMemberTasksForClub(state, currentUser, clubId) : []),
    [state, currentUser, clubId]
  );
  const completedTasks = myTasks.filter((t) => t.task.status === 'Completed');

  const myAttendance = useMemo(
    () =>
      currentUser
        ? getMemberAttendanceForClub(state, currentUser, clubId)
        : [],
    [state, currentUser, clubId]
  );
  const attendanceSummary = computeAttendanceSummary(myAttendance);

  if (!club) return null;

  return (
    <ContentContainer className="space-y-8">
      <PageHeader
        eyebrow={club.name}
        title="Achievements & Contributions"
        description={`Recorded milestones for ${club.name} alongside your completed tasks and attended sessions in this workspace.`}
      />

      <StatsStrip className="xl:grid-cols-3">
        <StatCard
          label="Club Milestones"
          value={achievements.length}
          meta="Published club achievements"
          icon={Award}
          tone="primary"
        />
        <StatCard
          label="My Completed Tasks"
          value={completedTasks.length}
          meta={`Out of ${myTasks.length} assigned`}
          icon={CheckSquare}
          tone="success"
        />
        <StatCard
          label="Meetings Attended"
          value={attendanceSummary.present}
          meta={`Out of ${attendanceSummary.total} recorded`}
          icon={ClipboardCheck}
          tone="default"
        />
      </StatsStrip>

      <section className="space-y-4">
        <PageSectionHeader title="Club Achievements" />

        {achievements.length === 0 ? (
          <EmptyState
            icon={Award}
            title={`No achievements published for ${club.name}`}
            description="Competition wins, workshops, awards, and milestones will appear here once published."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {achievements.map((ach) => (
              <Card key={ach.id} className="overflow-hidden">
                <div className="aspect-[16/8] w-full overflow-hidden bg-[#132542]">
                  <img
                    src={ach.image}
                    alt={ach.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="primary">{ach.category}</Badge>
                    <span className="flex items-center gap-1 text-xs text-[#52627A]">
                      <Calendar className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
                      {formatIsoDate(ach.date)}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#0F1B2D]">
                    {ach.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#52627A]">
                    {ach.description}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {completedTasks.length > 0 && (
        <section className="space-y-4">
          <PageSectionHeader
            title="My Completed Contributions"
            description={`Tasks you completed inside ${club.name}.`}
          />
          <Card className="divide-y divide-[#DCE3EE]">
            {completedTasks.map(({ task }) => (
              <div
                key={task.id}
                className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0F1B2D]">
                    {task.title}
                  </p>
                  <p className="text-xs text-[#52627A]">
                    Due {formatIsoDate(task.deadline)}
                  </p>
                </div>
                <Badge variant="success">Completed</Badge>
              </div>
            ))}
          </Card>
        </section>
      )}
    </ContentContainer>
  );
}
