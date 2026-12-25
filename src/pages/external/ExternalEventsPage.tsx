import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { EASE_EDITORIAL, REVEAL_TRANSITION } from '@/components/motion';
import { usePlatform } from '@/context/PlatformContext';
import {
  getExternalEventViews,
  getRegistrationStatusLabel,
  type ExternalEventView,
} from '@/services/externalPortal';
import type { SocietyCategory } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';
import { ExternalEventDialog } from './ExternalEventDialog';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function parseDateParts(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return {
    weekday: d.toLocaleDateString('en-IN', { weekday: 'short' }),
    day: d.getDate(),
    month: d.toLocaleDateString('en-IN', { month: 'short' }),
    year: d.getFullYear(),
    monthIndex: d.getMonth(),
  };
}

function toIsoKey(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

/**
 * External User Events page recreating the live deployed Campus Calendar
 * (`centralized-portal-kappa.vercel.app/events`):
 * - Clean white editorial canvas with Newsreader serif heading.
 * - Left 4-col interactive Monthly Calendar with dotted event days + filters.
 * - Right 8-col dark #101116 Featured Event Carousel (`AnimatePresence mode="wait"`)
 *   paired with hover-synced chronological schedule rows.
 * - Strictly preserves external participant eligibility rules & ExternalEventDialog.
 */
export function ExternalEventsPage() {
  const { state, currentUser } = usePlatform();

  const allViews = useMemo(
    () => getExternalEventViews(state, currentUser),
    [state, currentUser]
  );

  const initialDate = useMemo(() => {
    const first = allViews[0]?.event.date;
    if (first) {
      const p = parseDateParts(first);
      return { year: p.year, month: p.monthIndex };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [allViews]);

  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);
  const [monthDir, setMonthDir] = useState<1 | -1>(1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [allDates, setAllDates] = useState(true);
  const [category, setCategory] = useState<'All' | SocietyCategory>('All');
  const [query, setQuery] = useState('');
  const [openOnly, setOpenOnly] = useState(false);
  const [externalOnly, setExternalOnly] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const [dialogItem, setDialogItem] = useState<ExternalEventView | null>(null);
  const [openRegister, setOpenRegister] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(allViews.map((v) => v.event.category)));
    return ['All', ...unique.sort()] as Array<'All' | SocietyCategory>;
  }, [allViews]);

  // Dotted dates on calendar matching external/category filters
  const eventDatesSet = useMemo(() => {
    const set = new Set<string>();
    for (const item of allViews) {
      if (externalOnly && !item.isExternalEligible) continue;
      set.add(item.event.date);
    }
    return set;
  }, [allViews, externalOnly]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allViews.filter((item) => {
      if (externalOnly && !item.isExternalEligible) return false;
      if (
        openOnly &&
        (!item.event.registrationOpen || item.lifecycle === 'Completed')
      ) {
        return false;
      }
      if (category !== 'All' && item.event.category !== category) return false;
      if (selectedDate) {
        if (item.event.date !== selectedDate) return false;
      } else if (!allDates) {
        const p = parseDateParts(item.event.date);
        if (p.year !== viewYear || p.monthIndex !== viewMonth) return false;
      }
      if (!q) return true;
      return (
        item.event.title.toLowerCase().includes(q) ||
        item.event.shortDescription.toLowerCase().includes(q) ||
        item.event.venue.toLowerCase().includes(q) ||
        (item.organizer?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [
    allViews,
    externalOnly,
    openOnly,
    category,
    selectedDate,
    allDates,
    viewYear,
    viewMonth,
    query,
  ]);

  const safeIndex = filtered.length > 0 ? activeIndex % filtered.length : 0;
  const featured = filtered[safeIndex] ?? null;

  const todayKey = useMemo(() => {
    const now = new Date();
    return toIsoKey(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysCount = new Date(viewYear, viewMonth + 1, 0).getDate();
    const totalCells = Math.ceil((firstDay + daysCount) / 7) * 7;
    return Array.from({ length: totalCells }, (_, idx) => {
      const dateObj = new Date(viewYear, viewMonth, idx - firstDay + 1);
      const y = dateObj.getFullYear();
      const m = dateObj.getMonth();
      const d = dateObj.getDate();
      const iso = toIsoKey(y, m, d);
      return {
        iso,
        day: d,
        year: y,
        month: m,
        inMonth: y === viewYear && m === viewMonth,
        hasEvents: eventDatesSet.has(iso),
        isToday: iso === todayKey,
      };
    });
  }, [viewYear, viewMonth, eventDatesSet, todayKey]);

  const hasActiveFilters =
    Boolean(selectedDate) ||
    !allDates ||
    category !== 'All' ||
    Boolean(query.trim()) ||
    openOnly ||
    !externalOnly;

  const resetAll = () => {
    setSelectedDate(null);
    setAllDates(true);
    setCategory('All');
    setQuery('');
    setOpenOnly(false);
    setExternalOnly(true);
    setActiveIndex(0);
  };

  const shiftMonth = (delta: 1 | -1) => {
    setMonthDir(delta);
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDate(null);
    setAllDates(false);
    setActiveIndex(0);
  };

  return (
    <div className="min-h-[calc(100vh-6.75rem)] bg-white text-[#101116]">
      <div className="mx-auto max-w-[1440px] px-5 pt-10 pb-20 sm:px-8 lg:px-12 lg:pt-14 lg:pb-24">
        {/* Live Editorial Serif Header (matching deployed /events) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={REVEAL_TRANSITION}
          className="max-w-2xl"
        >
          <p className="text-[13px] font-medium text-[#922E32]">
            Campus Calendar
          </p>
          <h1
            className="mt-3 text-[2.25rem] leading-[1.08] font-normal tracking-[-0.025em] text-[#101116] sm:text-[3rem] lg:text-[3.25rem]"
            style={{
              fontFamily: 'var(--font-newsreader)',
              fontOpticalSizing: 'auto',
            }}
          >
            What&rsquo;s on at NIT Rourkela.
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#4B5563]">
            Workshops, build sprints, acoustic nights, and inter-hall fixtures
            across recognized campus societies. Select a date on the calendar or
            search by club and venue.
          </p>
        </motion.div>

        {/* 12-Column Interactive Calendar + Featured Carousel Split */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left 4-Column Calendar & Filters */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
            {/* Monthly Calendar Widget (exact live styling) */}
            <div className="rounded-2xl bg-[#F7F5F0] p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2
                    className="text-xl leading-tight font-normal tracking-[-0.015em] text-[#101116]"
                    style={{
                      fontFamily: 'var(--font-newsreader)',
                      fontOpticalSizing: 'auto',
                    }}
                  >
                    {MONTHS[viewMonth]} {viewYear}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6B7280]">
                    Select a marked date to filter the schedule
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    aria-label="Previous month"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#101116]/12 bg-white text-[#101116] transition-colors hover:border-[#101116] hover:bg-[#101116] hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    aria-label="Next month"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#101116]/12 bg-white text-[#101116] transition-colors hover:border-[#101116] hover:bg-[#101116] hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-7 text-center text-[11px] font-medium text-[#6B7280]">
                {WEEKDAYS.map((wd, i) => (
                  <div key={`${wd}-${i}`} className="pb-2">
                    {wd}
                  </div>
                ))}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${viewYear}-${viewMonth}`}
                  initial={{ opacity: 0, x: monthDir * 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: monthDir * -12 }}
                  transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                  className="grid grid-cols-7 gap-y-1 text-center"
                >
                  {calendarCells.map((cell) => {
                    const isSelected = selectedDate === cell.iso;
                    return (
                      <div
                        key={cell.iso}
                        className="flex items-center justify-center"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (!cell.inMonth) {
                              setViewYear(cell.year);
                              setViewMonth(cell.month);
                            }
                            setAllDates(false);
                            setActiveIndex(0);
                            setSelectedDate((prev) =>
                              prev === cell.iso ? null : cell.iso
                            );
                          }}
                          className={`relative flex h-9 w-9 cursor-pointer flex-col items-center justify-center rounded-full text-xs tabular-nums transition-colors ${
                            isSelected
                              ? 'bg-[#922E32] font-semibold text-white'
                              : cell.isToday
                              ? 'bg-[#101116] font-semibold text-white'
                              : cell.inMonth
                              ? cell.hasEvents
                                ? 'font-semibold text-[#101116] hover:bg-white'
                                : 'text-[#6B7280] hover:bg-white/70'
                              : 'text-[#9CA3AF]/60 hover:bg-white/50'
                          }`}
                        >
                          <span>{cell.day}</span>
                          {cell.hasEvents && (
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 h-1 w-1 rounded-full ${
                                isSelected || cell.isToday
                                  ? 'bg-white'
                                  : 'bg-[#922E32]'
                              }`}
                            />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>

              <div className="mt-4 flex items-center justify-between border-t border-[#101116]/10 pt-3.5 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#6B7280]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#922E32]" />
                  <span>Scheduled event</span>
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate(null);
                      setAllDates(false);
                      setActiveIndex(0);
                    }}
                    className={`cursor-pointer transition-colors ${
                      !allDates && !selectedDate
                        ? 'font-semibold text-[#922E32]'
                        : 'text-[#6B7280] hover:text-[#101116]'
                    }`}
                  >
                    {MONTHS[viewMonth].slice(0, 3)}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate(null);
                      setAllDates(true);
                      setActiveIndex(0);
                    }}
                    className={`cursor-pointer transition-colors ${
                      allDates && !selectedDate
                        ? 'font-semibold text-[#922E32]'
                        : 'text-[#6B7280] hover:text-[#101116]'
                    }`}
                  >
                    All dates
                  </button>
                </div>
              </div>
            </div>

            {/* Search & Filters */}
            <div className="space-y-3.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Search events, clubs, or venues..."
                  aria-label="Search campus events"
                  className="h-10 w-full rounded-xl border border-[#101116]/14 bg-white pr-9 pl-10 text-sm text-[#101116] placeholder-[#9CA3AF] transition-colors focus:border-[#101116]/45 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear event search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#6B7280] hover:bg-[#101116]/6 hover:text-[#101116]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCategory(cat);
                        setActiveIndex(0);
                      }}
                      className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#101116] bg-[#101116] text-white'
                          : 'border-[#101116]/12 bg-white text-[#4B5563] hover:border-[#101116]/35 hover:text-[#101116]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 pt-0.5 text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-[#4B5563] hover:text-[#101116]">
                  <input
                    type="checkbox"
                    checked={externalOnly}
                    onChange={(e) => {
                      setExternalOnly(e.target.checked);
                      setActiveIndex(0);
                    }}
                    className="h-3.5 w-3.5 cursor-pointer accent-[#922E32]"
                  />
                  <span>External-eligible events only</span>
                </label>
                <div className="flex items-center justify-between">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[#4B5563] hover:text-[#101116]">
                    <input
                      type="checkbox"
                      checked={openOnly}
                      onChange={(e) => {
                        setOpenOnly(e.target.checked);
                        setActiveIndex(0);
                      }}
                      className="h-3.5 w-3.5 cursor-pointer accent-[#922E32]"
                    />
                    <span>Open registration only</span>
                  </label>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetAll}
                      className="cursor-pointer font-medium text-[#922E32] hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>
          </aside>

          {/* Right 8-Column Dark Featured Event Carousel + Schedule Rows */}
          <div className="min-w-0 lg:col-span-8">
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-[#101116]/10 bg-[#F7F5F0] px-6 py-16 text-center">
                <p
                  className="text-xl font-normal text-[#101116]"
                  style={{ fontFamily: 'var(--font-newsreader)' }}
                >
                  No events scheduled for this selection.
                </p>
                <p className="mt-2 text-sm text-[#6B7280]">
                  Pick a dotted day on the calendar or switch back to all
                  scheduled campus dates.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-5 cursor-pointer rounded-full bg-[#101116] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#922E32]"
                >
                  View eligible campus events
                </button>
              </div>
            ) : (
              <div>
                {/* Dark Obsidian Featured Event Carousel */}
                {featured && (
                  <div className="overflow-hidden rounded-2xl bg-[#101116] text-white">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={featured.event.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                        className="grid grid-cols-1 sm:grid-cols-12"
                      >
                        <div className="relative aspect-[16/10] bg-[#181A22] sm:col-span-6 sm:aspect-auto sm:min-h-[300px]">
                          <img
                            src={featured.event.poster}
                            alt={featured.event.title}
                            className="h-full w-full object-cover object-center"
                          />
                        </div>

                        <div className="flex flex-col justify-between p-6 sm:col-span-6 sm:p-7">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="truncate font-medium text-[#E08A8E]">
                                {featured.organizer?.name ??
                                  featured.event.category}
                              </span>
                              {filtered.length > 1 && (
                                <div className="flex shrink-0 items-center gap-1.5">
                                  <span className="text-white/50 tabular-nums">
                                    {safeIndex + 1}/{filtered.length}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setActiveIndex(
                                        (safeIndex - 1 + filtered.length) %
                                          filtered.length
                                      )
                                    }
                                    aria-label="Previous featured event"
                                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white hover:text-white"
                                  >
                                    <ChevronLeft className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setActiveIndex(
                                        (safeIndex + 1) % filtered.length
                                      )
                                    }
                                    aria-label="Next featured event"
                                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white hover:text-white"
                                  >
                                    <ChevronRight className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                            </div>

                            <h3
                              className="mt-3 text-2xl leading-[1.18] font-normal tracking-[-0.015em] text-white"
                              style={{
                                fontFamily: 'var(--font-newsreader)',
                                fontOpticalSizing: 'auto',
                              }}
                            >
                              {featured.event.title}
                            </h3>
                            <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-relaxed text-white/75">
                              {featured.event.shortDescription}
                            </p>

                            <div className="mt-4 space-y-1 text-xs text-white/80">
                              <p className="flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-[#E08A8E]" />
                                <span>
                                  {formatIsoDate(featured.event.date)} ·{' '}
                                  {featured.event.time}
                                </span>
                              </p>
                              <p className="flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-[#E08A8E]" />
                                <span>{featured.event.venue}</span>
                              </p>
                            </div>
                          </div>

                          <div className="mt-6 flex flex-wrap items-center gap-3">
                            {featured.registration ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setDialogItem(featured);
                                  setOpenRegister(false);
                                }}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#101116] transition-colors hover:bg-[#F3F4F6]"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#922E32]" />
                                <span>
                                  {getRegistrationStatusLabel(
                                    featured.registration.status
                                  )}
                                </span>
                              </button>
                            ) : featured.canRegister ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setDialogItem(featured);
                                  setOpenRegister(true);
                                }}
                                className="group inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#922E32] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#B83B3B]"
                              >
                                <span>Register now</span>
                                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                              </button>
                            ) : !featured.isExternalEligible ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs font-medium text-white/65">
                                <Lock className="h-3 w-3" />
                                <span>NITR students only</span>
                              </span>
                            ) : (
                              <span className="rounded-full border border-white/15 px-3.5 py-2 text-xs font-medium text-white/55">
                                Registration closed
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setDialogItem(featured);
                                setOpenRegister(false);
                              }}
                              className="cursor-pointer text-xs font-medium text-white/80 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
                            >
                              Full schedule
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                )}

                {/* Chronological Schedule Rows (hover updates Featured Carousel!) */}
                <div className="mt-8">
                  <div className="flex items-baseline justify-between border-b border-[#101116]/12 pb-3">
                    <h4 className="text-sm font-semibold text-[#101116]">
                      {selectedDate
                        ? `Schedule for ${formatIsoDate(selectedDate)}`
                        : allDates
                        ? 'Upcoming & Scheduled Sessions'
                        : `${MONTHS[viewMonth]} ${viewYear} Schedule`}
                    </h4>
                    <span className="text-xs text-[#6B7280] tabular-nums">
                      {filtered.length} event{filtered.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="divide-y divide-[#101116]/10">
                    {filtered.map((item, idx) => {
                      const parts = parseDateParts(item.event.date);
                      const isFeatured = featured?.event.id === item.event.id;

                      return (
                        <article
                          key={item.event.id}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`group -mx-3 grid grid-cols-12 items-center gap-3 rounded-xl px-3 py-4 transition-colors sm:gap-4 ${
                            isFeatured ? 'bg-[#FAF9F6]' : 'hover:bg-[#FAF9F6]'
                          }`}
                        >
                          <div className="col-span-3 sm:col-span-2">
                            <p className="text-[11px] font-medium text-[#6B7280]">
                              {parts.weekday}
                            </p>
                            <p
                              className="text-xl leading-none font-normal text-[#101116]"
                              style={{ fontFamily: 'var(--font-newsreader)' }}
                            >
                              {parts.day}{' '}
                              <span className="font-sans text-xs font-medium text-[#6B7280]">
                                {parts.month}
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setDialogItem(item);
                              setOpenRegister(false);
                            }}
                            className="col-span-9 flex min-w-0 cursor-pointer items-center gap-3.5 text-left sm:col-span-7"
                          >
                            <img
                              src={item.event.poster}
                              alt={item.event.title}
                              loading="lazy"
                              className="hidden h-14 w-20 shrink-0 rounded-lg object-cover sm:block"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-[#922E32]">
                                {item.organizer?.name ?? item.event.category}
                                <span className="text-[#9CA3AF]">
                                  {' '}
                                  · {item.event.category}
                                </span>
                              </p>
                              <h5 className="mt-0.5 truncate text-[15px] font-semibold text-[#101116] transition-colors group-hover:text-[#922E32]">
                                {item.event.title}
                              </h5>
                              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#6B7280]">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {item.event.time}
                                </span>
                                <span>·</span>
                                <span className="truncate">
                                  {item.event.venue}
                                </span>
                              </p>
                            </div>
                          </button>

                          <div className="col-span-12 flex items-center justify-end gap-2 sm:col-span-3">
                            {item.registration ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setDialogItem(item);
                                  setOpenRegister(false);
                                }}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#101116] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#922E32]"
                              >
                                <CheckCircle2 className="h-3 w-3 text-[#E08A8E]" />
                                <span>
                                  {getRegistrationStatusLabel(
                                    item.registration.status
                                  )}
                                </span>
                              </button>
                            ) : item.canRegister ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setDialogItem(item);
                                  setOpenRegister(true);
                                }}
                                className="cursor-pointer rounded-full border border-[#101116]/18 bg-white px-4 py-1.5 text-xs font-medium text-[#101116] transition-colors hover:border-[#922E32] hover:bg-[#922E32] hover:text-white"
                              >
                                Register
                              </button>
                            ) : !item.isExternalEligible ? (
                              <span className="inline-flex items-center gap-1 text-xs text-[#9CA3AF]">
                                <Lock className="h-3 w-3" />
                                <span>NITR Only</span>
                              </span>
                            ) : (
                              <span className="text-xs text-[#9CA3AF]">
                                {item.lifecycle === 'Completed'
                                  ? 'Past'
                                  : 'Closed'}
                              </span>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ExternalEventDialog
        item={dialogItem}
        open={Boolean(dialogItem)}
        onOpenChange={(open) => {
          if (!open) setDialogItem(null);
        }}
        defaultShowForm={openRegister}
      />
    </div>
  );
}
