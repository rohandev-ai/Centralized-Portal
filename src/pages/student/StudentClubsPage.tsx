import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { EASE_EDITORIAL, REVEAL_TRANSITION } from '@/components/motion';
import { usePlatform } from '@/context/PlatformContext';
import {
  getStudentClubViews,
  getStudentInductionViews,
  type InductionWindowState,
  type StudentClubView,
  type StudentInductionView,
} from '@/services/studentPortal';
import {
  SOCIETY_CATEGORIES,
  type Club,
  type SocietyCategory,
} from '@/types/platform';
import { StudentInductionDialog } from './StudentInductionDialog';
import { StudentOrbitalClubs } from './StudentOrbitalClubs';

interface InterestDef {
  id: string;
  label: string;
  keywords: string[];
  categories?: SocietyCategory[];
}

const INTERESTS: InterestDef[] = [
  {
    id: 'robotics',
    label: 'Robotics & Drones',
    keywords: [
      'robot',
      'drone',
      'uav',
      'autonomous',
      'embedded',
      'pcb',
      'mechatronics',
    ],
  },
  {
    id: 'coding',
    label: 'Coding & Open Source',
    keywords: [
      'open-source',
      'coding',
      'code',
      'algorithm',
      'hackathon',
      'systems',
      'software',
    ],
  },
  {
    id: 'web-uiux',
    label: 'Web, App & UI/UX',
    keywords: ['web', 'frontend', 'ui/ux', 'design', 'prototype', 'product'],
  },
  {
    id: 'music',
    label: 'Music & Bands',
    keywords: ['music', 'acoustic', 'classical', 'vocal', 'concert', 'recital'],
  },
  {
    id: 'photo-film',
    label: 'Photography & Film',
    keywords: ['photo', 'lens', 'visual', 'camera', 'film', 'media'],
    categories: ['Arts and Photography'],
  },
  {
    id: 'dance-drama',
    label: 'Dance & Drama',
    keywords: ['dance', 'choreography', 'stage', 'folk', 'cultural', 'drama'],
    categories: ['Cultural'],
  },
  {
    id: 'startups',
    label: 'Startups & E-Cell',
    keywords: [
      'entrepreneurship',
      'startup',
      'venture',
      'pitch',
      'founder',
      'product',
    ],
    categories: ['Entrepreneurship'],
  },
  {
    id: 'debate-writing',
    label: 'Writing & Debate',
    keywords: [
      'debate',
      'literary',
      'writing',
      'mun',
      'editorial',
      'poetry',
      'quiz',
    ],
    categories: ['Literary'],
  },
  {
    id: 'outreach',
    label: 'Social Outreach',
    keywords: [
      'outreach',
      'social',
      'mentoring',
      'teaching',
      'volunteer',
      'school',
    ],
    categories: ['Social Outreach'],
  },
];

const INITIAL_INTEREST_COUNT = 7;

function getMatchedInterests(club: Club, selectedIds: string[]): string[] {
  if (selectedIds.length === 0) return [];
  const haystack = [
    club.name,
    club.category,
    club.shortIntro,
    club.fullDescription,
    ...club.activities,
    ...club.notableEvents,
  ]
    .join(' ')
    .toLowerCase();

  const matches: string[] = [];
  for (const id of selectedIds) {
    const def = INTERESTS.find((item) => item.id === id);
    if (!def) continue;
    const catHit = def.categories?.includes(club.category) ?? false;
    const kwHit = def.keywords.some((kw) => haystack.includes(kw));
    if (catHit || kwHit) matches.push(def.label);
  }
  return matches;
}

/**
 * Student Dashboard Clubs page replicating the editorial directory &
 * concentric orbital showcase while integrating student induction apply,
 * application tracking, and approved club workspace navigation.
 */
