import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeftRight, CheckCircle2, FolderOpen } from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
  PageSectionHeader,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import {
  getClubById,
  getClubHandoverRecord,
  getClubRoster,
} from '@/services/clubAdminPortal';
import type { HandoverChecklistItem } from '@/types/platform';
import { formatTimeAgo } from '@/utils/permissions';

export function ClubAdminHandoverPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, saveClubHandover } = usePlatform();

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const record = useMemo(
    () => getClubHandoverRecord(state, clubId),
    [state, clubId]
  );
  const currentEb = useMemo(
    () =>
      getClubRoster(state, clubId).filter(
        (r) => r.membership.status === 'active' && r.membership.role === 'club_admin'
      ),
    [state, clubId]
  );
  const openTasks = state.tasks.filter(
    (t) => t.clubId === clubId && t.status !== 'Completed'
  );
  const pendingApps = state.applications.filter(
    (a) =>
      a.clubId === clubId &&
      ['Submitted', 'Under Review', 'Shortlisted'].includes(a.status)
  );

  const [notes, setNotes] = useState(record.notes);
  const [checklist, setChecklist] = useState<HandoverChecklistItem[]>(record.checklist);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setNotes(record.notes);
    setChecklist(record.checklist);
  }, [record.clubId, record.updatedAt]);

  if (!club) return null;

  const doneCount = checklist.filter((c) => c.done).length;

  const handleSave = () => {
    const res = saveClubHandover(clubId, notes, checklist);
    setFeedback(res.message);
    setTimeout(() => setFeedback(''), 3000);
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="EB Handover Workspace"
        description={`Prepare outgoing notes, track pending responsibilities, and complete the transition checklist for incoming ${club.name} executives.`}
        actions={
          <Button type="button" onClick={handleSave}>
            <ArrowLeftRight className="h-4 w-4" strokeWidth={1.75} />
            <span>Save Handover</span>
          </Button>
        }
      />

      {feedback && (
        <div role="status" className="flex items-center gap-2 rounded-lg border border-[#17734A]/25 bg-[#ECF7F1] px-4 py-2.5 text-xs font-medium text-[#17734A]">
          <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-5 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Handover Notes</CardTitle>
              <p className="text-xs text-[#52627A]">
                {record.updatedAt
                  ? `Last saved by ${record.updatedByName} · ${formatTimeAgo(record.updatedAt)}`
                  : 'No handover notes saved yet.'}
              </p>
            </CardHeader>
            <CardContent>
              <textarea
                rows={7}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Document ongoing projects, vendor contacts, lab inventory, recurring schedules, and key reminders for the next Executive Body..."
                aria-label="Handover notes"
                className="w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2.5 text-sm leading-relaxed text-[#0F1B2D] focus:border-[#3B6EA5] focus:outline-none"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Transition Checklist</CardTitle>
                <Badge variant={doneCount === checklist.length ? 'success' : 'primary'}>
                  {doneCount} / {checklist.length} done
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="divide-y divide-[#DCE3EE] pt-0">
              {checklist.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-3 py-3 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={(e) =>
                      setChecklist((prev) =>
                        prev.map((c) =>
                          c.id === item.id ? { ...c, done: e.target.checked } : c
                        )
                      )
                    }
                    className="h-4 w-4 accent-[#3B6EA5]"
                  />
                  <span
                    className={
                      item.done ? 'text-[#52627A] line-through' : 'text-[#0F1B2D]'
                    }
                  >
                    {item.label}
                  </span>
                </label>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="space-y-5 lg:col-span-5">
          <Card>
            <CardHeader>
              <PageSectionHeader title={`Current EB Team (${currentEb.length})`} />
            </CardHeader>
            <CardContent className="divide-y divide-[#DCE3EE] pt-0">
              {currentEb.map(({ user, membership }) => (
                <div key={membership.id} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-semibold text-[#0F1B2D]">{user.name}</p>
                  <p className="text-xs text-[#52627A]">
                    {membership.designation} · {user.rollNumber}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pending Responsibilities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-md border border-[#DCE3EE] bg-[#F5F8FC] px-3 py-2.5">
                <span className="font-medium text-[#0F1B2D]">Unresolved applications</span>
                <Badge variant={pendingApps.length > 0 ? 'warning' : 'success'}>
                  {pendingApps.length}
                </Badge>
              </div>
              <div className="flex items-center justify-between rounded-md border border-[#DCE3EE] bg-[#F5F8FC] px-3 py-2.5">
                <span className="font-medium text-[#0F1B2D]">Open member tasks</span>
                <Badge variant={openTasks.length > 0 ? 'warning' : 'success'}>
                  {openTasks.length}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <EmptyState
            icon={FolderOpen}
            title="Handover documents"
            description="Document storage is not yet connected in this prototype. Share files via institute storage once backend storage is available."
          />
        </section>
      </div>
    </ContentContainer>
  );
}
