import { useMemo, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Calendar as CalendarIcon,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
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
  PageSectionHeader,
} from '@/components/dashboard';
import { EASE_EDITORIAL } from '@/components/motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePlatform } from '@/context/PlatformContext';
import {
  getSampleClubAchievements,
  getSampleClubEvents,
  getSampleClubMeetings,
  type DemoClubAchievement,
} from '@/data/clubAdminDemoData';
import { getClubById } from '@/services/clubAdminPortal';
import type { Achievement } from '@/types/platform';
import { formatIsoDate, hasClubPermission } from '@/utils/permissions';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function toIsoKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

interface CalendarItem {
  id: string;
  date: string;
  title: string;
  kind: 'Event' | 'Meeting' | 'Induction Deadline';
  time?: string;
  venue?: string;
  description: string;
  isDemo?: boolean;
}

const ACH_CATEGORIES: readonly Achievement['category'][] = [
  'Milestone',
  'Award',
  'Competition Win',
  'Workshop',
  'Cultural',
];

/**
 * Main Club Admin / EB Landing Page ("Club"):
 *   A. Club Achievements (shared ExpandableCardList + Add Achievement dialog)
 *   B. Interactive Monthly Club Calendar (Events, Meetings, Induction Deadlines)
 *
 * Strictly excludes large Applications lists or cluttered management tables.
 */
