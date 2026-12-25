import { useMemo, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, CheckSquare, Info, Plus, Trash2, User as UserIcon } from 'lucide-react';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePlatform } from '@/context/PlatformContext';
import { getSampleClubTasks } from '@/data/clubAdminDemoData';
import { getClubById, getClubRoster } from '@/services/clubAdminPortal';
import { getTaskPriorityTone, getTaskStatusTone } from '@/services/memberPortal';
import type { ClubTask, TaskPriority, TaskStatus } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';

const PRIORITIES: readonly TaskPriority[] = ['Low', 'Medium', 'High', 'Urgent'];
const STATUSES: readonly TaskStatus[] = ['Pending', 'In Progress', 'Completed', 'Overdue'];

interface DisplayTask extends ClubTask {
  assigneeName?: string;
  isDemo?: boolean;
}

export function ClubAdminTasksPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, createTask, updateTaskAdmin } = usePlatform();

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const activeMembers = useMemo(
    () => getClubRoster(state, clubId).filter((r) => r.membership.status === 'active'),
    [state, clubId]
  );

  const [statusFilter, setStatusFilter] = useState<'All' | TaskStatus>('All');
  const [hiddenDeletedIds, setHiddenDeletedIds] = useState<string[]>([]);
  const [demoStatusOverrides, setDemoStatusOverrides] = useState<Record<string, TaskStatus>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [assignee, setAssignee] = useState(activeMembers[0]?.user.id ?? '');
  const [deadline, setDeadline] = useState(new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10));
  const [priority, setPriority] = useState<TaskPriority>('High');
  const [feedback, setFeedback] = useState('');

  const { tasks, hasDemoTasks } = useMemo<{
    tasks: DisplayTask[];
    hasDemoTasks: boolean;
  }>(() => {
    const real: DisplayTask[] = state.tasks
      .filter((t) => t.clubId === clubId && !hiddenDeletedIds.includes(t.id))
      .map((t) => ({ ...t, isDemo: false }));
    const sup: DisplayTask[] =
      real.length >= 4
        ? []
        : getSampleClubTasks(clubId)
            .filter((s) => !hiddenDeletedIds.includes(s.id))
            .slice(0, 4 - real.length)
            .map((s) => ({ ...s, status: demoStatusOverrides[s.id] ?? s.status }));
    const merged = [...real, ...sup]
      .filter((t) => (statusFilter === 'All' ? true : t.status === statusFilter))
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
    return { tasks: merged, hasDemoTasks: sup.length > 0 };
  }, [state.tasks, clubId, hiddenDeletedIds, demoStatusOverrides, statusFilter]);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const cards = useMemo<ExpandableCardItem[]>(() => {
    if (!club) return [];
    return tasks.map((task) => {
      const member = state.users.find((u) => u.id === task.assignedToUserId);
      const assigneeLabel = task.assigneeName ?? member?.name ?? 'Member';
      const isConfirming = confirmDeleteId === task.id;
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
          <div className="flex flex-wrap gap-1.5">
            <Badge variant={getTaskStatusTone(task.status)}>{task.status}</Badge>
            <Badge variant={getTaskPriorityTone(task.priority)}>{task.priority}</Badge>
            {task.isDemo && <Badge variant="warning">Sample Data</Badge>}
          </div>
        ),
        meta: (
          <>
            <span className="inline-flex items-center gap-1 font-medium text-[#0F1B2D]/80">
              <UserIcon className="h-3 w-3 text-[#3B6EA5]" />
              {assigneeLabel}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-[#3B6EA5]" />
              Due {formatIsoDate(task.deadline)}
            </span>
          </>
        ),
        renderContent: () => (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#0F1B2D]">{task.description}</p>
            <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[#52627A]">Assigned To</dt>
                <dd className="mt-0.5 font-semibold text-[#0F1B2D]">{assigneeLabel}</dd>
              </div>
              <div>
                <dt className="text-[#52627A]">Deadline</dt>
                <dd className="mt-0.5 font-semibold text-[#0F1B2D]">{formatIsoDate(task.deadline)}</dd>
              </div>
            </dl>
            <div className="space-y-2 border-t border-[#DCE3EE] pt-3">
              <p className="text-xs font-semibold text-[#0F1B2D]">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <Button
                    key={s}
                    type="button"
                    size="sm"
                    variant={task.status === s ? 'navy' : 'outline'}
                    onClick={() => {
                      if (task.isDemo) {
                        setDemoStatusOverrides((p) => ({ ...p, [task.id]: s }));
                        notify(`Updated sample task status to "${s}" locally.`);
                      } else {
                        notify(updateTaskAdmin(task.id, { status: s }).message);
                      }
                    }}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        ),
        renderFooter: ({ close }) => (
          <>
            {isConfirming ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#B42318]">Delete task?</span>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setHiddenDeletedIds((p) => [...p, task.id]);
                    setConfirmDeleteId(null);
                    notify(`Removed "${task.title}" from view (demo).`);
                    close();
                  }}
                >
                  Confirm
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDeleteId(null)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button type="button" variant="destructiveOutline" size="sm" onClick={() => setConfirmDeleteId(task.id)}>
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Delete</span>
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" onClick={close}>
              Close
            </Button>
          </>
        ),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [club, tasks, state.users, confirmDeleteId]);

  if (!club) return null;

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const targetUser = assignee || activeMembers[0]?.user.id;
    if (!title.trim() || !targetUser) return;
    const res = createTask({
      clubId,
      title,
      description: desc || 'Task instructions provided by Executive Body.',
      assignedToUserId: targetUser,
      deadline,
      priority,
    });
    notify(res.message);
    if (res.ok) {
      setCreating(false);
      setTitle('');
      setDesc('');
    }
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Tasks"
        description={`Create, assign, and track ${club.name} tasks using expandable detail cards.`}
        actions={
          <Button type="button" size="sm" onClick={() => setCreating(true)} disabled={activeMembers.length === 0}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>Assign Task</span>
          </Button>
        }
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      {hasDemoTasks && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Tasks labelled <em>Sample Data</em>{' '}
            demonstrate varied priorities and statuses alongside real club assignments.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {(['All', 'Pending', 'In Progress', 'Completed', 'Overdue'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium ${
              statusFilter === s
                ? 'border-[#132542] bg-[#132542] text-white'
                : 'border-[#DCE3EE] bg-white text-[#52627A] hover:bg-[#EEF3F9]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {cards.length === 0 ? (
        <EmptyState icon={CheckSquare} title="No matching tasks" description="Assign a task or change status filters." />
      ) : (
        <ExpandableCardList items={cards} ariaLabel={`${club.name} tasks`} onClose={() => setConfirmDeleteId(null)} />
      )}

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="top-1/2 max-w-lg -translate-y-1/2 p-6">
          <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
            Assign New Task
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs text-[#52627A]">
            The assigned member receives a workspace notification.
          </DialogDescription>
          <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="eb-t-title" className="block text-xs font-semibold text-[#0F1B2D]">Title *</label>
              <input id="eb-t-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="eb-t-desc" className="block text-xs font-semibold text-[#0F1B2D]">Description &amp; Instructions</label>
              <textarea id="eb-t-desc" rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} className="mt-1 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="eb-t-user" className="block text-xs font-semibold text-[#0F1B2D]">Assign To Member</label>
              <select id="eb-t-user" value={assignee || activeMembers[0]?.user.id || ''} onChange={(e) => setAssignee(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm">
                {activeMembers.map((m) => (
                  <option key={m.user.id} value={m.user.id}>
                    {m.user.name} ({m.membership.designation})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="eb-t-dl" className="block text-xs font-semibold text-[#0F1B2D]">Deadline</label>
                <input id="eb-t-dl" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
              </div>
              <div>
                <label htmlFor="eb-t-prio" className="block text-xs font-semibold text-[#0F1B2D]">Priority</label>
                <select id="eb-t-prio" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm">
                  {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setCreating(false)}>Cancel</Button>
              <Button type="submit" size="sm">Create Task</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
