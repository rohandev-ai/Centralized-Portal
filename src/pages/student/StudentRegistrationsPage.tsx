import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, History, Mail, MapPin, QrCode, Ticket } from 'lucide-react';
import {
  ExpandableCardList,
  type ExpandableCardItem,
} from '@/components/ExpandableCardList';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { REVEAL_TRANSITION } from '@/components/motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { usePlatform } from '@/context/PlatformContext';
import {
  getRegistrationStatusTone,
  getStudentRegistrationViews,
  type StudentRegistrationView,
} from '@/services/studentPortal';
import { formatIsoDate } from '@/utils/permissions';

type RegistrationFilter = 'all' | 'upcoming' | 'past';

function adaptStudentRegistrationToCard(
  item: StudentRegistrationView,
  confirmCancelId: string | null,
  setConfirmCancelId: (id: string | null) => void,
  onCancelRegistration: (registrationId: string) => void
): ExpandableCardItem {
  const { registration, event, organizer, lifecycle, isPast, hasPass, passCode } =
    item;
  const statusTone = getRegistrationStatusTone(registration.status);

  return {
    id: registration.id,
    title: event?.title ?? 'Event record unavailable',
    description:
      event?.shortDescription ??
      `Hosted by ${organizer?.name ?? 'Campus Club'}`,
    imageSrc: event?.poster,
    imageAlt: event?.title ?? 'Campus event',
    ctaLabel: 'View Details',
    badge: <Badge variant={statusTone}>{registration.status}</Badge>,
    imageBadges: event ? (
      <>
        <Badge variant="navy">{event.category}</Badge>
        <Badge
          variant={
            isPast
              ? 'default'
              : lifecycle === 'Ongoing'
              ? 'warning'
              : 'success'
          }
        >
          {isPast ? 'Past' : lifecycle}
        </Badge>
      </>
    ) : undefined,
    meta: (
      <>
        <span className="font-medium text-[#0F1B2D]/80">
          {organizer?.name ?? 'Campus Club'}
        </span>
        {event && (
          <>
            <span className="inline-flex items-center gap-1">
              <Calendar
                className="h-3 w-3 text-[#3B6EA5]"
                strokeWidth={1.75}
              />
              {formatIsoDate(event.date)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin
                className="h-3 w-3 text-[#3B6EA5]"
                strokeWidth={1.75}
              />
              <span className="truncate">{event.venue}</span>
            </span>
          </>
        )}
      </>
    ),
    renderContent: () => (
      <div className="space-y-4">
        {event && (
          <p className="text-sm leading-relaxed text-[#52627A]">
            {event.fullDescription}
          </p>
        )}

        <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
          {event && (
            <>
              <div className="flex items-start gap-2">
                <Calendar
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
                  strokeWidth={1.75}
                />
                <div>
                  <dt className="text-[#52627A]">Event Date</dt>
                  <dd className="font-semibold text-[#0F1B2D]">
                    {formatIsoDate(event.date)}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
                  strokeWidth={1.75}
                />
                <div>
                  <dt className="text-[#52627A]">Time</dt>
                  <dd className="font-semibold text-[#0F1B2D]">{event.time}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
                  strokeWidth={1.75}
                />
                <div>
                  <dt className="text-[#52627A]">Venue</dt>
                  <dd className="font-semibold text-[#0F1B2D]">{event.venue}</dd>
                </div>
              </div>
            </>
          )}
          <div className="flex items-start gap-2">
            <Ticket
              className="mt-0.5 h-4 w-4 shrink-0 text-[#132542]"
              strokeWidth={1.75}
            />
            <div>
              <dt className="text-[#52627A]">Registered On</dt>
              <dd className="font-semibold text-[#0F1B2D]">
                {formatIsoDate(registration.registeredAt)}
              </dd>
            </div>
          </div>
          {organizer?.name && (
            <div className="flex items-start gap-2 sm:col-span-2">
              <Mail
                className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
                strokeWidth={1.75}
              />
              <div className="min-w-0">
                <dt className="text-[#52627A]">Organizer</dt>
                <dd className="font-semibold text-[#0F1B2D]">
                  {organizer.name}
                  {organizer.contactEmail ? ` · ${organizer.contactEmail}` : ''}
                </dd>
              </div>
            </div>
          )}
        </dl>

        {hasPass && passCode && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-dashed border-[#DCE3EE] bg-[#F5F8FC] px-4 py-3 text-xs">
            <div className="flex items-center gap-2.5">
              <QrCode className="h-5 w-5 text-[#132542]" strokeWidth={1.5} />
              <div>
                <p className="font-mono font-semibold text-[#0F1B2D]">
                  {passCode}
                </p>
                <p className="text-[11px] text-[#52627A]">
                  Prototype pass reference only — not a verified entry credential
                </p>
              </div>
            </div>
          </div>
        )}

        {registration.note && (
          <div className="text-xs">
            <p className="font-semibold text-[#0F1B2D]">Your Note</p>
            <p className="mt-1 rounded-md border border-[#DCE3EE] bg-white px-3 py-2 text-[#52627A]">
              {registration.note}
            </p>
          </div>
        )}

        {registration.remarks && (
          <div className="text-xs">
            <p className="font-semibold text-[#0F1B2D]">Organizer Remarks</p>
            <p className="mt-1 rounded-md border border-[#3B6EA5]/20 bg-[#EEF3F9] px-3 py-2 text-[#0F1B2D]">
              {registration.remarks}
            </p>
          </div>
        )}
      </div>
    ),
    renderFooter: ({ close }) => (
      <>
        {!isPast && registration.status !== 'Cancelled' ? (
          confirmCancelId === registration.id ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#B42318]">
                Cancel registration?
              </span>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => {
                  onCancelRegistration(registration.id);
                  setConfirmCancelId(null);
                }}
              >
                Confirm
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setConfirmCancelId(null)}
              >
                Keep
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="destructiveOutline"
              size="sm"
              onClick={() => setConfirmCancelId(registration.id)}
            >
              Cancel Registration
            </Button>
          )
        ) : (
          <span className="text-xs text-[#52627A]">
            {registration.status === 'Cancelled'
              ? 'Registration cancelled'
              : 'Event completed'}
          </span>
        )}

        <Button type="button" variant="outline" size="sm" onClick={close}>
          Close
        </Button>
      </>
    ),
  };
}

