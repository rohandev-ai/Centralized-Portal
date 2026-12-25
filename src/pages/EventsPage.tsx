import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, Clock, MapPin, Search, X } from 'lucide-react';
import { AppNavbar } from '../components/AppNavbar';
import { EventModals } from '../components/EventModals';
import { Footer } from '../components/Footer';
import { REVEAL_TRANSITION } from '../components/motion';
import { StatusBadge } from '../components/StatusBadge';
import { usePlatform } from '../context/PlatformContext';
import type { PlatformEvent, SocietyCategory } from '../types/platform';
import { formatIsoDate, getEventLifecycle } from '../utils/permissions';

const LIFECYCLES = ['All', 'Upcoming', 'Ongoing', 'Completed'] as const;
const CATEGORIES: Array<'All' | SocietyCategory> = [
  'All',
  'Technical',
  'Cultural',
  'Literary',
  'Sports',
  'Entrepreneurship',
  'Social Outreach',
  'Arts and Photography',
];

export function EventsPage() {
  const { state, currentUser } = usePlatform();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [lifecycle, setLifecycle] = useState<(typeof LIFECYCLES)[number]>('Upcoming');
  const [category, setCategory] = useState<'All' | SocietyCategory>('All');
  const [clubFilter, setClubFilter] = useState<string>('ALL');
  const [query, setQuery] = useState('');

  const [detailEvent, setDetailEvent] = useState<PlatformEvent | null>(null);
  const [registerEvent, setRegisterEvent] = useState<PlatformEvent | null>(null);

  // Auto-open registration modal after login redirect (?register=eventId)
  useEffect(() => {
    const regId = searchParams.get('register');
    if (regId && currentUser) {
      const target = state.events.find((e) => e.id === regId);
      if (target) {
        setRegisterEvent(target);
        setSearchParams({}, { replace: true });
      }
    }
  }, [searchParams, currentUser, state.events, setSearchParams]);

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.events
      .filter((ev) => !ev.archived)
      .filter((ev) => {
        const lc = getEventLifecycle(ev);
        if (lifecycle !== 'All' && lc !== lifecycle) return false;
        if (category !== 'All' && ev.category !== category) return false;
        if (clubFilter !== 'ALL' && ev.clubId !== clubFilter) return false;
        if (!q) return true;
        const clubName = state.clubs.find((c) => c.id === ev.clubId)?.name ?? '';
        return (
          ev.title.toLowerCase().includes(q) ||
          clubName.toLowerCase().includes(q) ||
          ev.venue.toLowerCase().includes(q) ||
          ev.shortDescription.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        lifecycle === 'Completed'
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date)
      );
  }, [state.events, state.clubs, lifecycle, category, clubFilter, query]);

  const handleRegisterClick = (ev: PlatformEvent) => {
    if (!currentUser) {
      navigate(`/login?redirect=${encodeURIComponent(`/events?register=${ev.id}`)}`);
      return;
    }
    setRegisterEvent(ev);
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#101116]">
      <AppNavbar />

      <section className="relative overflow-hidden bg-[#101116] pt-28 pb-14 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(circle at 85% 20%, rgba(146, 46, 50, 0.45), transparent 52%)',
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={REVEAL_TRANSITION}
          className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12"
        >
          <div className="flex items-center gap-3">
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              style={{ originX: 0 }}
              className="h-[2px] w-7 bg-[#B83B3B]"
            />
            <span className="text-[11px] font-semibold tracking-[0.22em] text-[#9CA3AF] uppercase">
              NIT Rourkela · Centralized Event Calendar
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">
            Campus Events &amp; Workshops
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            Chronologically sorted workshops, hackathons, cultural recitals, and pitch days across
            all societies — register once and track status updates live.
          </p>
        </motion.div>
      </section>

      <main className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
        {/* Filters */}
        <div className="border border-[#101116]/12 bg-white p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="inline-flex border border-[#101116]/15 bg-[#F3F4F6] p-1">
              {LIFECYCLES.map((lc) => (
                <button
                  key={lc}
                  type="button"
                  onClick={() => setLifecycle(lc)}
                  className={`cursor-pointer px-3.5 py-1.5 text-xs font-semibold tracking-[0.1em] uppercase transition-colors ${
                    lifecycle === lc
                      ? 'bg-[#101116] text-white'
                      : 'text-[#4B5563] hover:text-[#101116]'
                  }`}
                >
                  {lc}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                value={clubFilter}
                onChange={(e) => setClubFilter(e.target.value)}
                aria-label="Filter events by club"
                className="cursor-pointer border border-[#101116]/18 bg-white px-3 py-2.5 text-xs font-medium text-[#101116] focus:border-[#922E32] focus:outline-none"
              >
                <option value="ALL">All Organizing Clubs</option>
                {[...state.clubs]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search events, venues..."
                  aria-label="Search events"
                  className="w-full border border-[#101116]/18 bg-[#F3F4F6]/60 py-2.5 pr-9 pl-10 text-sm text-[#101116] placeholder-[#6B7280] focus:border-[#922E32] focus:bg-white focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear event search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#6B7280]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-[#101116]/10 pt-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? 'border-[#922E32] bg-[#922E32] text-white'
                    : 'border-[#101116]/15 bg-white text-[#374151] hover:border-[#101116]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Event Cards */}
        {filteredEvents.length === 0 ? (
          <div className="mt-8 border border-dashed border-[#101116]/20 bg-white px-6 py-16 text-center">
            <p className="text-base font-medium text-[#101116]">No events match these filters.</p>
            <button
              type="button"
              onClick={() => {
                setLifecycle('All');
                setCategory('All');
                setClubFilter('ALL');
                setQuery('');
              }}
              className="mt-4 cursor-pointer bg-[#101116] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-white uppercase"
            >
              Show All Events
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((ev) => {
              const club = state.clubs.find((c) => c.id === ev.clubId);
              const lc = getEventLifecycle(ev);
              const myReg = currentUser
                ? state.eventRegistrations.find(
                    (r) =>
                      r.eventId === ev.id &&
                      r.userId === currentUser.id &&
                      r.status !== 'Cancelled'
                  )
                : null;
              const regCount = state.eventRegistrations.filter(
                (r) => r.eventId === ev.id && r.status !== 'Cancelled'
              ).length;

              return (
                <article
                  key={ev.id}
                  className="group flex flex-col overflow-hidden border border-[#101116]/12 bg-white transition-all hover:border-[#922E32]/60 hover:shadow-lg hover:shadow-black/5"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#101116]">
                    <img
                      src={ev.poster}
                      alt={ev.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101116]/80 via-transparent to-transparent" />
                    <div className="absolute top-3 right-3 left-3 flex items-center justify-between">
                      <span className="bg-[#101116]/80 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-white uppercase">
                        {ev.category}
                      </span>
                      <StatusBadge value={lc} />
                    </div>
                    <div className="absolute bottom-3 left-3.5 flex items-center gap-1.5 text-xs font-medium text-white">
                      <Calendar className="h-3.5 w-3.5 text-[#B83B3B]" />
                      <span>{formatIsoDate(ev.date)}</span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#922E32] uppercase">
                        {club?.name ?? 'Campus Club'}
                      </p>
                      <h2 className="mt-1.5 text-lg font-semibold leading-snug text-[#101116]">
                        {ev.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                        {ev.shortDescription}
                      </p>

                      <dl className="mt-4 space-y-1.5 border-t border-[#101116]/10 pt-3.5 text-xs text-[#374151]">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-[#922E32]" />
                          <span>{ev.time}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-[#922E32]" />
                          <span>{ev.venue}</span>
                        </div>
                        <div className="flex items-center justify-between bg-[#F3F4F6] px-3 py-1.5 text-[11px]">
                          <span className="text-[#4B5563]">
                            Deadline: <strong>{formatIsoDate(ev.registrationDeadline)}</strong>
                          </span>
                          <span className="font-medium text-[#101116]">
                            {regCount} registered
                          </span>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setDetailEvent(ev)}
                        className="cursor-pointer border border-[#101116]/25 px-3 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#101116] uppercase transition-colors hover:border-[#101116] hover:bg-[#F3F4F6]"
                      >
                        View Details
                      </button>

                      {myReg ? (
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              currentUser?.platformRole === 'external'
                                ? '/external/registrations'
                                : '/student/registrations'
                            )
                          }
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 bg-[#101116] px-3 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-white uppercase"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          <span>{myReg.status}</span>
                        </button>
                      ) : ev.registrationOpen && lc !== 'Completed' ? (
                        <button
                          type="button"
                          onClick={() => handleRegisterClick(ev)}
                          className="cursor-pointer bg-[#922E32] px-3 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
                        >
                          Register Now
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="cursor-not-allowed bg-[#E5E7EB] px-3 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase"
                        >
                          Closed
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />

      <EventModals
        detailEvent={detailEvent}
        registerEvent={registerEvent}
        onCloseDetail={() => setDetailEvent(null)}
        onCloseRegister={() => setRegisterEvent(null)}
        onOpenRegister={(ev) => setRegisterEvent(ev)}
      />
    </div>
  );
}