export function ClubAdminOverviewPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, currentUser, publishAchievement } = usePlatform();

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [monthDir, setMonthDir] = useState<1 | -1>(1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [activeCalendarItem, setActiveCalendarItem] = useState<CalendarItem | null>(null);

  const [addAchOpen, setAddAchOpen] = useState(false);
  const [achTitle, setAchTitle] = useState('');
  const [achCategory, setAchCategory] = useState<Achievement['category']>('Milestone');
  const [achDate, setAchDate] = useState(now.toISOString().slice(0, 10));
  const [achDesc, setAchDesc] = useState('');
  const [feedback, setFeedback] = useState('');

  const { achievements, hasDemoAchievements } = useMemo(() => {
    const real: DemoClubAchievement[] = state.achievements
      .filter((a) => a.clubId === clubId)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((a) => ({ ...a, isDemo: false }));
    if (real.length >= 4) return { achievements: real, hasDemoAchievements: false };
    const sup = getSampleClubAchievements(clubId).slice(0, 4 - real.length);
    return { achievements: [...real, ...sup], hasDemoAchievements: sup.length > 0 };
  }, [state.achievements, clubId]);

  const { calendarItems, hasDemoCalendar } = useMemo<{
    calendarItems: CalendarItem[];
    hasDemoCalendar: boolean;
  }>(() => {
    const items: CalendarItem[] = [];
    for (const ev of state.events.filter((e) => e.clubId === clubId && !e.archived)) {
      items.push({
        id: `ev-${ev.id}`,
        date: ev.date,
        title: ev.title,
        kind: 'Event',
        time: ev.time,
        venue: ev.venue,
        description: ev.shortDescription,
      });
    }
    for (const mtg of state.meetings.filter((m) => m.clubId === clubId)) {
      items.push({
        id: `mtg-${mtg.id}`,
        date: mtg.date,
        title: mtg.title,
        kind: 'Meeting',
        time: mtg.time,
        venue: mtg.venue,
        description: mtg.description,
      });
    }
    for (const ind of state.inductions.filter((i) => i.clubId === clubId && !i.archived)) {
      items.push({
        id: `ind-${ind.id}`,
        date: ind.deadline,
        title: `Deadline: ${ind.title}`,
        kind: 'Induction Deadline',
        description: `Eligibility: ${ind.eligibility}. ${ind.intro}`,
      });
    }
    let addedDemo = false;
    if (items.length < 5) {
      const samplePool: CalendarItem[] = [
        ...getSampleClubEvents(clubId)
          .slice(0, 2)
          .map((ev) => ({
            id: `demo-cal-${ev.id}`,
            date: ev.date,
            title: ev.title,
            kind: 'Event' as const,
            time: ev.time,
            venue: ev.venue,
            description: ev.shortDescription,
            isDemo: true,
          })),
        ...getSampleClubMeetings(clubId)
          .slice(0, 2)
          .map((mtg) => ({
            id: `demo-cal-${mtg.id}`,
            date: mtg.date,
            title: mtg.title,
            kind: 'Meeting' as const,
            time: mtg.time,
            venue: mtg.venue,
            description: mtg.description,
            isDemo: true,
          })),
      ];
      const sup = samplePool.slice(0, 5 - items.length);
      if (sup.length > 0) {
        items.push(...sup);
        addedDemo = true;
      }
    }
    return {
      calendarItems: items.sort((a, b) => a.date.localeCompare(b.date)),
      hasDemoCalendar: addedDemo,
    };
  }, [state.events, state.meetings, state.inductions, clubId]);

  const itemsByDate = useMemo(() => {
    const map = new Map<string, CalendarItem[]>();
    for (const item of calendarItems) {
      const list = map.get(item.date) ?? [];
      list.push(item);
      map.set(item.date, list);
    }
    return map;
  }, [calendarItems]);

  const todayKey = toIsoKey(now.getFullYear(), now.getMonth(), now.getDate());

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysCount = new Date(viewYear, viewMonth + 1, 0).getDate();
    const totalCells = Math.ceil((firstDay + daysCount) / 7) * 7;
    return Array.from({ length: totalCells }, (_, idx) => {
      const d = new Date(viewYear, viewMonth, idx - firstDay + 1);
      const iso = toIsoKey(d.getFullYear(), d.getMonth(), d.getDate());
      return {
        iso,
        day: d.getDate(),
        year: d.getFullYear(),
        month: d.getMonth(),
        inMonth: d.getFullYear() === viewYear && d.getMonth() === viewMonth,
        items: itemsByDate.get(iso) ?? [],
        isToday: iso === todayKey,
      };
    });
  }, [viewYear, viewMonth, itemsByDate, todayKey]);

  const visibleSchedule = useMemo(() => {
    if (selectedDate) return itemsByDate.get(selectedDate) ?? [];
    return calendarItems.filter((item) => {
      const dt = new Date(`${item.date}T00:00:00`);
      return dt.getFullYear() === viewYear && dt.getMonth() === viewMonth;
    });
  }, [selectedDate, itemsByDate, calendarItems, viewYear, viewMonth]);

  const achievementCards = useMemo<ExpandableCardItem[]>(() => {
    if (!club) return [];
    return achievements.map((ach) => ({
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
          <Badge variant="navy">{club.name}</Badge>
          {ach.isDemo && <Badge variant="ice">Sample Data</Badge>}
        </>
      ),
      meta: (
        <span className="inline-flex items-center gap-1">
          <CalendarIcon className="h-3 w-3 text-[#3B6EA5]" strokeWidth={1.75} />
          {formatIsoDate(ach.date)}
        </span>
      ),
      renderContent: () => (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-[#0F1B2D]">{ach.description}</p>
          <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-[#52627A]">Club</dt>
              <dd className="mt-0.5 font-semibold text-[#0F1B2D]">{club.name}</dd>
            </div>
            <div>
              <dt className="text-[#52627A]">Recognition Category</dt>
              <dd className="mt-0.5 font-semibold text-[#0F1B2D]">{ach.category}</dd>
            </div>
            <div>
              <dt className="text-[#52627A]">Date Recorded</dt>
              <dd className="mt-0.5 font-semibold text-[#0F1B2D]">{formatIsoDate(ach.date)}</dd>
            </div>
            <div>
              <dt className="text-[#52627A]">Source</dt>
              <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
                {ach.isDemo ? 'Sample Prototype Data' : 'Published Record'}
              </dd>
            </div>
          </dl>
        </div>
      ),
      renderFooter: ({ close }) => (
        <>
          <span className="text-xs text-[#52627A]">{club.name}</span>
          <Button type="button" variant="outline" size="sm" onClick={close}>
            Close
          </Button>
        </>
      ),
    }));
  }, [achievements, club]);

  if (!club || !currentUser) return null;

  const canManageClub =
    hasClubPermission(currentUser, clubId, 'manage_events', state.memberships) ||
    hasClubPermission(currentUser, clubId, 'manage_announcements', state.memberships);

  const shiftMonth = (delta: 1 | -1) => {
    setMonthDir(delta);
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDate(null);
  };

  const handleAddAchievement = (e: FormEvent) => {
    e.preventDefault();
    if (!achTitle.trim() || !achDesc.trim()) return;
    const res = publishAchievement({
      clubId,
      title: achTitle.trim(),
      description: achDesc.trim(),
      category: achCategory,
      date: achDate,
      image: club.banner,
    });
    setFeedback(res.message);
    if (res.ok) {
      setAddAchOpen(false);
      setAchTitle('');
      setAchDesc('');
    }
    setTimeout(() => setFeedback(''), 3000);
  };

  return (
    <ContentContainer className="space-y-10">
      <PageHeader
        eyebrow={`${club.category} · Isolated Admin Workspace`}
        badge={
          <Badge variant={club.inductionStatus === 'OPEN' ? 'success' : 'default'}>
            Inductions {club.inductionStatus}
          </Badge>
        }
        title={club.name}
        description={`Overview of ${club.name} achievements and the monthly club calendar combining events, meetings, and induction deadlines.`}
        actions={
          canManageClub ? (
            <Button type="button" size="sm" onClick={() => setAddAchOpen(true)}>
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              <span>Add Achievement</span>
            </Button>
          ) : undefined
        }
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#17734A]/25 bg-[#ECF7F1] px-4 py-2.5 text-xs font-medium text-[#17734A]">
          {feedback}
        </div>
      )}

      {/* A. CLUB ACHIEVEMENTS (Shared ExpandableCardList) */}
      <section aria-label="Club Achievements" className="space-y-4">
        <PageSectionHeader
          title="Club Achievements"
          description="Select any achievement card to expand complete recognition details."
        />

        {hasDemoAchievements && (
          <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
            <p>
              <strong>Prototype Preview:</strong> Cards labelled{' '}
              <em>Sample Data</em> supplement sparse records for visual testing.
            </p>
          </div>
        )}

        {achievementCards.length === 0 ? (
          <EmptyState
            icon={Award}
            title="No achievements recorded yet"
            description={`Publish recognitions and milestones for ${club.name}.`}
          />
        ) : (
          <ExpandableCardList
            items={achievementCards}
            ariaLabel={`${club.name} achievements`}
          />
        )}
      </section>

      {/* B. INTERACTIVE CLUB CALENDAR */}
      <section aria-label="Club Calendar" className="space-y-4 border-t border-[#DCE3EE] pt-8">
        <PageSectionHeader
          title="Club Calendar"
          description="Monthly view of club events, meetings, and induction deadlines. Click any marked date or item for details."
        />

        {hasDemoCalendar && (
          <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
            <p>
              <strong>Prototype Preview:</strong> Calendar entries tagged{' '}
              <em>Sample</em> supplement sparse club schedules. Real club records remain unchanged.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Calendar Grid */}
          <Card className="p-5 lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-editorial text-xl font-semibold text-[#0F1B2D]">
                {MONTHS[viewMonth]} {viewYear}
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Previous month"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE3EE] bg-white text-[#0F1B2D] hover:border-[#3B6EA5] hover:text-[#3B6EA5]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label="Next month"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE3EE] bg-white text-[#0F1B2D] hover:border-[#3B6EA5] hover:text-[#3B6EA5]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 text-center text-[11px] font-semibold text-[#52627A]">
              {WEEKDAYS.map((wd, i) => (
                <div key={`${wd}-${i}`} className="pb-2">{wd}</div>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${viewYear}-${viewMonth}`}
                initial={{ opacity: 0, x: monthDir * 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: monthDir * -12 }}
                transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                className="grid grid-cols-7 gap-1"
              >
                {calendarCells.map((cell) => {
                  const isSelected = selectedDate === cell.iso;
                  const hasEvent = cell.items.some((i) => i.kind === 'Event');
                  const hasMeeting = cell.items.some((i) => i.kind === 'Meeting');
                  const hasDeadline = cell.items.some((i) => i.kind === 'Induction Deadline');
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => {
                        if (!cell.inMonth) {
                          setViewYear(cell.year);
                          setViewMonth(cell.month);
                        }
                        setSelectedDate((prev) => (prev === cell.iso ? null : cell.iso));
                      }}
                      className={`flex h-12 cursor-pointer flex-col items-center justify-center rounded-lg border text-xs tabular-nums transition-colors ${
                        isSelected
                          ? 'border-[#132542] bg-[#132542] font-semibold text-white'
                          : cell.isToday
                          ? 'border-[#3B6EA5] bg-[#EEF3F9] font-semibold text-[#132542]'
                          : cell.inMonth
                          ? cell.items.length > 0
                            ? 'border-[#DCE3EE] bg-[#F5F8FC] font-semibold text-[#0F1B2D] hover:border-[#3B6EA5]'
                            : 'border-transparent text-[#52627A] hover:bg-[#F5F8FC]'
                          : 'border-transparent text-[#52627A]/40 hover:bg-[#F5F8FC]/60'
                      }`}
                    >
                      <span>{cell.day}</span>
                      {(hasEvent || hasMeeting || hasDeadline) && (
                        <span className="mt-1 flex items-center gap-0.5">
                          {hasEvent && <span className="h-1.5 w-1.5 rounded-full bg-[#3B6EA5]" />}
                          {hasMeeting && <span className="h-1.5 w-1.5 rounded-full bg-[#17734A]" />}
                          {hasDeadline && <span className="h-1.5 w-1.5 rounded-full bg-[#B42318]" />}
                        </span>
                      )}
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE3EE] pt-3 text-[11px] text-[#52627A]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#3B6EA5]" /> Event
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#17734A]" /> Meeting
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#B42318]" /> Induction Deadline
                </span>
              </div>
              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  className="cursor-pointer font-medium text-[#3B6EA5] hover:underline"
                >
                  Show entire month
                </button>
              )}
            </div>
          </Card>

          {/* Agenda Panel */}
          <div className="space-y-3 lg:col-span-5">
            <h3 className="text-xs font-semibold tracking-[0.1em] text-[#52627A] uppercase">
              {selectedDate
                ? `Schedule for ${formatIsoDate(selectedDate)}`
                : `${MONTHS[viewMonth]} Schedule (${visibleSchedule.length})`}
            </h3>

            {visibleSchedule.length === 0 ? (
              <EmptyState
                icon={CalendarIcon}
                title="Nothing scheduled here"
                description="Select another marked date or switch months to view events, meetings, and deadlines."
              />
            ) : (
              <Card className="divide-y divide-[#DCE3EE]">
                {visibleSchedule.map((item) => {
                  const Icon =
                    item.kind === 'Event'
                      ? CalendarIcon
                      : item.kind === 'Meeting'
                      ? CalendarClock
                      : ClipboardList;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveCalendarItem(item)}
                      className="flex w-full cursor-pointer items-start justify-between gap-3 p-4 text-left transition-colors hover:bg-[#F5F8FC]"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF3F9] text-[#132542]">
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#0F1B2D]">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#52627A]">
                            {formatIsoDate(item.date)}
                            {item.time ? ` · ${item.time}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                        {item.isDemo && <Badge variant="warning">Sample</Badge>}
                        <Badge
                          variant={
                            item.kind === 'Event'
                              ? 'primary'
                              : item.kind === 'Meeting'
                              ? 'success'
                              : 'danger'
                          }
                        >
                          {item.kind === 'Induction Deadline' ? 'Deadline' : item.kind}
                        </Badge>
                      </div>
                    </button>
                  );
                })}
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Calendar Item Detail Dialog */}
      <Dialog open={Boolean(activeCalendarItem)} onOpenChange={(o) => !o && setActiveCalendarItem(null)}>
        <DialogContent className="top-1/2 max-w-md -translate-y-1/2 p-6">
          {activeCalendarItem && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    activeCalendarItem.kind === 'Event'
                      ? 'primary'
                      : activeCalendarItem.kind === 'Meeting'
                      ? 'success'
                      : 'danger'
                  }
                >
                  {activeCalendarItem.kind}
                </Badge>
                {activeCalendarItem.isDemo && <Badge variant="warning">Sample Data</Badge>}
              </div>
              <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
                {activeCalendarItem.title}
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-[#52627A]">
                {activeCalendarItem.description}
              </DialogDescription>
              <dl className="space-y-1.5 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-3.5 text-xs">
                <p className="flex items-center gap-2 text-[#0F1B2D]">
                  <CalendarIcon className="h-3.5 w-3.5 text-[#3B6EA5]" />
                  <span>
                    {formatIsoDate(activeCalendarItem.date)}
                    {activeCalendarItem.time ? ` · ${activeCalendarItem.time}` : ''}
                  </span>
                </p>
                {activeCalendarItem.venue && (
                  <p className="flex items-center gap-2 text-[#0F1B2D]">
                    <MapPin className="h-3.5 w-3.5 text-[#3B6EA5]" />
                    <span>{activeCalendarItem.venue}</span>
                  </p>
                )}
              </dl>
              <div className="flex justify-end">
                <Button type="button" variant="outline" size="sm" onClick={() => setActiveCalendarItem(null)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Achievement Modal */}
      <Dialog open={addAchOpen} onOpenChange={setAddAchOpen}>
        <DialogContent className="top-1/2 max-w-lg -translate-y-1/2 p-6">
          <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
            Add Club Achievement
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs text-[#52627A]">
            Publish a recognition, milestone, or award for {club.name}.
          </DialogDescription>
          <form onSubmit={handleAddAchievement} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="eb-ach-title" className="block text-xs font-semibold text-[#0F1B2D]">Title *</label>
              <input
                id="eb-ach-title"
                required
                value={achTitle}
                onChange={(e) => setAchTitle(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="eb-ach-cat" className="block text-xs font-semibold text-[#0F1B2D]">Category</label>
                <select
                  id="eb-ach-cat"
                  value={achCategory}
                  onChange={(e) => setAchCategory(e.target.value as Achievement['category'])}
                  className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                >
                  {ACH_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="eb-ach-date" className="block text-xs font-semibold text-[#0F1B2D]">Date</label>
                <input
                  id="eb-ach-date"
                  type="date"
                  value={achDate}
                  onChange={(e) => setAchDate(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label htmlFor="eb-ach-desc" className="block text-xs font-semibold text-[#0F1B2D]">Description *</label>
              <textarea
                id="eb-ach-desc"
                required
                rows={3}
                value={achDesc}
                onChange={(e) => setAchDesc(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm focus:border-[#3B6EA5] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setAddAchOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">Publish Achievement</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
