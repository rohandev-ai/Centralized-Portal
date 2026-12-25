import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Archive, RotateCcw } from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import { getClubById, getClubRoster } from '@/services/clubAdminPortal';
import { formatIsoDate, getEventLifecycle } from '@/utils/permissions';

type ArchiveTab = 'events' | 'inductions' | 'members' | 'announcements';

export function ClubAdminArchivesPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const {
    state,
    updateEvent,
    archiveInductionCampaign,
    updateMemberStatus,
    updateAnnouncement,
  } = usePlatform();
  const [tab, setTab] = useState<ArchiveTab>('events');
  const [feedback, setFeedback] = useState('');

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const pastEvents = state.events.filter(
    (e) => e.clubId === clubId && (e.archived || getEventLifecycle(e) === 'Completed')
  );
  const archivedInductions = state.inductions.filter(
    (i) => i.clubId === clubId && i.archived
  );
  const formerMembers = getClubRoster(state, clubId).filter(
    (r) => r.membership.status === 'inactive'
  );
  const archivedAnnouncements = state.announcements.filter(
    (a) => a.clubId === clubId && a.archived
  );

  if (!club) return null;

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 2500);
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Archives"
        description="Historical records preserved safely without permanent deletion. Restore archived items anytime."
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      <div className="inline-flex flex-wrap gap-1 rounded-lg border border-[#DCE3EE] bg-white p-1">
        {(
          [
            ['events', `Events (${pastEvents.length})`],
            ['inductions', `Inductions (${archivedInductions.length})`],
            ['members', `Former Members (${formerMembers.length})`],
            ['announcements', `Announcements (${archivedAnnouncements.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium ${
              tab === id ? 'bg-[#132542] text-white' : 'text-[#52627A] hover:bg-[#EEF3F9]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'events' &&
        (pastEvents.length === 0 ? (
          <EmptyState icon={Archive} title="No archived or completed events" description="Past and archived club events are stored here." />
        ) : (
          <Card className="divide-y divide-[#DCE3EE]">
            {pastEvents.map((ev) => (
              <div key={ev.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#0F1B2D]">{ev.title}</p>
                  <p className="text-xs text-[#52627A]">{formatIsoDate(ev.date)} · {ev.venue}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="default">{ev.archived ? 'Archived' : 'Completed'}</Badge>
                  {ev.archived && (
                    <Button type="button" variant="outline" size="sm" onClick={() => notify(updateEvent(ev.id, { archived: false }).message)}>
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Restore</span>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </Card>
        ))}

      {tab === 'inductions' &&
        (archivedInductions.length === 0 ? (
          <EmptyState icon={Archive} title="No archived inductions" description="Archived induction campaigns remain preserved here." />
        ) : (
          <Card className="divide-y divide-[#DCE3EE]">
            {archivedInductions.map((ind) => (
              <div key={ind.id} className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-semibold text-[#0F1B2D]">{ind.title}</p>
                  <p className="text-xs text-[#52627A]">
                    {formatIsoDate(ind.openingDate)} – {formatIsoDate(ind.deadline)}
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => notify(archiveInductionCampaign(ind.id, false).message)}>
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Restore</span>
                </Button>
              </div>
            ))}
          </Card>
        ))}

      {tab === 'members' &&
        (formerMembers.length === 0 ? (
          <EmptyState icon={Archive} title="No former members" description="Deactivated memberships are kept here as historical records." />
        ) : (
          <Card className="divide-y divide-[#DCE3EE]">
            {formerMembers.map(({ user, membership }) => (
              <div key={membership.id} className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-semibold text-[#0F1B2D]">{user.name}</p>
                  <p className="text-xs text-[#52627A]">
                    {user.rollNumber} · {membership.designation} · Joined {formatIsoDate(membership.joinedAt)}
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => notify(updateMemberStatus(clubId, membership.id, 'active').message)}>
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Reactivate</span>
                </Button>
              </div>
            ))}
          </Card>
        ))}

      {tab === 'announcements' &&
        (archivedAnnouncements.length === 0 ? (
          <EmptyState icon={Archive} title="No archived announcements" description="Archived club notices remain viewable here." />
        ) : (
          <Card className="divide-y divide-[#DCE3EE]">
            {archivedAnnouncements.map((ann) => (
              <div key={ann.id} className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-semibold text-[#0F1B2D]">{ann.title}</p>
                  <p className="text-xs text-[#52627A]">{ann.authorName} · {formatIsoDate(ann.publishedAt)}</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => notify(updateAnnouncement(ann.id, { archived: false }).message)}>
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Restore</span>
                </Button>
              </div>
            ))}
          </Card>
        ))}
    </ContentContainer>
  );
}