export function StudentClubsPage() {
  const { state, currentUser } = usePlatform();
  const [searchParams] = useSearchParams();
  const rawCat = searchParams.get('category');
  const initialCategory: 'All' | SocietyCategory =
    rawCat && (SOCIETY_CATEGORIES as readonly string[]).includes(rawCat)
      ? (rawCat as SocietyCategory)
      : 'All';

  const [category, setCategory] = useState<'All' | SocietyCategory>(
    initialCategory
  );
  const [statusFilter, setStatusFilter] = useState<'ALL' | InductionWindowState>(
    'ALL'
  );
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [showAllInterests, setShowAllInterests] = useState(false);
  const [query, setQuery] = useState('');
  const [applyInduction, setApplyInduction] =
    useState<StudentInductionView | null>(null);

  const clubViews = useMemo(
    () => getStudentClubViews(state, currentUser),
    [state, currentUser]
  );

  const inductionViews = useMemo(
    () => getStudentInductionViews(state, currentUser),
    [state, currentUser]
  );

  const openCount = useMemo(
    () => clubViews.filter((item) => item.inductionState === 'Open').length,
    [clubViews]
  );

  const availableCategories = useMemo(
    () =>
      (['All', ...SOCIETY_CATEGORIES] as Array<'All' | SocietyCategory>).filter(
        (cat) =>
          cat === 'All' || clubViews.some((item) => item.club.category === cat)
      ),
    [clubViews]
  );

  const visibleInterests = useMemo(() => {
    if (showAllInterests) return INTERESTS;
    const base = INTERESTS.slice(0, INITIAL_INTEREST_COUNT);
    const extraSelected = INTERESTS.slice(INITIAL_INTEREST_COUNT).filter(
      (item) => selectedInterests.includes(item.id)
    );
    return [...base, ...extraSelected];
  }, [showAllInterests, selectedInterests]);

  const hiddenInterestCount = INTERESTS.length - visibleInterests.length;

  const hasActiveFilters =
    category !== 'All' ||
    statusFilter !== 'ALL' ||
    selectedInterests.length > 0 ||
    query.trim().length > 0;

  const resetAll = () => {
    setCategory('All');
    setStatusFilter('ALL');
    setSelectedInterests([]);
    setQuery('');
  };

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const matchedClubs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clubViews
      .map((item) => ({
        item,
        matched: getMatchedInterests(item.club, selectedInterests),
      }))
      .filter(({ item, matched }) => {
        if (category !== 'All' && item.club.category !== category) return false;
        if (statusFilter !== 'ALL' && item.inductionState !== statusFilter) {
          return false;
        }
        if (selectedInterests.length > 0 && matched.length === 0) return false;
        if (!q) return true;
        return (
          item.club.name.toLowerCase().includes(q) ||
          item.club.shortIntro.toLowerCase().includes(q) ||
          item.club.fullDescription.toLowerCase().includes(q) ||
          item.club.category.toLowerCase().includes(q) ||
          item.club.activities.some((a) => a.toLowerCase().includes(q)) ||
          item.club.notableEvents.some((e) => e.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (
          selectedInterests.length > 0 &&
          b.matched.length !== a.matched.length
        ) {
          return b.matched.length - a.matched.length;
        }
        return a.item.club.name.localeCompare(b.item.club.name);
      })
      .map(({ item }) => item);
  }, [clubViews, category, statusFilter, selectedInterests, query]);

  const handleApplyForClub = (item: StudentClubView) => {
    if (!item.induction) return;
    const match = inductionViews.find(
      (v) => v.induction.id === item.induction!.id
    );
    if (match) setApplyInduction(match);
  };

  return (
    <div className="min-h-[calc(100vh-6.75rem)] bg-[#F3F4F6] text-[#101116]">
      {/* Dark Editorial Header Banner */}
      <section className="relative overflow-hidden bg-[#101116] pt-12 pb-14 text-white sm:pt-16">
        <div
          aria-hidden="true"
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
              NIT Rourkela · Student Activity Centre Directory
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.025em] sm:text-5xl">
            Explore Clubs
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            Filter by your personal interests, society category, or live
            induction status. Click any club in the concentric showcase to
            inspect its full profile, track your application, or apply directly
            — no prior membership required.
          </p>
        </motion.div>
      </section>

      {/* Main Filter + Orbital Concentric Showcase */}
      <div className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
        <div className="space-y-4">
          {/* Society Underline Tab Bar */}
          <nav
            aria-label="Filter clubs by category"
            className="flex items-center gap-6 overflow-x-auto border-b border-[#101116]/12 pr-4 [scrollbar-width:none] sm:pr-0 [&::-webkit-scrollbar]:hidden"
          >
            {availableCategories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`relative shrink-0 cursor-pointer pb-3 text-[13.5px] whitespace-nowrap transition-colors ${
                    active
                      ? 'font-semibold text-[#101116]'
                      : 'font-medium text-[#6B7280] hover:text-[#101116]'
                  }`}
                >
                  {cat === 'All' ? 'All Societies' : cat}
                  {active && (
                    <motion.span
                      layoutId="student-club-society-underline"
                      transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                      className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#922E32]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Search + Induction Segmented Control */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search clubs, skills, or activities..."
                aria-label="Search clubs"
                className="h-10 w-full rounded-lg border border-[#101116]/14 bg-white pr-9 pl-10 text-sm text-[#101116] placeholder-[#9CA3AF] shadow-[0_1px_2px_rgba(16,17,22,0.03)] transition-colors focus:border-[#101116]/45 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#6B7280] hover:bg-[#101116]/6 hover:text-[#101116]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div
                role="group"
                aria-label="Filter by induction status"
                className="inline-flex h-10 items-center rounded-lg bg-[#101116]/[0.05] p-1"
              >
                {(['ALL', 'Open', 'Closed'] as const).map((st) => {
                  const active = statusFilter === st;
                  const label =
                    st === 'ALL'
                      ? 'All'
                      : st === 'Open'
                      ? 'Open inductions'
                      : 'Closed';
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-all ${
                        active
                          ? 'bg-white text-[#101116] shadow-[0_1px_2px_rgba(16,17,22,0.08)]'
                          : 'text-[#6B7280] hover:text-[#101116]'
                      }`}
                    >
                      <span>{label}</span>
                      {st === 'Open' && (
                        <span
                          className={`text-[11px] tabular-nums ${
                            active
                              ? 'font-semibold text-[#922E32]'
                              : 'text-[#9CA3AF]'
                          }`}
                        >
                          {openCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="cursor-pointer px-2 py-1.5 text-xs font-medium text-[#6B7280] transition-colors hover:text-[#922E32]"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          {/* Multi-Select Interests Pill Row */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-[#6B7280]">
              Interests
            </span>
            {visibleInterests.map((item) => {
              const active = selectedInterests.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleInterest(item.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-all ${
                    active
                      ? 'border-[#922E32] bg-[#922E32] text-white'
                      : 'border-[#101116]/12 bg-white text-[#374151] hover:border-[#101116]/35 hover:text-[#101116]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <X className="h-3 w-3 opacity-85" />}
                </button>
              );
            })}
            {hiddenInterestCount > 0 && (
              <button
                type="button"
                onClick={() => setShowAllInterests(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-medium text-[#6B7280] transition-colors hover:bg-[#101116]/[0.05] hover:text-[#101116]"
              >
                <span>+{hiddenInterestCount} more</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            )}
            {showAllInterests && (
              <button
                type="button"
                onClick={() => setShowAllInterests(false)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-medium text-[#6B7280] transition-colors hover:bg-[#101116]/[0.05] hover:text-[#101116]"
              >
                <span>Show less</span>
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-1 text-xs text-[#6B7280]">
              <span>
                Showing{' '}
                <strong className="font-semibold text-[#101116]">
                  {matchedClubs.length}
                </strong>{' '}
                matching club{matchedClubs.length === 1 ? '' : 's'}
                {selectedInterests.length > 0 &&
                  ' ranked by your selected interests'}
              </span>
            </div>
          )}
        </div>

        {/* Concentric Orbital Showcase or Empty State */}
        {matchedClubs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-xl border border-dashed border-[#101116]/20 bg-white px-6 py-14 text-center"
          >
            <p className="text-base font-semibold text-[#101116]">
              No clubs match these filters.
            </p>
            <p className="mt-1.5 text-sm text-[#6B7280]">
              Try removing an interest or switching the society and induction
              filters back to All.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-5 cursor-pointer rounded-lg bg-[#101116] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#922E32]"
            >
              Clear all filters
            </button>
          </motion.div>
        ) : (
          <div className="mt-6">
            <StudentOrbitalClubs
              clubs={matchedClubs}
              onApplyInduction={handleApplyForClub}
            />
          </div>
        )}
      </div>

      <StudentInductionDialog
        item={applyInduction}
        open={Boolean(applyInduction)}
        onOpenChange={(open) => {
          if (!open) setApplyInduction(null);
        }}
      />
    </div>
  );
}
