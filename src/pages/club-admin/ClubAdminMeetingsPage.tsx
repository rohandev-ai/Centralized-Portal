import { useMemo, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import {
  Calendar,
  CalendarClock,
  Clock,
  Edit3,
  ExternalLink,
  Info,
  MapPin,
  Plus,
} from 'lucide-react';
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
import { getSampleClubMeetings } from '@/data/clubAdminDemoData';
import { getClubById } from '@/services/clubAdminPortal';
import type { ClubMeeting } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';

interface DisplayMeeting extends ClubMeeting {
  isDemo?: boolean;
}

export function ClubAdminMeetingsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, scheduleMeeting, updateMeeting } = usePlatform();

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const [cancelledIds, setCancelledIds] = useState<string[]>([]);
  const [demoEdits, setDemoEdits] = useState<Record<string, Partial<DisplayMeeting>>>({});
  const [editing, setEditing] = useState<DisplayMeeting | 'new' | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('6:30 PM');
  const [venue, setVenue] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [desc, setDesc] = useState('');
  const [feedback, setFeedback] = useState('');

  const today = new Date().toISOString().slice(0, 10);

  const { meetings, hasDemoMeetings } = useMemo<{
    meetings: DisplayMeeting[];
    hasDemoMeetings: boolean;
  }>(() => {
    const real: DisplayMeeting[] = state.meetings
      .filter((m) => m.clubId === clubId && !cancelledIds.includes(m.id))
      .map((m) => ({ ...m, isDemo: false }));
    const sup: DisplayMeeting[] =
      real.length >= 4
        ? []
        : getSampleClubMeetings(clubId)
            .filter((s) => !cancelledIds.includes(s.id))
            .slice(0, 4 - real.length)
            .map((s) => ({ ...s, ...demoEdits[s.id] }));
    const merged = [...real, ...sup]
      .filter((m) => (filter === 'upcoming' ? m.date >= today : filter === 'past' ? m.date < today : true))
      .sort((a, b) => b.date.localeCompare(a.date));
    return { meetings: merged, hasDemoMeetings: sup.length > 0 };
  }, [state.meetings, clubId, cancelledIds, demoEdits, filter, today]);

  const openEditor = (target: DisplayMeeting | 'new') => {
    setEditing(target);
    if (target === 'new') {
      setTitle('');
      setDate(new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10));
      setTime('6:30 PM');
      setVenue(club?.meetingVenue ?? '');
      setMeetingLink('');
      setDesc('');
    } else {
      setTitle(target.title);
      setDate(target.date);
      setTime(target.time);
      setVenue(target.venue);
      setMeetingLink(target.meetingLink ?? '');
      setDesc(target.description);
    }
  };

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const cards = useMemo<ExpandableCardItem[]>(() => {
    if (!club) return [];
    return meetings.map((mtg) => {
      const isPast = mtg.date < today;
      return {
        id: mtg.id,
        title: mtg.title,
        description: mtg.description,
        ctaLabel: 'View Details',
        thumbnailFallback: (
          <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#DCE3EE] bg-[#EEF3F9] text-[#132542] sm:h-14 sm:w-14">
            <CalendarClock className="h-5 w-5" strokeWidth={1.75} />
          </span>
        ),
        badge: (
          <div className="flex flex-wrap gap-1.5">
            <Badge variant={isPast ? 'default' : 'success'}>{isPast ? 'Past' : 'Upcoming'}</Badge>
            {mtg.isDemo && <Badge variant="warning">Sample Data</Badge>}
          </div>
        ),
        meta: (
          <>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-[#3B6EA5]" />
              {formatIsoDate(mtg.date)} · {mtg.time}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#3B6EA5]" />
              {mtg.venue}
            </span>
          </>
        ),
        renderContent: () => (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#0F1B2D]">{mtg.description}</p>
            <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-4 w-4 text-[#3B6EA5]" />
                <div>
                  <dt className="text-[#52627A]">Date</dt>
                  <dd className="font-semibold text-[#0F1B2D]">{formatIsoDate(mtg.date)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 text-[#3B6EA5]" />
                <div>
                  <dt className="text-[#52627A]">Time</dt>
                  <dd className="font-semibold text-[#0F1B2D]">{mtg.time}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2 sm:col-span-2">
                <MapPin className="mt-0.5 h-4 w-4 text-[#3B6EA5]" />
                <div>
                  <dt className="text-[#52627A]">Venue</dt>
                  <dd className="font-semibold text-[#0F1B2D]">{mtg.venue}</dd>
                </div>
              </div>
            </dl>
            {mtg.meetingLink && (
              <a
                href={mtg.meetingLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B6EA5] hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Online Meeting Link</span>
              </a>
            )}
          </div>
        ),
        renderFooter: ({ close }) => (
          <>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  close();
                  openEditor(mtg);
                }}
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Button>
              {!isPast && (
                <Button
                  type="button"
                  variant="destructiveOutline"
                  size="sm"
                  onClick={() => {
                    setCancelledIds((p) => [...p, mtg.id]);
                    notify(`Cancelled "${mtg.title}" (demo view).`);
                    close();
                  }}
                >
                  Cancel Meeting
                </Button>
              )}
            </div>
            <Button type="button" variant="outline" size="sm" onClick={close}>
              Close
            </Button>
          </>
        ),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [club, meetings, today]);

  if (!club) return null;

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editing && editing !== 'new' && editing.isDemo) {
      setDemoEdits((prev) => ({
        ...prev,
        [editing.id]: {
          title: title.trim(),
          date,
          time: time.trim(),
          venue: venue.trim(),
          meetingLink: meetingLink.trim(),
          description: desc.trim(),
        },
      }));
      notify('Updated sample meeting in local demo view.');
      setEditing(null);
      return;
    }
    const res =
      editing && editing !== 'new'
        ? updateMeeting(editing.id, {
            title: title.trim(),
            date,
            time: time.trim(),
            venue: venue.trim(),
            meetingLink: meetingLink.trim(),
            description: desc.trim(),
          })
        : scheduleMeeting({
            clubId,
            title,
            date,
            time,
            venue,
            meetingLink,
            description: desc,
          });
    notify(res.message);
    if (res.ok) setEditing(null);
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Meetings"
        description={`Schedule and manage ${club.name} meetings using expandable agenda cards.`}
        actions={
          <Button type="button" size="sm" onClick={() => openEditor('new')}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>Schedule Meeting</span>
          </Button>
        }
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      {hasDemoMeetings && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Meetings labelled <em>Sample Data</em>{' '}
            show upcoming and past examples alongside real club meetings.
          </p>
        </div>
      )}

      <div className="inline-flex gap-1 rounded-lg border border-[#DCE3EE] bg-white p-1">
        {(['all', 'upcoming', 'past'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium capitalize ${
              filter === f ? 'bg-[#132542] text-white' : 'text-[#52627A] hover:bg-[#EEF3F9]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {cards.length === 0 ? (
        <EmptyState icon={CalendarClock} title="No meetings in this view" description="Schedule a club meeting to notify members." />
      ) : (
        <ExpandableCardList items={cards} ariaLabel={`${club.name} meetings`} />
      )}

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="top-1/2 max-w-lg -translate-y-1/2 p-6">
          <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
            {editing === 'new' ? 'Schedule Meeting' : 'Edit Meeting'}
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs text-[#52627A]">
            Scoped strictly to {club.name}.
          </DialogDescription>
          <form onSubmit={handleSave} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="eb-m-title" className="block text-xs font-semibold text-[#0F1B2D]">Title *</label>
              <input id="eb-m-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="eb-m-date" className="block text-xs font-semibold text-[#0F1B2D]">Date</label>
                <input id="eb-m-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
              </div>
              <div>
                <label htmlFor="eb-m-time" className="block text-xs font-semibold text-[#0F1B2D]">Time</label>
                <input id="eb-m-time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
              </div>
            </div>
            <div>
              <label htmlFor="eb-m-venue" className="block text-xs font-semibold text-[#0F1B2D]">Venue</label>
              <input id="eb-m-venue" value={venue} onChange={(e) => setVenue(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="eb-m-link" className="block text-xs font-semibold text-[#0F1B2D]">Online Meeting Link (Optional)</label>
              <input id="eb-m-link" type="url" value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} placeholder="https://..." className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="eb-m-desc" className="block text-xs font-semibold text-[#0F1B2D]">Agenda</label>
              <textarea id="eb-m-desc" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} className="mt-1 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm" />
            </div>
            <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" size="sm">Save Meeting</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
