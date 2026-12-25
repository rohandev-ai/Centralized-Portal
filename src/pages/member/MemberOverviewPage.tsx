import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, Calendar, CheckSquare, Info } from 'lucide-react';
import {
  ExpandableCardList,
  type ExpandableCardItem,
} from '@/components/ExpandableCardList';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePlatform } from '@/context/PlatformContext';
import {
  getDemoClubAchievements,
  type DemoAchievement,
} from '@/data/memberDemoData';
import {
  getClubAchievements,
  getMemberActiveClub,
  getMemberTasksForClub,
  getMemberWorkspaces,
} from '@/services/memberPortal';
import type { ClubTask } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';

function adaptAchievementToCard(
  ach: DemoAchievement,
  clubName: string
): ExpandableCardItem {
  return {
    id: ach.id,
    title: ach.title,
    description: ach.description,
    imageSrc: ach.image,
    imageAlt: ach.title,
    ctaLabel: 'View Details',
    badge: (
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="primary">{ach.category}</Badge>
        {ach.isDemo && <Badge variant="warning">Sample Data</Badge>}
      </div>
    ),
    imageBadges: (
      <>
        <Badge variant="navy">{clubName}</Badge>
        {ach.isDemo && <Badge variant="ice">Sample Data</Badge>}
      </>
    ),
    meta: (
      <span className="inline-flex items-center gap-1">
        <Calendar className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
        {formatIsoDate(ach.date)}
      </span>
    ),
    renderContent: () => (
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-[#0F1B2D]">
          {ach.description}
        </p>
        <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-[#52627A]">Club Workspace</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1B2D]">{clubName}</dd>
          </div>
          <div>
            <dt className="text-[#52627A]">Recognition Category</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
              {ach.category}
            </dd>
          </div>
          <div>
            <dt className="text-[#52627A]">Date Recorded</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
              {formatIsoDate(ach.date)}
            </dd>
          </div>
          <div>
            <dt className="text-[#52627A]">Source</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
              {ach.isDemo ? 'Prototype Sample Data' : 'Published Club Record'}
            </dd>
          </div>
        </dl>
      </div>
    ),
    renderFooter: ({ close }) => (
      <>
        <span className="text-xs text-[#52627A]">
          {ach.isDemo ? 'Sample preview — not an official award' : clubName}
        </span>
        <Button type="button" variant="outline" size="sm" onClick={close}>
          Close
        </Button>
      </>
    ),
  };
}

function adaptContributionToCard(
  task: ClubTask,
  clubName: string,
  assignedByName: string
): ExpandableCardItem {
  return {
    id: `contrib-${task.id}`,
    title: task.title,
    description: task.description,
    ctaLabel: 'View Details',
    thumbnailFallback: (
      <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#17734A]/20 bg-[#ECF7F1] text-[#17734A] sm:h-14 sm:w-14">
        <CheckSquare className="h-5 w-5" strokeWidth={1.75} />
      </span>
    ),
    badge: <Badge variant="success">Completed Task</Badge>,
    meta: (
      <>
        <span className="font-medium text-[#0F1B2D]/80">{clubName}</span>
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
          Due {formatIsoDate(task.deadline)}
        </span>
      </>
    ),
    renderContent: () => (
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-[#0F1B2D]">
          {task.description}
        </p>
        <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-[#52627A]">Club Workspace</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1B2D]">{clubName}</dd>
          </div>
          <div>
            <dt className="text-[#52627A]">Assigned By</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
              {assignedByName}
            </dd>
          </div>
          <div>
            <dt className="text-[#52627A]">Priority</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
              {task.priority}
            </dd>
          </div>
          <div>
            <dt className="text-[#52627A]">Deadline</dt>
            <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
              {formatIsoDate(task.deadline)}
            </dd>
          </div>
        </dl>
      </div>
    ),
    renderFooter: ({ close }) => (
      <>
        <span className="text-xs text-[#52627A]">
          Recorded member contribution
        </span>
        <Button type="button" variant="outline" size="sm" onClick={close}>
          Close
        </Button>
      </>
    ),
  };
}

/**
 * Club Achievements page (separate Club Details removed; Events moved to
 * dedicated Club Events page). Uses the shared Aceternity UI ExpandableCardList
 * with clearly-labelled sample achievements supplementing sparse seed data.
 */
export function MemberOverviewPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, currentUser } = usePlatform();

  const club = useMemo(
    () => getMemberActiveClub(state, clubId),
    [state, clubId]
  );

  const workspaces = useMemo(
    () => getMemberWorkspaces(state, currentUser),
    [state, currentUser]
  );
  const activeWorkspace = workspaces.find((ws) => ws.club.id === clubId);

  const { achievements, hasDemoAchievements } = useMemo(() => {
    const real: DemoAchievement[] = getClubAchievements(state, clubId).map(
      (a) => ({ ...a, isDemo: false })
    );
    if (real.length >= 3) return { achievements: real, hasDemoAchievements: false };
    const sup = getDemoClubAchievements(clubId).slice(0, 3 - real.length);
    return {
      achievements: [...real, ...sup],
      hasDemoAchievements: sup.length > 0,
    };
  }, [state, clubId]);

  const completedContributions = useMemo(
    () =>
      currentUser
        ? getMemberTasksForClub(state, currentUser, clubId).filter(
            (t) => t.task.status === 'Completed'
          )
        : [],
    [state, currentUser, clubId]
  );

  const cards = useMemo<ExpandableCardItem[]>(() => {
    if (!club) return [];
    const personal = completedContributions.map((entry) =>
      adaptContributionToCard(entry.task, club.name, entry.assignedByName)
    );
    const ach = achievements.map((item) =>
      adaptAchievementToCard(item, club.name)
    );
    return [...ach, ...personal];
  }, [club, completedContributions, achievements]);

  if (!club || !currentUser) return null;

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={`${club.name} · ${activeWorkspace?.designation ?? 'Approved Member'}`}
        title="Club Achievements"
        description={`Select any card to expand full recognition details and recorded contributions inside ${club.name}.`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to={`/member/clubs/${club.id}/events`}>
                <Calendar className="h-4 w-4" strokeWidth={1.75} />
                <span>Club Events</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/member">
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                <span>My Clubs</span>
              </Link>
            </Button>
          </div>
        }
      />

      {hasDemoAchievements && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Cards labelled{' '}
            <em>Sample Data</em> are demo entries for visual testing and are not
            official verified awards or certificates.
          </p>
        </div>
      )}

      {cards.length === 0 ? (
        <EmptyState
          icon={Award}
          title={`No achievements recorded yet for ${club.name}`}
          description="Completed tasks and club recognitions will appear here once published."
        />
      ) : (
        <ExpandableCardList
          items={cards}
          ariaLabel={`${club.name} achievements`}
        />
      )}
    </ContentContainer>
  );
}
