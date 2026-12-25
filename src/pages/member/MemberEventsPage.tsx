import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  MapPin,
  Pause,
  Play,
  Ticket,
} from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
import { EASE_EDITORIAL } from '@/components/motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePlatform } from '@/context/PlatformContext';
import {
  getDemoClubEvents,
  type DemoClubEvent,
} from '@/data/memberDemoData';
import {
  getClubEventsForMember,
  getMemberActiveClub,
  getMemberWorkspaces,
} from '@/services/memberPortal';
import { formatIsoDate, getEventLifecycle } from '@/utils/permissions';

/**
 * Dedicated Club Events page featuring a prominent, full-width interactive
 * slideshow scoped exclusively to the currently selected club.
 * Supplements sparse real data with clearly-labelled Sample Data records.
 */
export function MemberEventsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, currentUser } = usePlatform();

  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<DemoClubEvent | null>(null);

  const club = useMemo(
    () => getMemberActiveClub(state, clubId),
    [state, clubId]
  );

  const workspaces = useMemo(
    () => getMemberWorkspaces(state, currentUser),
    [state, currentUser]
  );
  const activeWorkspace = workspaces.find((ws) => ws.club.id === clubId);

  const { events, hasDemoEvents } = useMemo(() => {
    const realEvents: DemoClubEvent[] = getClubEventsForMember(
      state,
      clubId
    ).map((e) => ({ ...e, isDemo: false }));
    if (realEvents.length >= 4) {
      return { events: realEvents, hasDemoEvents: false };
    }
    const supplements = getDemoClubEvents(clubId).slice(
      0,
      Math.max(0, 4 - realEvents.length)
    );
    return {
      events: [...realEvents, ...supplements],
      hasDemoEvents: supplements.length > 0,
    };
  }, [state, clubId]);

  useEffect(() => {
    setSlideIndex(0);
    setSelectedEvent(null);
  }, [clubId]);

  useEffect(() => {
    if (events.length <= 1 || isPaused || hoverPaused || selectedEvent) {
      return;
    }
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % events.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [events.length, isPaused, hoverPaused, selectedEvent]);

  if (!club) return null;

  const safeIndex = events.length > 0 ? slideIndex % events.length : 0;
  const activeEvent = events[safeIndex] ?? null;

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={`${club.name} · ${activeWorkspace?.designation ?? 'Approved Member'}`}
        title="Club Events"
        description={`Featured sessions, workshops, and showcases hosted by ${club.name}. Click any slide to inspect full event details.`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {events.length > 1 && (
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs font-medium text-[#0F1B2D] transition-colors hover:border-[#3B6EA5] hover:text-[#3B6EA5]"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Pause</span>
                  </>
                )}
              </button>
            )}
            <Button asChild variant="outline" size="sm">
              <Link to="/member">
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                <span>My Clubs</span>
              </Link>
            </Button>
          </div>
        }
      />

      {hasDemoEvents && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Slides marked{' '}
            <em>Sample Data</em> are realistic demo entries supplementing the
            current seed dataset for {club.name}.
          </p>
        </div>
      )}

      {!activeEvent ? (
        <EmptyState
          icon={Calendar}
          title={`No events available for ${club.name}`}
          description="Events published by this club will appear in the slideshow."
        />
      ) : (
        <div className="space-y-5">
          {/* Full-Width Slideshow Hero */}
          <div
            onMouseEnter={() => setHoverPaused(true)}
            onMouseLeave={() => setHoverPaused(false)}
            className="relative overflow-hidden rounded-[16px] border border-[#132542]/20 bg-[#060D1A] text-white shadow-[0_22px_52px_-26px_rgba(6,13,26,0.65)]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeEvent.id}
                initial={{ opacity: 0, x: 22 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -22 }}
                transition={{ duration: 0.36, ease: EASE_EDITORIAL }}
                className="relative grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Large Poster Image */}
                <button
                  type="button"
                  onClick={() => setSelectedEvent(activeEvent)}
                  aria-label={`View details for ${activeEvent.title}`}
                  className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden bg-[#132542] text-left lg:col-span-7 lg:aspect-auto lg:min-h-[430px]"
                >
                  <img
                    src={activeEvent.poster}
                    alt={activeEvent.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/75 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#060D1A]/90" />
                  <div className="absolute top-4 left-4 flex flex-wrap gap-1.5">
                    <Badge variant="navy">{activeEvent.category}</Badge>
                    <Badge
                      variant={
                        getEventLifecycle(activeEvent) === 'Completed'
                          ? 'default'
                          : getEventLifecycle(activeEvent) === 'Ongoing'
                          ? 'warning'
                          : 'success'
                      }
                    >
                      {getEventLifecycle(activeEvent)}
                    </Badge>
                    {activeEvent.isDemo && (
                      <Badge variant="ice">Sample Data</Badge>
                    )}
                  </div>
                </button>

                {/* Slide Info Column */}
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.14em] text-[#9FD0FF] uppercase">
                      <span className="truncate">{club.name}</span>
                      <span className="shrink-0 text-white/60 tabular-nums">
                        {safeIndex + 1} / {events.length}
                      </span>
                    </div>

                    <h2 className="mt-3 font-editorial text-2xl leading-tight font-semibold text-white sm:text-3xl lg:text-[2.1rem]">
                      {activeEvent.title}
                    </h2>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/75">
                      {activeEvent.shortDescription}
                    </p>

                    <dl className="mt-6 space-y-2.5 text-xs text-white/85">
                      <div className="flex items-center gap-2.5">
                        <Calendar
                          className="h-4 w-4 shrink-0 text-[#9FD0FF]"
                          strokeWidth={1.75}
                        />
                        <span>
                          {formatIsoDate(activeEvent.date)} · {activeEvent.time}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <MapPin
                          className="h-4 w-4 shrink-0 text-[#9FD0FF]"
                          strokeWidth={1.75}
                        />
                        <span>{activeEvent.venue}</span>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setSelectedEvent(activeEvent)}
                      className="bg-[#9FD0FF] text-[#060D1A] hover:bg-white"
                    >
                      View Details
                    </Button>

                    {events.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Previous slide"
                          onClick={() =>
                            setSlideIndex(
                              (safeIndex - 1 + events.length) % events.length
                            )
                          }
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/85 transition-colors hover:border-white hover:bg-white/10 hover:text-white"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next slide"
                          onClick={() =>
                            setSlideIndex((safeIndex + 1) % events.length)
                          }
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/85 transition-colors hover:border-white hover:bg-white/10 hover:text-white"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Pagination Dots */}
            {events.length > 1 && (
              <div
                role="tablist"
                aria-label="Event slideshow pagination"
                className="flex items-center justify-center gap-2 border-t border-white/10 bg-[#060D1A] py-3.5"
              >
                {events.map((ev, idx) => (
                  <button
                    key={ev.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIndex}
                    aria-label={`Slide ${idx + 1}: ${ev.title}`}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-1.5 cursor-pointer rounded-full transition-all ${
                      idx === safeIndex
                        ? 'w-8 bg-[#9FD0FF]'
                        : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Thumbnail Strip Selector */}
          {events.length > 1 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {events.map((ev, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    className={`group flex cursor-pointer flex-col overflow-hidden rounded-[10px] border bg-white text-left transition-all ${
                      isActive
                        ? 'border-[#3B6EA5] ring-2 ring-[#3B6EA5]/25'
                        : 'border-[#DCE3EE] hover:border-[#3B6EA5]/50'
                    }`}
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#132542]">
                      <img
                        src={ev.poster}
                        alt={ev.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-xs font-semibold text-[#0F1B2D]">
                        {ev.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[#52627A]">
                        {formatIsoDate(ev.date)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Event Details Modal */}
      <Dialog
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => {
          if (!open) setSelectedEvent(null);
        }}
      >
        <DialogContent className="top-1/2 max-h-[88vh] max-w-2xl -translate-y-1/2 overflow-y-auto p-0">
          {selectedEvent && (
            <>
              <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#132542]">
                <img
                  src={selectedEvent.poster}
                  alt={selectedEvent.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/80 via-[#060D1A]/20 to-transparent" />
                <div className="absolute right-4 bottom-3.5 left-4 flex flex-wrap gap-2">
                  <Badge variant="navy">{selectedEvent.category}</Badge>
                  <Badge
                    variant={
                      getEventLifecycle(selectedEvent) === 'Completed'
                        ? 'default'
                        : getEventLifecycle(selectedEvent) === 'Ongoing'
                        ? 'warning'
                        : 'success'
                    }
                  >
                    {getEventLifecycle(selectedEvent)}
                  </Badge>
                  {selectedEvent.isDemo && (
                    <Badge variant="ice">Sample Data</Badge>
                  )}
                </div>
              </div>

              <div className="space-y-5 p-6">
                <div>
                  <p className="text-xs font-medium text-[#52627A]">
                    {club.name}
                  </p>
                  <DialogTitle className="mt-1 font-editorial text-2xl font-semibold text-[#0F1B2D]">
                    {selectedEvent.title}
                  </DialogTitle>
                  <DialogDescription className="mt-2 text-sm leading-relaxed text-[#52627A]">
                    {selectedEvent.fullDescription}
                  </DialogDescription>
                </div>

                <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                    <div>
                      <dt className="text-[#52627A]">Date</dt>
                      <dd className="font-semibold text-[#0F1B2D]">
                        {formatIsoDate(selectedEvent.date)}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                    <div>
                      <dt className="text-[#52627A]">Time</dt>
                      <dd className="font-semibold text-[#0F1B2D]">
                        {selectedEvent.time}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                    <div>
                      <dt className="text-[#52627A]">Venue</dt>
                      <dd className="font-semibold text-[#0F1B2D]">
                        {selectedEvent.venue}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                    <div>
                      <dt className="text-[#52627A]">Registration Deadline</dt>
                      <dd className="font-semibold text-[#0F1B2D]">
                        {formatIsoDate(selectedEvent.registrationDeadline)}
                      </dd>
                    </div>
                  </div>
                </dl>

                {selectedEvent.requirements && (
                  <p className="rounded-lg border border-[#DCE3EE] bg-[#EEF3F9] px-3.5 py-2.5 text-xs text-[#0F1B2D]">
                    <strong>Requirements:</strong> {selectedEvent.requirements}
                  </p>
                )}

                {selectedEvent.schedule.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                      Schedule
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#0F1B2D]">
                      {selectedEvent.schedule.map((slot) => (
                        <li
                          key={slot}
                          className="rounded-md border border-[#DCE3EE] bg-white px-3 py-2"
                        >
                          {slot}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
