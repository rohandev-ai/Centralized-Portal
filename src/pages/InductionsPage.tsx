import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarClock, GraduationCap, Search, X } from 'lucide-react';
import { AppNavbar } from '../components/AppNavbar';
import { ClubEmblem } from '../components/ClubEmblem';
import { Footer } from '../components/Footer';
import { InductionApplyModal } from '../components/InductionApplyModal';
import { REVEAL_TRANSITION } from '../components/motion';
import { DarkStatusBadge } from '../components/StatusBadge';
import { usePlatform } from '../context/PlatformContext';
import type { Club, InductionCampaign, InductionOpenStatus, SocietyCategory } from '../types/platform';
import { formatIsoDate, getUserClubRole } from '../utils/permissions';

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

export function InductionsPage() {
  const { state, currentUser } = usePlatform();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [statusFilter, setStatusFilter] = useState<'ALL' | InductionOpenStatus>('ALL');
  const [category, setCategory] = useState<'All' | SocietyCategory>('All');
  const [query, setQuery] = useState('');
  const [applyTarget, setApplyTarget] = useState<{
    club: Club;
    induction: InductionCampaign;
  } | null>(null);

  // Resume application modal automatically after login redirect (?apply=inductionId)
  useEffect(() => {
    const applyId = searchParams.get('apply');
    if (applyId && currentUser) {
      const ind = state.inductions.find((i) => i.id === applyId);
      const club = ind ? state.clubs.find((c) => c.id === ind.clubId) : undefined;
      if (ind && club) {
        setApplyTarget({ club, induction: ind });
        setSearchParams({}, { replace: true });
      }
    }
  }, [searchParams, currentUser, state.inductions, state.clubs, setSearchParams]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.inductions
      .filter((induction) => !induction.archived)
      .map((induction) => ({
        induction,
        club: state.clubs.find((c) => c.id === induction.clubId),
      }))
      .filter((pair): pair is { induction: InductionCampaign; club: Club } =>
        Boolean(pair.club && pair.club.isVisible)
      )
      .filter(({ induction, club }) => {
        if (statusFilter !== 'ALL' && club.inductionStatus !== statusFilter) return false;
        if (category !== 'All' && club.category !== category) return false;
        if (!q) return true;
        return (
          club.name.toLowerCase().includes(q) ||
          induction.intro.toLowerCase().includes(q) ||
          club.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.club.inductionStatus !== b.club.inductionStatus) {
          return a.club.inductionStatus === 'OPEN' ? -1 : 1;
        }
        return a.induction.deadline.localeCompare(b.induction.deadline);
      });
  }, [state.inductions, state.clubs, statusFilter, category, query]);

  const handleApplyClick = (club: Club, induction: InductionCampaign) => {
    if (club.inductionStatus !== 'OPEN') return;
    if (!currentUser) {
      navigate(`/login?redirect=${encodeURIComponent(`/inductions?apply=${induction.id}`)}`);
      return;
    }
    setApplyTarget({ club, induction });
  };

  return (
    <div className="min-h-screen bg-[#101116] text-white">
      <AppNavbar />

      <section className="relative overflow-hidden border-b border-white/10 bg-[#101116] pt-28 pb-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(circle at 85% 20%, rgba(184, 59, 59, 0.42), transparent 52%)',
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
            <span className="text-[11px] font-semibold tracking-[0.22em] text-[#B83B3B] uppercase">
              NIT Rourkela · Centralized Club Inductions
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">
            Find Your People. Join Your Community.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            Every open and closed club recruitment cycle in one transparent timeline—sorted by
            nearest application deadline with zero scattered Google Forms.
          </p>
        </motion.div>
      </section>

      <main className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
        {/* Filter Controls */}
        <div className="border border-white/12 bg-[#161820] p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {(['ALL', 'OPEN', 'CLOSED'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`cursor-pointer border px-3.5 py-2 text-xs font-semibold tracking-[0.12em] uppercase transition-colors ${
                    statusFilter === st
                      ? 'border-[#B83B3B] bg-[#922E32] text-white'
                      : 'border-white/15 bg-[#101116] text-white/75 hover:border-white/40'
                  }`}
                >
                  {st === 'ALL' ? 'All Cycles' : `Status: ${st}`}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search clubs or inductions..."
                aria-label="Search inductions"
                className="w-full border border-white/15 bg-[#101116] py-2.5 pr-9 pl-10 text-sm text-white placeholder-[#9CA3AF] focus:border-[#B83B3B] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#9CA3AF]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? 'border-white bg-white text-[#101116]'
                    : 'border-white/14 bg-[#101116] text-white/75 hover:border-white/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Induction Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {items.map(({ club, induction }) => {
            const isOpen = club.inductionStatus === 'OPEN';
            const memberRole = getUserClubRole(currentUser, club.id, state.memberships);
            const myApp = currentUser
              ? state.applications.find(
                  (a) => a.userId === currentUser.id && a.clubId === club.id
                )
              : null;

            return (
              <article
                key={induction.id}
                className="flex flex-col overflow-hidden border border-white/12 bg-[#161820] transition-colors hover:border-[#922E32]"
              >
                <div className="relative h-44 overflow-hidden bg-[#101116]">
                  <img
                    src={induction.banner}
                    alt={club.name}
                    className={`h-full w-full object-cover ${!isOpen ? 'grayscale-[45%] opacity-75' : ''}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#161820] via-[#101116]/45 to-transparent" />
                  <div className="absolute top-3.5 right-4 left-4 flex items-center justify-between">
                    <span className="bg-[#101116]/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-white/90 uppercase">
                      {club.category}
                    </span>
                    <DarkStatusBadge value={club.inductionStatus} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start gap-3.5">
                      <ClubEmblem kind={club.emblem} monogram={club.monogram} variant="dark" />
                      <div>
                        <h2 className="text-lg font-semibold text-white">{club.name}</h2>
                        <p className="text-xs text-[#9CA3AF]">{induction.title}</p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-white/85">
                      {induction.intro}
                    </p>

                    <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 text-xs sm:grid-cols-3">
                      <div>
                        <dt className="text-[10px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
                          Opening Date
                        </dt>
                        <dd className="mt-1 font-medium text-white">
                          {formatIsoDate(induction.openingDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="flex items-center gap-1 text-[10px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
                          <CalendarClock className="h-3 w-3 text-[#B83B3B]" />
                          <span>Deadline</span>
                        </dt>
                        <dd className="mt-1 font-semibold text-white">
                          {formatIsoDate(induction.deadline)}
                        </dd>
                      </div>
                      <div>
                        <dt className="flex items-center gap-1 text-[10px] font-semibold tracking-[0.14em] text-[#9CA3AF] uppercase">
                          <GraduationCap className="h-3 w-3 text-[#B83B3B]" />
                          <span>Eligibility</span>
                        </dt>
                        <dd className="mt-1 text-white/85">{induction.eligibility}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                    {memberRole ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/member/clubs/${club.id}`)}
                        className="w-full cursor-pointer border border-white/30 bg-white/10 py-2.5 text-xs font-semibold tracking-[0.15em] text-white uppercase hover:bg-white hover:text-[#101116]"
                      >
                        Already a Member — Open Workspace
                      </button>
                    ) : myApp ? (
                      <button
                        type="button"
                        onClick={() => navigate('/student/applications')}
                        className="w-full cursor-pointer border border-emerald-400/40 bg-emerald-500/15 py-2.5 text-xs font-semibold tracking-[0.15em] text-emerald-300 uppercase"
                      >
                        Applied · Status: {myApp.status} (Track Application)
                      </button>
                    ) : isOpen ? (
                      <button
                        type="button"
                        onClick={() => handleApplyClick(club, induction)}
                        className="w-full cursor-pointer bg-[#922E32] py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#B83B3B]"
                      >
                        Apply Now
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="w-full cursor-not-allowed border border-white/12 bg-white/5 py-3 text-xs font-semibold tracking-[0.16em] text-[#6B7280] uppercase"
                      >
                        Applications Closed
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <Footer />

      <InductionApplyModal
        open={Boolean(applyTarget)}
        onClose={() => setApplyTarget(null)}
        club={applyTarget?.club ?? null}
        induction={applyTarget?.induction ?? null}
      />
    </div>
  );
}