/**
 * Student Registration page reusing the exact Aceternity UI ExpandableCardList
 * interaction from External User Registration, connected to Student records.
 */
export function StudentRegistrationsPage() {
  const { state, currentUser, cancelOwnEventRegistration } = usePlatform();
  const [filter, setFilter] = useState<RegistrationFilter>('all');
  const [feedback, setFeedback] = useState('');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const registrations = useMemo(
    () => (currentUser ? getStudentRegistrationViews(state, currentUser) : []),
    [state, currentUser]
  );

  const counts = useMemo(
    () => ({
      all: registrations.length,
      upcoming: registrations.filter((r) => !r.isPast).length,
      past: registrations.filter((r) => r.isPast).length,
    }),
    [registrations]
  );

  const filtered = useMemo(() => {
    if (filter === 'upcoming') return registrations.filter((r) => !r.isPast);
    if (filter === 'past') return registrations.filter((r) => r.isPast);
    return registrations;
  }, [registrations, filter]);

  const handleCancel = (registrationId: string) => {
    const res = cancelOwnEventRegistration(registrationId);
    setFeedback(res.message);
    setTimeout(() => setFeedback(''), 3000);
  };

  const cardItems = useMemo(
    () =>
      filtered.map((item) =>
        adaptStudentRegistrationToCard(
          item,
          confirmCancelId,
          setConfirmCancelId,
          handleCancel
        )
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filtered, confirmCancelId]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={REVEAL_TRANSITION}
    >
      <ContentContainer className="space-y-6">
        <PageHeader
          eyebrow="Student Portal"
          title="Registration"
          description="Select any registration card to view full event details, organizer contact, schedule, and remarks."
          actions={
            <Button asChild size="sm">
              <Link to="/student/events">
                <Calendar className="h-4 w-4" strokeWidth={1.75} />
                <span>Browse Events</span>
              </Link>
            </Button>
          }
        />

        {feedback && (
          <div
            role="status"
            className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]"
          >
            {feedback}
          </div>
        )}

        {/* Filter Tabs with Animated Active Pill */}
        <div
          role="tablist"
          aria-label="Filter registrations"
          className="inline-flex flex-wrap gap-1 rounded-lg border border-[#DCE3EE] bg-white p-1"
        >
          {(
            [
              ['all', `All (${counts.all})`],
              ['upcoming', `Upcoming (${counts.upcoming})`],
              ['past', `Past (${counts.past})`],
            ] as const
          ).map(([id, label]) => {
            const active = filter === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(id)}
                className={`relative cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-[#52627A] hover:text-[#0F1B2D]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="student-reg-filter-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-[#132542]"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        {cardItems.length === 0 ? (
          <EmptyState
            icon={History}
            title={
              filter === 'all'
                ? 'No event registrations yet'
                : `No ${filter} registrations`
            }
            description={
              filter === 'all'
                ? 'Browse NIT Rourkela campus and public events to register.'
                : 'Switch filter tabs or explore upcoming eligible campus events.'
            }
            action={
              <Button asChild size="sm">
                <Link to="/student/events">Browse Events</Link>
              </Button>
            }
          />
        ) : (
          <ExpandableCardList
            items={cardItems}
            ariaLabel="Student event registrations"
            onClose={() => setConfirmCancelId(null)}
          />
        )}
      </ContentContainer>
    </motion.div>
  );
}
