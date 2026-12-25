import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Code2,
  Cpu,
  HeartHandshake,
  Music,
  Palette,
  Rocket,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import {
  SOCIETY_CATEGORIES,
  type Club,
  type InductionCampaign,
  type InductionOpenStatus,
  type SocietyCategory,
} from '../types/platform';
import { ExpandableClubCard } from './ExpandableClubCard';
import { EASE_EDITORIAL } from './motion';

interface InterestProfile {
  id: string;
  label: string;
  icon: typeof Cpu;
  keywords: string[];
  categories?: SocietyCategory[];
}

const INTEREST_PROFILES: InterestProfile[] = [
  {
    id: 'hardware',
    label: 'Build & Robotics',
    icon: Cpu,
    keywords: [
      'robot',
      'embedded',
      'drone',
      'hardware',
      'pcb',
      'circuit',
      'autonomous',
      'makerspace',
      'fabrication',
      'mechatronics',
      'electronics',
      'prototyping',
    ],
  },
  {
    id: 'software',
    label: 'Code & Software',
    icon: Code2,
    keywords: ['coding', 'code', 'software', 'algorithm', 'hackathon', 'open-source', 'web', 'frontend', 'systems', 'programming'],
  },
  {
    id: 'design',
    label: 'Design & Media',
    icon: Palette,
    keywords: ['design', 'ui/ux', 'photo', 'lens', 'visual', 'film', 'media', 'brand', 'creative', 'prototype'],
    categories: ['Arts and Photography'],
  },
  {
    id: 'performing',
    label: 'Music & Stage',
    icon: Music,
    keywords: ['music', 'dance', 'classical', 'acoustic', 'choreography', 'stage', 'concert', 'performance', 'cultural'],
    categories: ['Cultural'],
  },
  {
    id: 'writing',
    label: 'Writing & Debate',
    icon: BookOpen,
    keywords: ['debate', 'literary', 'writing', 'mun', 'journalism', 'editorial', 'poetry', 'speaking', 'quiz'],
    categories: ['Literary'],
  },
  {
    id: 'startups',
    label: 'Startups & Leadership',
    icon: Rocket,
    keywords: ['entrepreneurship', 'startup', 'venture', 'pitch', 'founder', 'product', 'innovation', 'leadership', 'coordinator'],
    categories: ['Entrepreneurship'],
  },
  {
    id: 'outreach',
    label: 'Community Impact',
    icon: HeartHandshake,
    keywords: ['outreach', 'social', 'mentoring', 'teaching', 'sustainability', 'civic', 'volunteer', 'school'],
    categories: ['Social Outreach'],
  },
];

function getClubMatchedInterests(club: Club, selectedIds: string[]): string[] {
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
    const profile = INTEREST_PROFILES.find((p) => p.id === id);
    if (!profile) continue;
    const catMatch = profile.categories?.includes(club.category) ?? false;
    const kwMatch = profile.keywords.some((kw) => haystack.includes(kw));
    if (catMatch || kwMatch) {
      matches.push(profile.label);
    }
  }
  return matches;
}

interface ClubFinderDirectoryProps {
  initialCategory?: 'All' | SocietyCategory;
  externalPreset?: {
    category: 'All' | SocietyCategory;
    interest?: string;
    nonce: number;
  } | null;
  onApply: (club: Club, induction: InductionCampaign) => void;
  /** Optional cap for compact landing preview when no filter is active */
  defaultLimit?: number;
  /** When true, renders clubs in public read-only mode (no student apply/workspace actions). */
  publicReadOnly?: boolean;
}

