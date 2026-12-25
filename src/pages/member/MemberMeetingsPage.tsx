import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Calendar,
  CalendarClock,
  Clock,
  ExternalLink,
  Info,
  MapPin,
  User as UserIcon,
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
import { usePlatform } from '@/context/PlatformContext';
import {
  getDemoClubMeetings,
  type DemoMeeting,
} from '@/data/memberDemoData';
import {
  getAttendanceTone,
  getMemberActiveClub,
  getMemberMeetingsForClub,
} from '@/services/memberPortal';
import type { AttendanceRecord } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';

type MeetingFilter = 'upcoming' | 'past' | 'all';

interface HydratedMeeting extends DemoMeeting {
  myAttendance: AttendanceRecord | null;
}

/**
 * Club Member Meetings page rebuilt with the shared Aceternity UI
 * ExpandableCardList component. Shows Upcoming, Past, and All meetings with
 * clearly-labelled Sample Data supplements when real meeting counts are low.
 */
export function MemberMeetingsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, currentUser } = usePlatform();
  const [filter, setFilter] = useState<MeetingFilter>('all');

  useEffect(() => {
    setFilter('all');
  }, [clubId]);

  const club = useMemo(
    () => getMemberActiveClub(state, clubId),
    [state, clubId]
  );

  const { meetings, hasDemoMeetings } = useMemo(() => {
    const real: HydratedMeeting[] = currentUser
      ? getMemberMeetingsForClub(state, currentUser, clubId).map((m) => {
          const creator = state.users.find(
            (u) => u.id === m.meeting.createdByUserId
          );
          return {
            meeting: m.meeting,
            organizerName: creator?.name ?? 'Club Executive',
            isPast: m.isPast,
            myAttendance: m.myAttendance,
            isDemo: false,
          };
        })
      : [];
    if (real.length >= 4) return { meetings: real, hasDemoMeetings: false };
    const needed = 4 - real.length;
    const sup: HydratedMeeting[] = getDemoClubMeetings(clubId)
      .slice(0, needed)
      .map((d) => ({ ...d, myAttendance: null }));
    return {
      meetings: [...real, ...sup],
      hasDemoMeetings: sup.length > 0,
    };
  }, [state, currentUser, clubId]);

  const counts = useMemo(
    () => ({
      upcoming: meetings.filter((m) => !m.isPast).length,
      past: meetings.filter((m) => m.isPast).length,
      all: meetings.length,
    }),
    [meetings]
  );

  const filtered = useMemo(() => {
    if (filter === 'upcoming') return meetings.filter((m) => !m.isPast);
    if (filter === 'past') return meetings.filter((m) => m.isPast);
    return meetings;
  }, [meetings, filter]);

  const cardItems = useMemo<ExpandableCardItem[]>(() => {
    if (!club) return [];
    return filtered.map(({ meeting, organizerName, isPast, myAttendance, notes, isDemo }) => ({
      id: meeting.id,
      title: meeting.title,
      description: meeting.description,
      ctaLabel: 'View Details',
      thumbnailFallback: (
        <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#DCE3EE] bg-[#EEF3F9] text-[#132542] sm:h-14 sm:w-14">
          <CalendarClock className="h-5 w-5" strokeWidth={1.75} />
        </span>
      ),
      badge: (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={isPast ? 'default' : 'success'}>
            {isPast ? 'Past' : 'Upcoming'}
          </Badge>
          {myAttendance && (
            <Badge variant={getAttendanceTone(myAttendance.status)}>
              {myAttendance.status}
            </Badge>
          )}
          {isDemo && <Badge variant="warning">Sample Data</Badge>}
        </div>
      ),
      meta: (
        <>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
            {formatIsoDate(meeting.date)} · {meeting.time}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
            <span className="truncate">{meeting.venue}</span>
          </span>
        </>
      ),
      renderContent: () => (
        <div className="space-y-4">
          <div>
            <h4 className="text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
              Agenda &amp; Description
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[#0F1B2D]">
              {meeting.description}
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div>
                <dt className="text-[#52627A]">Date</dt>
                <dd className="font-semibold text-[#0F1B2D]">
                  {formatIsoDate(meeting.date)}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div>
                <dt className="text-[#52627A]">Time</dt>
                <dd className="font-semibold text-[#0F1B2D]">{meeting.time}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div>
                <dt className="text-[#52627A]">Venue</dt>
                <dd className="font-semibold text-[#0F1B2D]">
                  {meeting.venue}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <UserIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div>
                <dt className="text-[#52627A]">Organizer</dt>
                <dd className="font-semibold text-[#0F1B2D]">
                  {organizerName}
                </dd>
              </div>
            </div>
          </dl>

          {notes && (
            <div className="rounded-lg border border-[#3B6EA5]/20 bg-[#EEF3F9] px-3.5 py-2.5 text-xs text-[#0F1B2D]">
              <strong>Notes:</strong> {notes}
            </div>
          )}

          {meeting.meetingLink && (
            <a
              href={meeting.meetingLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B6EA5] hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Open Online Meeting Link</span>
            </a>
          )}
        </div>
      ),
      renderFooter: ({ close }) => (
        <>
          <span className="text-xs text-[#52627A]">
            {isDemo
              ? 'Sample preview meeting'
              : isPast
              ? 'Session concluded'
              : 'Scheduled session'}
          </span>
          <Button type="button" variant="outline" size="sm" onClick={close}>
            Close
          </Button>
        </>
      ),
    }));
  }, [filtered, club]);

  if (!club) return null;

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Meetings"
        description={`Select any meeting card to expand full agenda, organizer details, and location or online links for ${club.name}.`}
      />

      {hasDemoMeetings && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Meetings marked{' '}
            <em>Sample Data</em> are demo entries showing upcoming and past
            agendas alongside real club sessions.
          </p>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Filter meetings"
        className="inline-flex flex-wrap gap-1 rounded-lg border border-[#DCE3EE] bg-white p-1"
      >
        {(
          [
            ['all', `All (${counts.all})`],
            ['upcoming', `Upcoming (${counts.upcoming})`],
            ['past', `Past (${counts.past})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={filter === id}
            onClick={() => setFilter(id)}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filter === id
                ? 'bg-[#132542] text-white'
                : 'text-[#52627A] hover:bg-[#EEF3F9] hover:text-[#0F1B2D]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {cardItems.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title={
            filter === 'all'
              ? 'No meetings recorded yet'
              : `No ${filter} meetings`
          }
          description={`When ${club.name} schedules a session, its agenda and venue will appear here.`}
        />
      ) : (
        <ExpandableCardList
          items={cardItems}
          ariaLabel={`${club.name} meetings`}
        />
      )}
    </ContentContainer>
  );
}
