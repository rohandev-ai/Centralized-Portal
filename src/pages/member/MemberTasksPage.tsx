import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, CheckSquare, Info, User as UserIcon } from 'lucide-react';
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
import { getDemoClubTasks, type DemoTask } from '@/data/memberDemoData';
import {
  getMemberActiveClub,
  getMemberTasksForClub,
  getTaskPriorityTone,
  getTaskStatusTone,
} from '@/services/memberPortal';
import type { TaskStatus } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';

const STATUS_FILTERS: readonly ('All' | TaskStatus)[] = [
  'All',
  'Pending',
  'In Progress',
  'Completed',
  'Overdue',
];

const MEMBER_UPDATE_OPTIONS: readonly TaskStatus[] = [
  'Pending',
  'In Progress',
  'Completed',
];

/**
 * Club Member Tasks page rebuilt with the shared Aceternity UI
 * ExpandableCardList component. Supports live status updates for both real
 * tasks (via PlatformContext) and local sample demo tasks (clearly marked).
 */
export function MemberTasksPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, currentUser, updateOwnTaskStatus } = usePlatform();
  const [filter, setFilter] = useState<'All' | TaskStatus>('All');
  const [demoStatusMap, setDemoStatusMap] = useState<Record<string, TaskStatus>>({});
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setFilter('All');
    setFeedback('');
  }, [clubId]);

  const club = useMemo(
    () => getMemberActiveClub(state, clubId),
    [state, clubId]
  );

  const { tasks, hasDemoTasks } = useMemo(() => {
    const real: DemoTask[] = currentUser
      ? getMemberTasksForClub(state, currentUser, clubId).map((t) => ({
          ...t,
          isDemo: false,
        }))
      : [];
    if (real.length >= 5) return { tasks: real, hasDemoTasks: false };
    const needed = 5 - real.length;
    const rawDemo = currentUser
      ? getDemoClubTasks(clubId, currentUser.id).slice(0, needed)
      : [];
    const hydrated = rawDemo.map((item) => {
      const override = demoStatusMap[item.task.id];
      return override
        ? {
            ...item,
            task: { ...item.task, status: override },
            isOverdue: override !== 'Completed' && item.isOverdue,
          }
        : item;
    });
    return {
      tasks: [...real, ...hydrated],
      hasDemoTasks: hydrated.length > 0,
    };
  }, [state, currentUser, clubId, demoStatusMap]);

  const filtered = useMemo(
    () =>
      filter === 'All'
        ? tasks
        : tasks.filter((t) => t.task.status === filter),
    [tasks, filter]
  );

  const handleStatusChange = (item: DemoTask, status: TaskStatus) => {
    if (item.isDemo) {
      setDemoStatusMap((prev) => ({ ...prev, [item.task.id]: status }));
      setFeedback(`Updated sample task status to ${status}.`);
    } else {
      const res = updateOwnTaskStatus(item.task.id, status);
      setFeedback(res.message);
    }
    setTimeout(() => setFeedback(''), 2500);
  };

  const cardItems = useMemo<ExpandableCardItem[]>(() => {
    if (!club) return [];
    return filtered.map((item) => {
      const { task, assignedByName, isOverdue, isDemo } = item;
      return {
        id: task.id,
        title: task.title,
        description: task.description,
        ctaLabel: 'View Details',
        thumbnailFallback: (
          <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#DCE3EE] bg-[#EEF3F9] text-[#132542] sm:h-14 sm:w-14">
            <CheckSquare className="h-5 w-5" strokeWidth={1.75} />
          </span>
        ),
        badge: (
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={getTaskStatusTone(task.status)}>
              {task.status}
            </Badge>
            <Badge variant={getTaskPriorityTone(task.priority)}>
              {task.priority}
            </Badge>
            {isDemo && <Badge variant="warning">Sample Data</Badge>}
          </div>
        ),
        meta: (
          <>
            <span
              className={`inline-flex items-center gap-1 ${
                isOverdue ? 'font-medium text-[#B42318]' : ''
              }`}
            >
              <Calendar className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
              Due {formatIsoDate(task.deadline)}
              {isOverdue ? ' (Past due)' : ''}
            </span>
            <span className="inline-flex items-center gap-1">
              <UserIcon className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
              {assignedByName}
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
                <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
                  {club.name}
                </dd>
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
                <dd
                  className={`mt-0.5 font-semibold ${
                    isOverdue ? 'text-[#B42318]' : 'text-[#0F1B2D]'
                  }`}
                >
                  {formatIsoDate(task.deadline)}
                  {isOverdue ? ' (Past due)' : ''}
                </dd>
              </div>
            </dl>

            <div className="space-y-2 border-t border-[#DCE3EE] pt-4">
              <p className="text-xs font-semibold text-[#0F1B2D]">
                Update Task Status
              </p>
              <div className="flex flex-wrap gap-2">
                {MEMBER_UPDATE_OPTIONS.map((opt) => (
                  <Button
                    key={opt}
                    type="button"
                    size="sm"
                    variant={task.status === opt ? 'navy' : 'outline'}
                    onClick={() => handleStatusChange(item, opt)}
                  >
                    {opt}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        ),
        renderFooter: ({ close }) => (
          <>
            <span className="text-xs text-[#52627A]">
              {isDemo ? 'Sample preview task' : `Status: ${task.status}`}
            </span>
            <Button type="button" variant="outline" size="sm" onClick={close}>
              Close
            </Button>
          </>
        ),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, club]);

  if (!club) return null;

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Tasks"
        description={`Select any task card to view full details and update your progress inside ${club.name}.`}
      />

      {hasDemoTasks && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Tasks marked{' '}
            <em>Sample Data</em> demonstrate priority, filtering, and expandable
            status updates alongside your real club tasks.
          </p>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-[#17734A]/25 bg-[#ECF7F1] px-4 py-2.5 text-xs font-medium text-[#17734A]"
        >
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {STATUS_FILTERS.map((status) => {
          const count =
            status === 'All'
              ? tasks.length
              : tasks.filter((t) => t.task.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === status
                  ? 'border-[#132542] bg-[#132542] text-white'
                  : 'border-[#DCE3EE] bg-white text-[#52627A] hover:bg-[#EEF3F9] hover:text-[#0F1B2D]'
              }`}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      {cardItems.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={
            filter === 'All'
              ? 'No assigned tasks yet'
              : `No ${filter.toLowerCase()} tasks`
          }
          description={`Tasks assigned to you inside ${club.name} will appear here.`}
        />
      ) : (
        <ExpandableCardList
          items={cardItems}
          ariaLabel={`${club.name} tasks`}
        />
      )}
    </ContentContainer>
  );
}
