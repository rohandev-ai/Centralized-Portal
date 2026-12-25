import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Calendar,
  CalendarClock,
  Clock,
  MapPin,
  Megaphone,
} from 'lucide-react';
import { AboutSection } from '../components/AboutSection';
import { AppNavbar } from '../components/AppNavbar';
import { ClubEmblem } from '../components/ClubEmblem';
import { ClubFinderDirectory } from '../components/ClubFinderDirectory';
import { EventModals } from '../components/EventModals';
import { Footer } from '../components/Footer';
import { GallerySection } from '../components/GallerySection';
import { HeroSection } from '../components/HeroSection';
import { InductionApplyModal } from '../components/InductionApplyModal';
import type { SocietyHighlight } from '../components/SocietySpotlightDeck';
import { DarkStatusBadge, StatusBadge } from '../components/StatusBadge';
import {
  EASE_EDITORIAL,
  REVEAL_TRANSITION,
  SECTION_VIEWPORT,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../components/motion';
import { usePlatform } from '../context/PlatformContext';
import type { Club, InductionCampaign, PlatformEvent, SocietyCategory } from '../types/platform';
import { formatIsoDate, formatTimeAgo, getEventLifecycle } from '../utils/permissions';

export function LandingPage() {
  const { state, currentUser } = usePlatform();
  const navigate = useNavigate();

  const [detailEvent, setDetailEvent] = useState<PlatformEvent | null>(null);
  const [registerEvent, setRegisterEvent] = useState<PlatformEvent | null>(null);
  const [applyTarget, setApplyTarget] = useState<{
    club: Club;
    induction: InductionCampaign;
  } | null>(null);
  const [clubPreset, setClubPreset] = useState<{
    category: 'All' | SocietyCategory;
    interest?: string;
    nonce: number;
  } | null>(null);

  const visibleClubCount = useMemo(
    () => state.clubs.filter((c) => c.isVisible).length,
    [state.clubs]
  );

  const upcomingEvents = useMemo(
    () =>
      state.events
        .filter((e) => !e.archived && getEventLifecycle(e) !== 'Completed')
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 3),
    [state.events]
  );

  const [leadEvent, ...secondaryEvents] = upcomingEvents;

  const liveInductions = useMemo(
    () =>
      state.inductions
        .filter((induction) => !induction.archived)
        .map((induction) => ({
          induction,
          club: state.clubs.find((c) => c.id === induction.clubId),
        }))
        .filter((pair): pair is { induction: InductionCampaign; club: Club } =>
          Boolean(pair.club && pair.club.isVisible)
        )
        .sort((a, b) => {
          if (a.club.inductionStatus !== b.club.inductionStatus) {
            return a.club.inductionStatus === 'OPEN' ? -1 : 1;
          }
          return a.induction.deadline.localeCompare(b.induction.deadline);
        })
        .slice(0, 4),
    [state.inductions, state.clubs]
  );

  const publicAnnouncements = useMemo(
    () => state.announcements.filter((a) => a.audience === 'Public' && !a.archived).slice(0, 3),
    [state.announcements]
  );

  const handleApplyClick = (club: Club, induction: InductionCampaign) => {
    if (club.inductionStatus !== 'OPEN') return;
    if (!currentUser) {
      navigate(`/login?redirect=${encodeURIComponent(`/inductions?apply=${induction.id}`)}`);
      return;
    }
    setApplyTarget({ club, induction });
  };

  const handleHeroSocietySelect = (society: SocietyHighlight) => {
    setClubPreset({
      category: society.filterCategory,
      interest: society.filterInterest,
      nonce: Date.now(),
    });
    document.getElementById('clubs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleEventRegisterClick = (ev: PlatformEvent) => {
    if (!currentUser) {
      navigate(`/login?redirect=${encodeURIComponent(`/events?register=${ev.id}`)}`);
      return;
    }
    setRegisterEvent(ev);
  };

  return (
    <div className="min-h-screen bg-[#0D0F14] text-white">
      <AppNavbar />

      <main>
        {/* 1. Original NIT Rourkela Main Building Hero + 4-Society Interactive Showcase */}
        <HeroSection onSelectSociety={handleHeroSocietySelect} />

        {/* 2. Redesigned Swiss Editorial About Split */}
        <AboutSection />

        {/* 3. Unified Clubs & Societies Finder — Smart Interest & Category Filters */}
        <section id="clubs" className="border-t border-[#101116]/10 bg-[#F4F3EF] text-[#101116]">
          <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SECTION_VIEWPORT}
              transition={REVEAL_TRANSITION}
              className="flex flex-col justify-between gap-6 border-b border-[#101116]/12 pb-8 md:flex-row md:items-end"
            >
              <div className="max-w-2xl">
                <div className="mb-3 flex items-center gap-3">
                  <motion.span
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={SECTION_VIEWPORT}
                    transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
                    style={{ originX: 0 }}
                    className="h-[2px] w-7 bg-[#922E32]"
                  />
                  <span className="text-[11px] font-semibold tracking-[0.22em] text-[#922E32] uppercase">
                    Clubs &amp; Societies Finder
                  </span>
                </div>
                <h2 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem]">
                  Find the Best Clubs for You.
                </h2>
                <p className="mt-2.5 text-base text-[#4B5563]">
                  Pick your interests, filter by society or live induction availability, and expand
                  any club card right in place—every club presented with equal visibility.
                </p>
              </div>

              <Link
                to="/clubs"
                className="group inline-flex shrink-0 items-center gap-2 bg-[#101116] px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#922E32]"
              >
                <span>Open Full Directory ({visibleClubCount})</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SECTION_VIEWPORT}
              transition={{ ...REVEAL_TRANSITION, delay: 0.08 }}
              className="mt-10"
            >
              <ClubFinderDirectory
                defaultLimit={5}
                externalPreset={clubPreset}
                onApply={(c, ind) => setApplyTarget({ club: c, induction: ind })}
              />
            </motion.div>
          </div>
        </section>

        {/* 4. Redesigned Magazine Events Spotlight (Lead Split Card + Secondary Grid) */}
        <section id="events" className="bg-white text-[#101116]">
          <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SECTION_VIEWPORT}
              transition={REVEAL_TRANSITION}
              className="flex flex-col justify-between gap-6 border-b border-[#101116]/12 pb-8 md:flex-row md:items-end"
            >
              <div className="max-w-2xl">
                <div className="mb-3 flex items-center gap-3">
                  <motion.span
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={SECTION_VIEWPORT}
                    transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
                    style={{ originX: 0 }}
                    className="h-[2px] w-7 bg-[#922E32]"
                  />
                  <span className="text-[11px] font-semibold tracking-[0.22em] text-[#922E32] uppercase">
                    Live Campus Calendar
                  </span>
                </div>
                <h2 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem]">
                  Upcoming Events &amp; Workshops
                </h2>
                <p className="mt-2.5 text-base text-[#4B5563]">
                  Sorted chronologically across NIT Rourkela societies—inspect full schedules or
                  register in seconds.
                </p>
              </div>

              <Link
                to="/events"
                className="group inline-flex shrink-0 items-center gap-2 border border-[#101116] px-5 py-3 text-xs font-semibold tracking-[0.16em] text-[#101116] uppercase transition-colors hover:bg-[#101116] hover:text-white"
              >
                <span>View All Events ({state.events.filter((e) => !e.archived).length})</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            {/* Lead Featured Event — Editorial 12-Column Horizontal Split */}
            {leadEvent && (() => {
              const leadClub = state.clubs.find((c) => c.id === leadEvent.clubId);
              return (
                <motion.article
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={SECTION_VIEWPORT}
                  transition={REVEAL_TRANSITION}
                  className="group mt-10 grid grid-cols-1 overflow-hidden border border-[#101116]/14 bg-[#F8F7F4] transition-colors hover:border-[#922E32]/65 lg:grid-cols-12"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#101116] lg:col-span-7 lg:aspect-auto lg:h-[390px]">
                    <img
                      src={leadEvent.poster}
                      alt={leadEvent.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F14]/80 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      <span className="bg-[#922E32] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-white uppercase">
                        Next Up on Campus
                      </span>
                      <span className="bg-[#0D0F14]/80 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-white uppercase backdrop-blur-xs">
                        {leadEvent.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#922E32] uppercase">
                          {leadClub?.name ?? 'NITR Club'}
                        </p>
                        <StatusBadge value={leadEvent.registrationOpen ? 'OPEN' : 'CLOSED'} />
                      </div>

                      <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-[#101116] sm:text-[1.75rem]">
                        {leadEvent.title}
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                        {leadEvent.shortDescription}
                      </p>

                      <div className="mt-6 space-y-2 border-t border-[#101116]/10 pt-5 text-xs text-[#374151]">
                        <p className="flex items-center gap-2.5 font-medium text-[#101116]">
                          <Calendar className="h-3.5 w-3.5 text-[#922E32]" />
                          <span>{formatIsoDate(leadEvent.date)}</span>
                        </p>
                        <p className="flex items-center gap-2.5">
                          <Clock className="h-3.5 w-3.5 text-[#922E32]" />
                          <span>{leadEvent.time}</span>
                        </p>
                        <p className="flex items-center gap-2.5">
                          <MapPin className="h-3.5 w-3.5 text-[#922E32]" />
                          <span>{leadEvent.venue}</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-7 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setDetailEvent(leadEvent)}
                        className="cursor-pointer border border-[#101116]/25 bg-white py-3 text-[11px] font-semibold tracking-[0.14em] text-[#101116] uppercase transition-colors hover:border-[#101116]"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEventRegisterClick(leadEvent)}
                        className="cursor-pointer bg-[#922E32] py-3 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
                      >
                        Register Now
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })()}

            {/* Secondary Upcoming Events — Crisp 2-Column Editorial Row */}
            {secondaryEvents.length > 0 && (
              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={SECTION_VIEWPORT}
                className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2"
              >
                {secondaryEvents.map((ev) => {
                  const club = state.clubs.find((c) => c.id === ev.clubId);
                  return (
                    <motion.article
                      key={ev.id}
                      variants={STAGGER_ITEM}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                      className="group grid grid-cols-1 overflow-hidden border border-[#101116]/12 bg-white transition-colors hover:border-[#922E32]/65 hover:shadow-lg hover:shadow-black/5 sm:grid-cols-12"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#101116] sm:col-span-5 sm:aspect-auto">
                        <img
                          src={ev.poster}
                          alt={ev.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F14]/80 via-transparent to-transparent" />
                        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-[11px] font-medium text-white">
                          <Calendar className="h-3 w-3 text-[#B83B3B]" />
                          <span>{formatIsoDate(ev.date)}</span>
                        </div>
                      </div>

                      <div className="flex flex-col justify-between p-6 sm:col-span-7">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#922E32] uppercase">
                              {club?.name ?? 'NITR Club'}
                            </p>
                            <StatusBadge value={ev.registrationOpen ? 'OPEN' : 'CLOSED'} />
                          </div>
                          <h3 className="mt-1.5 text-lg font-semibold leading-snug text-[#101116] transition-colors group-hover:text-[#922E32]">
                            {ev.title}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4B5563]">
                            {ev.shortDescription}
                          </p>
                          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#374151]">
                            <MapPin className="h-3 w-3 text-[#922E32]" />
                            <span>
                              {ev.venue} · {ev.time}
                            </span>
                          </p>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setDetailEvent(ev)}
                            className="cursor-pointer border border-[#101116]/25 py-2 text-[10px] font-semibold tracking-[0.14em] text-[#101116] uppercase transition-colors hover:border-[#101116] hover:bg-[#F3F4F6]"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEventRegisterClick(ev)}
                            className="cursor-pointer bg-[#922E32] py-2 text-[10px] font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
                          >
                            Register Now
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </motion.div>
            )}
          </div>
        </section>

        {/* 5. Inductions Section — Immediately After Events with Distinct Dark Identity */}
        <section id="inductions" className="relative border-y border-white/10 bg-[#0D0F14] text-white">
          <div className="h-1 w-full bg-gradient-to-r from-[#922E32] via-[#B83B3B] to-[#0D0F14]" />
          <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SECTION_VIEWPORT}
              transition={REVEAL_TRANSITION}
              className="flex flex-col justify-between gap-6 border-b border-white/12 pb-8 md:flex-row md:items-end"
            >
              <div className="max-w-2xl">
                <div className="mb-3 flex items-center gap-3">
                  <motion.span
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={SECTION_VIEWPORT}
                    transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
                    style={{ originX: 0 }}
                    className="h-[2px] w-7 bg-[#B83B3B]"
                  />
                  <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-[#B83B3B] uppercase">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    Live Club Recruitment
                  </span>
                </div>
                <h2 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem]">
                  Find Your People. Join Your Community.
                </h2>
                <p className="mt-2.5 text-base text-[#9CA3AF]">
                  Every open and closed club induction sorted by application deadline—apply directly
                  and track your live status inside your Student Dashboard.
                </p>
              </div>

              <Link
                to="/inductions"
                className="group inline-flex shrink-0 items-center gap-2 bg-white px-6 py-3 text-xs font-semibold tracking-[0.16em] text-[#101116] uppercase transition-colors hover:bg-[#922E32] hover:text-white"
              >
                <span>View All Inductions</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <motion.div
              variants={STAGGER_CONTAINER}
              initial="hidden"
              whileInView="visible"
              viewport={SECTION_VIEWPORT}
              className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2"
            >
              {liveInductions.map(({ club, induction }) => {
                const isOpen = club.inductionStatus === 'OPEN';
                return (
                  <motion.article
                    key={induction.id}
                    variants={STAGGER_ITEM}
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                    className="group relative flex flex-col justify-between overflow-hidden border border-white/12 bg-[#141720] p-6 transition-colors duration-300 hover:border-[#922E32]"
                  >
                    <span
                      className="pointer-events-none absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#922E32] to-[#B83B3B] transition-transform duration-500 group-hover:scale-x-100"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5">
                          <ClubEmblem kind={club.emblem} monogram={club.monogram} variant="dark" />
                          <div>
                            <span className="text-[10px] font-semibold tracking-[0.16em] text-[#B83B3B] uppercase">
                              {club.category}
                            </span>
                            <h3 className="mt-1 text-lg font-semibold text-white">{club.name}</h3>
                          </div>
                        </div>
                        <DarkStatusBadge value={club.inductionStatus} />
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-white/80">
                        {induction.intro}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-6 border-t border-white/10 pt-4 text-xs text-[#9CA3AF]">
                        <span>
                          Opens:{' '}
                          <strong className="text-white">
                            {formatIsoDate(induction.openingDate)}
                          </strong>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarClock className="h-3.5 w-3.5 text-[#B83B3B]" />
                          Deadline:{' '}
                          <strong className="text-white">
                            {formatIsoDate(induction.deadline)}
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-4">
                      {isOpen ? (
                        <button
                          type="button"
                          onClick={() => handleApplyClick(club, induction)}
                          className="flex-1 cursor-pointer bg-[#922E32] py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
                        >
                          Apply Now
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="flex-1 cursor-not-allowed border border-white/12 bg-white/5 py-2.5 text-xs font-semibold tracking-[0.15em] text-[#6B7280] uppercase"
                        >
                          Induction Closed
                        </button>
                      )}
                      <Link
                        to="/clubs"
                        className="border border-white/20 px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-white/85 uppercase transition-colors hover:border-white hover:text-white"
                      >
                        Club Info
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* 6. Live Announcements & Club Achievements */}
        <section id="announcements" className="bg-white text-[#101116]">
          <div className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SECTION_VIEWPORT}
              transition={REVEAL_TRANSITION}
              className="flex flex-col justify-between gap-6 border-b border-[#101116]/12 pb-8 md:flex-row md:items-end"
            >
              <div className="max-w-2xl">
                <div className="mb-3 flex items-center gap-3">
                  <motion.span
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={SECTION_VIEWPORT}
                    transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
                    style={{ originX: 0 }}
                    className="h-[2px] w-7 bg-[#922E32]"
                  />
                  <span className="text-[11px] font-semibold tracking-[0.22em] text-[#922E32] uppercase">
                    Announcements &amp; Achievements
                  </span>
                </div>
                <h2 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem]">
                  Celebrating Our Community.
                </h2>
              </div>

              <Link
                to="/announcements"
                className="group inline-flex shrink-0 items-center gap-2 border border-[#101116] px-5 py-3 text-xs font-semibold tracking-[0.16em] text-[#101116] uppercase transition-colors hover:bg-[#101116] hover:text-white"
              >
                <span>View Full Campus Feed</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left: Official & Club Announcements */}
              <motion.div
                variants={STAGGER_CONTAINER}
                initial="hidden"
                whileInView="visible"
                viewport={SECTION_VIEWPORT}
                className="space-y-4 lg:col-span-5"
              >
                <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#6B7280] uppercase">
                  <Megaphone className="h-3.5 w-3.5 text-[#922E32]" />
                  <span>Latest Notices</span>
                </p>
                {publicAnnouncements.map((ann) => (
                  <motion.article
                    key={ann.id}
                    variants={STAGGER_ITEM}
                    whileHover={{ x: 4 }}
                    transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                    className="border border-[#101116]/12 border-l-2 border-l-[#922E32] bg-[#F8F7F4] p-5 transition-colors hover:bg-[#F4F3EF]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge value={ann.category} />
                      <span className="text-[11px] text-[#6B7280]">
                        {formatTimeAgo(ann.publishedAt)}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-base font-semibold text-[#101116]">{ann.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">{ann.content}</p>
                    <p className="mt-2.5 text-[11px] font-medium text-[#922E32]">
                      {ann.authorName}
                    </p>
                  </motion.article>
                ))}
              </motion.div>

              {/* Right: Achievements & Milestones Grid */}
              <div className="lg:col-span-7">
                <p className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#6B7280] uppercase">
                  <Award className="h-3.5 w-3.5 text-[#922E32]" />
                  <span>Club Achievements &amp; Showcases</span>
                </p>
                <motion.div
                  variants={STAGGER_CONTAINER}
                  initial="hidden"
                  whileInView="visible"
                  viewport={SECTION_VIEWPORT}
                  className="grid grid-cols-1 gap-5 sm:grid-cols-2"
                >
                  {state.achievements.slice(0, 4).map((ach) => {
                    const club = state.clubs.find((c) => c.id === ach.clubId);
                    return (
                      <motion.article
                        key={ach.id}
                        variants={STAGGER_ITEM}
                        whileHover={{ y: -4 }}
                        transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                        className="group overflow-hidden border border-[#101116]/12 bg-white transition-colors hover:border-[#922E32]/55 hover:shadow-lg hover:shadow-black/5"
                      >
                        <div className="relative aspect-[16/10] overflow-hidden bg-[#101116]">
                          <img
                            src={ach.image}
                            alt={ach.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                          />
                          <span className="absolute top-2.5 left-2.5 bg-[#922E32] px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-white uppercase">
                            {ach.category}
                          </span>
                        </div>
                        <div className="p-4">
                          <p className="text-[11px] font-semibold text-[#922E32]">
                            {club?.name ?? 'Club'} · {formatIsoDate(ach.date)}
                          </p>
                          <h3 className="mt-1 text-sm font-semibold leading-snug text-[#101116]">
                            {ach.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
                            {ach.description}
                          </p>
                        </div>
                      </motion.article>
                    );
                  })}
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Campus Gallery + Lightbox */}
        <GallerySection />
      </main>

      <Footer />

      <EventModals
        detailEvent={detailEvent}
        registerEvent={registerEvent}
        onCloseDetail={() => setDetailEvent(null)}
        onCloseRegister={() => setRegisterEvent(null)}
        onOpenRegister={(ev) => setRegisterEvent(ev)}
      />

      <InductionApplyModal
        open={Boolean(applyTarget)}
        onClose={() => setApplyTarget(null)}
        club={applyTarget?.club ?? null}
        induction={applyTarget?.induction ?? null}
      />
    </div>
  );
}