export function ClubFinderDirectory({
  initialCategory = 'All',
  externalPreset = null,
  onApply,
  defaultLimit,
  publicReadOnly = false,
}: ClubFinderDirectoryProps) {
  const { state } = usePlatform();

  const [category, setCategory] = useState<'All' | SocietyCategory>(initialCategory);
  const [statusFilter, setStatusFilter] = useState<'ALL' | InductionOpenStatus>('ALL');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [showAllInCompact, setShowAllInCompact] = useState(false);

  useEffect(() => {
    if (!externalPreset) return;
    setCategory(externalPreset.category);
    setSelectedInterests(externalPreset.interest ? [externalPreset.interest] : []);
    setStatusFilter('ALL');
    setQuery('');
  }, [externalPreset]);

  const visibleClubs = useMemo(
    () => state.clubs.filter((club) => club.isVisible),
    [state.clubs]
  );

  const openCount = useMemo(
    () => visibleClubs.filter((c) => c.inductionStatus === 'OPEN').length,
    [visibleClubs]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: visibleClubs.length };
    for (const cat of SOCIETY_CATEGORIES) {
      counts[cat] = visibleClubs.filter((c) => c.category === cat).length;
    }
    return counts;
  }, [visibleClubs]);

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const hasActiveFilters =
    category !== 'All' ||
    statusFilter !== 'ALL' ||
    selectedInterests.length > 0 ||
    query.trim().length > 0;

  const resetAllFilters = () => {
    setCategory('All');
    setStatusFilter('ALL');
    setSelectedInterests([]);
    setQuery('');
  };

  /**
   * Neutral alphabetical ordering by default (equal visibility for all clubs).
   * When a student selects personal interests, clubs matching more of their chosen
   * interests surface first with alphabetical tie-breaking—never ranked by popularity.
   */
  const matchedResults = useMemo(() => {
    const q = query.trim().toLowerCase();

    return visibleClubs
      .map((club) => ({
        club,
        matchedInterests: getClubMatchedInterests(club, selectedInterests),
      }))
      .filter(({ club, matchedInterests }) => {
        if (category !== 'All' && club.category !== category) return false;
        if (statusFilter !== 'ALL' && club.inductionStatus !== statusFilter) return false;
        if (selectedInterests.length > 0 && matchedInterests.length === 0) return false;
        if (!q) return true;
        return (
          club.name.toLowerCase().includes(q) ||
          club.shortIntro.toLowerCase().includes(q) ||
          club.fullDescription.toLowerCase().includes(q) ||
          club.category.toLowerCase().includes(q) ||
          club.activities.some((a) => a.toLowerCase().includes(q)) ||
          club.notableEvents.some((e) => e.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (selectedInterests.length > 0 && b.matchedInterests.length !== a.matchedInterests.length) {
          return b.matchedInterests.length - a.matchedInterests.length;
        }
        return a.club.name.localeCompare(b.club.name);
      });
  }, [visibleClubs, category, statusFilter, selectedInterests, query]);

  const displayedResults =
    defaultLimit && !hasActiveFilters && !showAllInCompact
      ? matchedResults.slice(0, defaultLimit)
      : matchedResults;

  const activeCategories = useMemo(
    () =>
      (['All', ...SOCIETY_CATEGORIES] as Array<'All' | SocietyCategory>).filter(
        (cat) => cat === 'All' || (categoryCounts[cat] ?? 0) > 0
      ),
    [categoryCounts]
  );

  return (
    <div>
      {/* Smart Club Finder Panel */}
      <div className="border border-[#101116]/12 bg-white shadow-xs">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#922E32] via-[#B83B3B] to-[#101116]" />

        <div className="p-5 sm:p-6">
          {/* Row 1: Search + Induction Availability */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-lg">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by club name, skill, or interest (e.g., robotics, coding, dance)..."
                aria-label="Search clubs"
                className="w-full border border-[#101116]/18 bg-[#F3F4F6]/65 py-2.5 pr-9 pl-10 text-sm text-[#101116] placeholder-[#6B7280] transition-colors focus:border-[#922E32] focus:bg-white focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#6B7280] hover:text-[#101116]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#6B7280] uppercase">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#922E32]" />
                <span>Induction:</span>
              </span>
              {(['ALL', 'OPEN', 'CLOSED'] as const).map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold tracking-[0.1em] uppercase transition-all ${
                      active
                        ? 'border-[#922E32] bg-[#922E32] text-white'
                        : 'border-[#101116]/15 bg-white text-[#374151] hover:border-[#101116]'
                    }`}
                  >
                    {st === 'OPEN' && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          active ? 'bg-emerald-300' : 'bg-emerald-600'
                        }`}
                      />
                    )}
                    <span>{st === 'OPEN' ? `Open (${openCount})` : st}</span>
                  </button>
                );
              })}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[#101116]/20 px-3 py-1.5 text-xs font-medium text-[#4B5563] transition-colors hover:border-[#922E32] hover:text-[#922E32]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Interest Matcher ("Find the best clubs for you") */}
          <div className="mt-5 border-t border-[#101116]/10 pt-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#101116] uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#922E32]" />
                <span>What excites you? Pick interests to find your best clubs</span>
              </p>
              {selectedInterests.length > 0 && (
                <span className="text-[11px] font-medium text-[#922E32]">
                  {selectedInterests.length} interest{selectedInterests.length > 1 ? 's' : ''}{' '}
                  selected
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {INTEREST_PROFILES.map((interest) => {
                const Icon = interest.icon;
                const active = selectedInterests.includes(interest.id);
                return (
                  <motion.button
                    key={interest.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => toggleInterest(interest.id)}
                    className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-2 text-xs font-medium transition-all ${
                      active
                        ? 'border-[#922E32] bg-[#922E32] text-white shadow-sm'
                        : 'border-[#101116]/15 bg-[#F9FAFB] text-[#1F2937] hover:border-[#922E32]/60 hover:bg-white'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 ${active ? 'text-white' : 'text-[#922E32]'}`}
                    />
                    <span>{interest.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Society / Category Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#101116]/10 pt-4">
            <span className="mr-1 text-[10px] font-semibold tracking-[0.16em] text-[#6B7280] uppercase">
              Society:
            </span>
            {activeCategories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`cursor-pointer border px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'border-[#101116] bg-[#101116] text-white'
                      : 'border-[#101116]/15 bg-white text-[#374151] hover:border-[#922E32]'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`ml-1.5 text-[10px] ${
                      active ? 'text-white/70' : 'text-[#9CA3AF]'
                    }`}
                  >
                    ({categoryCounts[cat] ?? 0})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Match Summary Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
        <span>
          {selectedInterests.length > 0 ? (
            <>
              Found <strong className="text-[#922E32]">{matchedResults.length}</strong> best-fit
              club{matchedResults.length === 1 ? '' : 's'} matching your interests
            </>
          ) : (
            <>
              Showing <strong className="text-[#101116]">{displayedResults.length}</strong> of{' '}
              <strong className="text-[#101116]">{matchedResults.length}</strong> recognized clubs
              (alphabetical neutral order · equal visibility)
            </>
          )}
        </span>
        <span>Click &ldquo;View More&rdquo; on any club to inspect banner, activities &amp; links</span>
      </div>

      {/* Animated Results List */}
      {matchedResults.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 border border-dashed border-[#101116]/20 bg-white px-6 py-14 text-center"
        >
          <p className="text-base font-semibold text-[#101116]">
            No clubs match this combination of filters.
          </p>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            Try clearing one of the selected interests or switching the induction status back to All.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-5 cursor-pointer bg-[#101116] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#922E32]"
          >
            Reset All Filters
          </button>
        </motion.div>
      ) : (
        <>
          <div className="mt-5 space-y-4">
            <AnimatePresence mode="popLayout">
              {displayedResults.map(({ club, matchedInterests }) => {
                const induction = state.inductions.find((i) => i.clubId === club.id);
                return (
                  <motion.div
                    key={club.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                  >
                    <ExpandableClubCard
                      club={club}
                      induction={induction}
                      matchedInterests={matchedInterests}
                      onApply={onApply}
                      publicReadOnly={publicReadOnly}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {defaultLimit && !hasActiveFilters && matchedResults.length > defaultLimit && (
            <div className="mt-7 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllInCompact((v) => !v)}
                className="cursor-pointer border border-[#101116] bg-white px-7 py-3 text-xs font-semibold tracking-[0.16em] text-[#101116] uppercase transition-colors hover:bg-[#101116] hover:text-white"
              >
                {showAllInCompact
                  ? `Show Top ${defaultLimit} Preview`
                  : `Show All ${matchedResults.length} Clubs Here`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
