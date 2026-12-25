import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Calendar,
  ClipboardList,
  Clock,
  GraduationCap,
  Info,
  Search,
  X,
} from 'lucide-react';
import { ClubEmblem } from '@/components/ClubEmblem';
import { ScrollStack, ScrollStackItem } from '@/components/ScrollStack';
import { ContentContainer, EmptyState } from '@/components/dashboard';
import { EASE_EDITORIAL, REVEAL_TRANSITION } from '@/components/motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { usePlatform } from '@/context/PlatformContext';
import {
  getDefaultInductionExtras,
  getSampleStudentApplications,
  getSampleStudentInductions,
  type InductionDetailExtras,
  type InductionLifecycleStatus,
} from '@/data/studentInductionDemoData';
import {
  getApplicationStatusTone,
  getStudentInductionViews,
  type InductionWindowState,
  type StudentInductionView,
} from '@/services/studentPortal';
import type { ApplicationStatus } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';
import { StudentInductionDialog } from './StudentInductionDialog';

type WindowFilter = 'All' | InductionWindowState;
type StackFilter = 'All' | InductionLifecycleStatus;

interface EnrichedInductionItem {
  view: StudentInductionView;
  status: InductionLifecycleStatus;
  extras: InductionDetailExtras;
  isDemo: boolean;
}

const STATUS_STYLE: Record<
  InductionLifecycleStatus,
  { bar: string; badge: 'success' | 'warning' | 'default' | 'navy'; border: string; deadlineText: string }
> = {
  Open: {
    bar: 'bg-[#17734A]',
    badge: 'success',
    border: 'border-[#17734A]/25 hover:border-[#17734A]/50',
    deadlineText: 'text-[#17734A]',
  },
  Upcoming: {
    bar: 'bg-[#8A5A00]',
    badge: 'warning',
    border: 'border-[#8A5A00]/25 hover:border-[#8A5A00]/50',
    deadlineText: 'text-[#8A5A00]',
  },
  Closed: {
    bar: 'bg-[#52627A]',
    badge: 'default',
    border: 'border-[#DCE3EE] hover:border-[#3B6EA5]/40',
    deadlineText: 'text-[#52627A]',
  },
  Completed: {
    bar: 'bg-[#132542]',
    badge: 'navy',
    border: 'border-[#132542]/20 hover:border-[#132542]/40',
    deadlineText: 'text-[#132542]',
  },
};

export interface StudentInductionsPageProps {
  /**
   * `scroll-stack`: Student / Non-Member Dashboard experience powered by React Bits Scroll Stack.
   * `grid` (default): Original card grid preserved so Club Member wrapper stays visually unchanged.
   */
  variant?: 'grid' | 'scroll-stack';
}

export function StudentInductionsPage({ variant = 'grid' }: StudentInductionsPageProps) {
  const { state, currentUser } = usePlatform();
  const [filter, setFilter] = useState<WindowFilter>('All');
  const [stackFilter, setStackFilter] = useState<StackFilter>('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<StudentInductionView | null>(null);
  const [selectedEnriched, setSelectedEnriched] = useState<EnrichedInductionItem | null>(null);

  const [demoSubmissions, setDemoSubmissions] = useState<
    Record<string, { status: ApplicationStatus; submittedAt: string; remarks: string }>
  >({});

  const views = useMemo(
    () => getStudentInductionViews(state, currentUser),
    [state, currentUser]
  );

  // Sample records used exclusively in the Student Scroll Stack experience
  const sampleInductions = useMemo(
    () => getSampleStudentInductions(state.clubs),
    [state.clubs]
  );
  const sampleApplications = useMemo(
    () => getSampleStudentApplications(state.clubs),
    [state.clubs]
  );

  const enrichedItems = useMemo<EnrichedInductionItem[]>(() => {
    const realItems: EnrichedInductionItem[] = views.map((view) => ({
      view,
      status: view.windowState,
      extras: getDefaultInductionExtras(
        view.induction.title,
        view.induction.openingDate,
        view.induction.deadline
      ),
      isDemo: false,
    }));

    const existingIds = new Set(realItems.map((i) => i.view.induction.id));
    const sampleItems: EnrichedInductionItem[] = sampleInductions
      .filter((s) => !existingIds.has(s.induction.id))
      .map((s) => {
        const club = state.clubs.find((c) => c.id === s.clubId) ?? null;
        return {
          view: {
            induction: s.induction,
            club,
            windowState: s.status === 'Completed' ? 'Closed' : s.status,
            membership: null,
            application: null,
            canApply: s.status === 'Open',
          },
          status: s.status,
          extras: s.extras,
          isDemo: true,
        };
      });

    const rank: Record<InductionLifecycleStatus, number> = {
      Open: 0,
      Upcoming: 1,
      Closed: 2,
      Completed: 3,
    };

    return [...realItems, ...sampleItems].sort((a, b) => {
      if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
      return a.view.induction.deadline.localeCompare(b.view.induction.deadline);
    });
  }, [views, sampleInductions, state.clubs]);

  const stackCounts = useMemo(
    () => ({
      All: enrichedItems.length,
      Open: enrichedItems.filter((i) => i.status === 'Open').length,
      Upcoming: enrichedItems.filter((i) => i.status === 'Upcoming').length,
      Closed: enrichedItems.filter((i) => i.status === 'Closed').length,
      Completed: enrichedItems.filter((i) => i.status === 'Completed').length,
    }),
    [enrichedItems]
  );

  const stackFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedItems.filter((item) => {
      if (stackFilter !== 'All' && item.status !== stackFilter) return false;
      if (!q) return true;
      return (
        item.view.induction.title.toLowerCase().includes(q) ||
        item.view.induction.intro.toLowerCase().includes(q) ||
        (item.view.club?.name.toLowerCase().includes(q) ?? false) ||
        (item.view.club?.category.toLowerCase().includes(q) ?? false)
      );
    });
  }, [enrichedItems, stackFilter, query]);

  // Combined real + demo applications map (never duplicates per inductionId)
  const getDemoAppFor = (inductionId: string) => {
    if (demoSubmissions[inductionId]) return demoSubmissions[inductionId];
    const match = sampleApplications.find((a) => a.inductionId === inductionId);
    if (!match) return null;
    return {
      status: match.status,
      submittedAt: match.submittedAt,
      remarks: match.remarks,
    };
  };

  const submittedApplications = useMemo(
    () => views.filter((v) => Boolean(v.application)),
    [views]
  );

  const statusChips = useMemo(() => {
    const chips: Array<{
      id: string;
      clubName: string;
      inductionTitle: string;
      status: ApplicationStatus;
      isDemo: boolean;
      target: EnrichedInductionItem | null;
    }> = [];

    for (const real of submittedApplications) {
      if (!real.application) continue;
      chips.push({
        id: real.application.id,
        clubName: real.club?.name ?? 'Club',
        inductionTitle: real.induction.title,
        status: real.application.status,
        isDemo: false,
        target: enrichedItems.find((e) => e.view.induction.id === real.induction.id) ?? null,
      });
    }

    for (const [indId, sub] of Object.entries(demoSubmissions)) {
      const target = enrichedItems.find((e) => e.view.induction.id === indId) ?? null;
      chips.push({
        id: `demo-sub-${indId}`,
        clubName: target?.view.club?.name ?? 'Sample Club',
        inductionTitle: target?.view.induction.title ?? 'Induction',
        status: sub.status,
        isDemo: true,
        target,
      });
    }

    if (submittedApplications.length < 2) {
      for (const sample of sampleApplications) {
        if (demoSubmissions[sample.inductionId]) continue;
        const target =
          enrichedItems.find((e) => e.view.induction.id === sample.inductionId) ?? null;
        chips.push({
          id: sample.id,
          clubName: sample.clubName,
          inductionTitle: sample.inductionTitle,
          status: sample.status,
          isDemo: true,
          target,
        });
      }
    }

    return chips;
  }, [submittedApplications, demoSubmissions, sampleApplications, enrichedItems]);

  // Classic Grid Layout (preserved for Club Member wrapper — untouched behavior)
  if (variant !== 'scroll-stack') {
    const counts = {
      All: views.length,
      Open: views.filter((v) => v.windowState === 'Open').length,
      Upcoming: views.filter((v) => v.windowState === 'Upcoming').length,
      Closed: views.filter((v) => v.windowState === 'Closed').length,
    };

    const filtered = views.filter((v) => {
      if (filter !== 'All' && v.windowState !== filter) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        v.induction.title.toLowerCase().includes(q) ||
        v.induction.intro.toLowerCase().includes(q) ||
        (v.club?.name.toLowerCase().includes(q) ?? false) ||
        (v.club?.category.toLowerCase().includes(q) ?? false)
      );
    });

    return (
      <div className="min-h-[calc(100vh-6.75rem)] bg-[#F5F8FC]">
        <section className="relative overflow-hidden bg-[#101116] pt-10 pb-12 text-white sm:pt-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              background:
                'radial-gradient(circle at 82% 20%, rgba(146, 46, 50, 0.42), transparent 52%)',
            }}
          />
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={REVEAL_TRANSITION}
            className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12"
          >
            <div className="flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#B83B3B]" />
              <span className="text-[11px] font-semibold tracking-[0.22em] text-[#9CA3AF] uppercase">
                Recruitment · NIT Rourkela
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
              Club Inductions
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9CA3AF]">
              Explore open, upcoming, and closed induction cycles across recognized clubs.
              Applying does not grant Club Member access until approved and confirmed by the club Executive Body.
            </p>
          </motion.div>
        </section>

        <ContentContainer className="space-y-6">
          {submittedApplications.length > 0 && (
            <Card className="border-[#3B6EA5]/20 bg-[#EEF3F9]/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-xs font-semibold text-[#0F1B2D]">
                  <Info className="h-4 w-4 text-[#3B6EA5]" strokeWidth={1.75} />
                  <span>Your Induction Applications ({submittedApplications.length})</span>
                </p>
                <span className="text-[11px] text-[#52627A]">
                  Click any club to review your submitted status &amp; remarks
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {submittedApplications.map((item) => (
                  <button
                    key={item.induction.id}
                    type="button"
                    onClick={() => setSelected(item)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#DCE3EE] bg-white px-3 py-1.5 text-xs transition-colors hover:border-[#3B6EA5]"
                  >
                    <span className="font-medium text-[#0F1B2D]">
                      {item.club?.name ?? item.induction.title}
                    </span>
                    {item.application && (
                      <Badge variant={getApplicationStatusTone(item.application.status)}>
                        {item.application.status}
                      </Badge>
                    )}
                  </button>
                ))}
              </div>
            </Card>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Filter inductions"
              className="inline-flex flex-wrap gap-1 rounded-lg border border-[#DCE3EE] bg-white p-1"
            >
              {(['All', 'Open', 'Upcoming', 'Closed'] as const).map((tab) => {
                const active = filter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab)}
                    className={`relative cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active ? 'text-white' : 'text-[#52627A] hover:text-[#0F1B2D]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="student-ind-filter-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-[#132542]"
                      />
                    )}
                    <span className="relative z-10">
                      {tab} ({counts[tab]})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52627A]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search inductions or clubs..."
                aria-label="Search inductions"
                className="h-9 w-full rounded-lg border border-[#DCE3EE] bg-white pr-8 pl-9 text-sm text-[#0F1B2D] placeholder:text-[#52627A]/70 focus:border-[#3B6EA5] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#52627A] hover:bg-[#EEF3F9]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title={`No ${filter === 'All' ? 'matching' : filter.toLowerCase()} inductions`}
              description="Try another tab or clear your search query."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {filtered.map((item, idx) => (
                <motion.div
                  key={item.induction.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(idx * 0.05, 0.25),
                    ease: EASE_EDITORIAL,
                  }}
                  whileHover={{ y: -3 }}
                  className="flex"
                >
                  <Card className="flex w-full flex-col overflow-hidden transition-shadow duration-200 hover:shadow-[0_12px_28px_-14px_rgba(15,27,45,0.2)]">
                    <div className="relative aspect-[16/6] w-full overflow-hidden bg-[#132542]">
                      <img src={item.induction.banner} alt={item.induction.title} className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/65 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        {item.club && <Badge variant="navy">{item.club.category}</Badge>}
                        <Badge variant={item.windowState === 'Open' ? 'success' : item.windowState === 'Upcoming' ? 'warning' : 'default'}>
                          {item.windowState}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start gap-3">
                        {item.club && (
                          <div className="shrink-0 overflow-hidden rounded-lg [&_div]:h-10 [&_div]:w-10 [&_div]:rounded-lg [&_div]:border-[#DCE3EE]">
                            <ClubEmblem kind={item.club.emblem} monogram={item.club.monogram} variant="light" size="sm" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-medium text-[#52627A]">{item.club?.name ?? 'Campus Club'}</p>
                          <h2 className="mt-0.5 text-base font-semibold text-[#0F1B2D]">{item.induction.title}</h2>
                        </div>
                      </div>

                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#52627A]">{item.induction.intro}</p>

                      <dl className="mt-4 space-y-1.5 text-xs text-[#52627A]">
                        <div className="flex items-start gap-2">
                          <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                          <span>Window: {formatIsoDate(item.induction.openingDate)} – {formatIsoDate(item.induction.deadline)}</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                          <span>Eligibility: {item.induction.eligibility}</span>
                        </div>
                      </dl>

                      <div className="mt-auto pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE3EE] pt-3.5">
                          {item.membership ? (
                            <Badge variant="ice" className="border-[#3B6EA5]/25 bg-[#132542] text-[#9FD0FF]">
                              Approved Member
                            </Badge>
                          ) : item.application ? (
                            <Badge variant={getApplicationStatusTone(item.application.status)}>
                              Applied · {item.application.status}
                            </Badge>
                          ) : (
                            <span className="text-[11px] text-[#52627A]">
                              {item.induction.customQuestions.length} application{' '}
                              {item.induction.customQuestions.length === 1 ? 'question' : 'questions'}
                            </span>
                          )}

                          <Button type="button" variant={item.canApply ? 'default' : 'outline'} size="sm" onClick={() => setSelected(item)}>
                            {item.membership ? 'View Details' : item.application ? 'View Status' : item.canApply ? 'Apply Now' : 'View Details'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          <StudentInductionDialog
            item={selected}
            open={Boolean(selected)}
            onOpenChange={(open) => {
              if (!open) setSelected(null);
            }}
          />
        </ContentContainer>
      </div>
    );
  }

  // Redesigned Student / Non-Member Dashboard Scroll Stack Experience
  return (
    <div className="min-h-[calc(100vh-6.75rem)] bg-[#F5F8FC] text-[#0F1B2D]">
      {/* Dark Editorial Header */}
      <section className="relative overflow-hidden bg-[#101116] pt-11 pb-12 text-white sm:pt-14 sm:pb-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background:
              'radial-gradient(circle at 84% 24%, rgba(59, 110, 165, 0.55), transparent 52%), radial-gradient(circle at 18% 82%, rgba(146, 46, 50, 0.36), transparent 48%)',
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={REVEAL_TRANSITION}
          className="relative mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-10"
        >
          <div className="flex items-center gap-3">
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              style={{ originX: 0 }}
              className="h-[2px] w-7 bg-[#9FD0FF]"
            />
            <span className="text-[11px] font-semibold tracking-[0.22em] text-[#9FD0FF] uppercase">
              Opportunity Stack · NIT Rourkela
            </span>
          </div>
          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-editorial text-3xl font-semibold tracking-[-0.02em] sm:text-5xl">
                Club Inductions
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Scroll through open, upcoming, closed, and completed club recruitment
                cycles as stacked cards. Select any card to review selection stages,
                documents, or submit your application.
              </p>
            </div>
            <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#9FD0FF]/30 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#9FD0FF] md:self-auto">
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" strokeWidth={2} />
              <span>Scroll to stack cards</span>
            </div>
          </div>
        </motion.div>
      </section>

      <div className="mx-auto max-w-[1040px] space-y-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Application Status Tracker Strip */}
        {statusChips.length > 0 && (
          <Card className="border-[#3B6EA5]/20 bg-white p-4 shadow-[0_2px_10px_-4px_rgba(15,27,45,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-xs font-semibold text-[#0F1B2D]">
                <Info className="h-4 w-4 text-[#3B6EA5]" strokeWidth={1.75} />
                <span>Your Application Tracker ({statusChips.length})</span>
              </p>
              <span className="text-[11px] text-[#52627A]">
                Applying does not grant Club Member access until confirmed
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {statusChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    if (chip.target) setSelectedEnriched(chip.target);
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] px-3 py-1.5 text-xs transition-colors hover:border-[#3B6EA5]"
                >
                  <span className="font-semibold text-[#0F1B2D]">{chip.clubName}</span>
                  <span className="hidden text-[#52627A] sm:inline">· {chip.inductionTitle.replace(' (Sample)', '')}</span>
                  <Badge variant={getApplicationStatusTone(chip.status)}>
                    {chip.status}
                  </Badge>
                  {chip.isDemo && <Badge variant="warning" className="text-[9px]">SAMPLE</Badge>}
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Sticky Filter Bar */}
        <div className="sticky top-[68px] z-20 flex flex-col gap-3 rounded-xl border border-[#DCE3EE] bg-[#F5F8FC]/95 p-3 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filter inductions by status"
            className="inline-flex flex-wrap gap-1 rounded-lg border border-[#DCE3EE] bg-white p-1"
          >
            {(['All', 'Open', 'Upcoming', 'Closed', 'Completed'] as const).map((tab) => {
              const active = stackFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStackFilter(tab)}
                  className={`relative cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    active ? 'text-white' : 'text-[#52627A] hover:text-[#0F1B2D]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="student-stack-ind-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-[#132542]"
                    />
                  )}
                  <span className="relative z-10 tabular-nums">
                    {tab} ({stackCounts[tab]})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:max-w-[260px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52627A]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search clubs or cycles..."
              aria-label="Search inductions"
              className="h-9 w-full rounded-lg border border-[#DCE3EE] bg-white pr-8 pl-9 text-sm text-[#0F1B2D] placeholder:text-[#52627A]/70 focus:border-[#3B6EA5] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#52627A] hover:bg-[#EEF3F9]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Scroll Stack Induction Cards */}
        {stackFiltered.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={`No ${stackFilter === 'All' ? 'matching' : stackFilter.toLowerCase()} inductions`}
            description="Switch status filters or clear your search query."
          />
        ) : (
          <ScrollStack
            key={`${stackFilter}-${query}`}
            itemDistance={68}
            itemStackDistance={26}
            itemScale={0.032}
            baseScale={0.89}
            stackPosition="19%"
            rotationAmount={0.75}
            blurAmount={1.25}
          >
            {stackFiltered.map((item, idx) => {
              const { view, status, isDemo } = item;
              const style = STATUS_STYLE[status];
              const demoApp = isDemo ? getDemoAppFor(view.induction.id) : null;
              const appStatus = view.application?.status ?? demoApp?.status ?? null;
              const canApplyNow =
                status === 'Open' && !view.membership && !appStatus;

              return (
                <ScrollStackItem key={view.induction.id}>
                  <article
                    onClick={() => setSelectedEnriched(item)}
                    className={`group relative cursor-pointer overflow-hidden rounded-2xl border bg-white shadow-[0_18px_42px_-22px_rgba(6,13,26,0.28)] transition-colors ${style.border}`}
                  >
                    {/* Top Status Accent Bar */}
                    <div className={`h-1.5 w-full ${style.bar}`} />

                    <div className="grid grid-cols-1 md:grid-cols-12">
                      {/* Visual Media Half */}
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#132542] md:col-span-5 md:aspect-auto md:min-h-[290px]">
                        <img
                          src={view.induction.banner}
                          alt={view.induction.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/85 via-[#060D1A]/30 to-transparent" />

                        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
                          <Badge variant={style.badge}>{status}</Badge>
                          {isDemo && <Badge variant="warning">SAMPLE</Badge>}
                        </div>

                        <div className="absolute top-3.5 right-3.5 rounded-full border border-white/20 bg-[#060D1A]/65 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-white/90 tabular-nums backdrop-blur-sm">
                          {String(idx + 1).padStart(2, '0')} / {String(stackFiltered.length).padStart(2, '0')}
                        </div>

                        {view.club && (
                          <div className="absolute right-4 bottom-4 left-4 flex items-center gap-3 text-white">
                            <div className="shrink-0 overflow-hidden rounded-xl border border-white/30 bg-white [&_div]:h-11 [&_div]:w-11 [&_div]:rounded-xl [&_div]:border-0">
                              <ClubEmblem
                                kind={view.club.emblem}
                                monogram={view.club.monogram}
                                variant="light"
                                size="sm"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">{view.club.name}</p>
                              <p className="truncate text-[11px] text-[#9FD0FF]">{view.club.category}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Details Half */}
                      <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-7">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${style.deadlineText}`}>
                              <Clock className="h-3.5 w-3.5" strokeWidth={2} />
                              <span>
                                Deadline: {formatIsoDate(view.induction.deadline)}
                              </span>
                            </span>
                            {appStatus && (
                              <Badge variant={getApplicationStatusTone(appStatus)}>
                                Applied · {appStatus}
                              </Badge>
                            )}
                            {view.membership && (
                              <Badge variant="navy">Approved Member</Badge>
                            )}
                          </div>

                          <h2 className="font-editorial text-xl leading-snug font-semibold text-[#0F1B2D] sm:text-2xl">
                            {view.induction.title}
                          </h2>

                          <p className="line-clamp-2 text-sm leading-relaxed text-[#52627A]">
                            {view.induction.intro}
                          </p>

                          <dl className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#DCE3EE] bg-[#F5F8FC] p-3.5 text-xs sm:grid-cols-2">
                            <div className="flex items-start gap-2">
                              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                              <div>
                                <dt className="text-[#52627A]">Eligibility</dt>
                                <dd className="font-semibold text-[#0F1B2D]">{view.induction.eligibility}</dd>
                              </div>
                            </div>
                            <div className="flex items-start gap-2">
                              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
                              <div>
                                <dt className="text-[#52627A]">Window</dt>
                                <dd className="font-semibold text-[#0F1B2D]">
                                  {formatIsoDate(view.induction.openingDate)} – {formatIsoDate(view.induction.deadline)}
                                </dd>
                              </div>
                            </div>
                          </dl>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE3EE] pt-4">
                          <span className="text-xs text-[#52627A]">
                            {item.extras.stages.length} selection stages · {item.extras.requiredDocuments.length} docs
                          </span>
                          <Button
                            type="button"
                            size="sm"
                            variant={canApplyNow ? 'default' : 'navy'}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEnriched(item);
                            }}
                          >
                            <span>
                              {view.membership
                                ? 'View Details'
                                : appStatus
                                ? 'View Application'
                                : canApplyNow
                                ? 'Apply Now'
                                : 'View Details'}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </article>
                </ScrollStackItem>
              );
            })}
          </ScrollStack>
        )}

        <StudentInductionDialog
          item={selectedEnriched?.view ?? null}
          open={Boolean(selectedEnriched)}
          onOpenChange={(open) => {
            if (!open) setSelectedEnriched(null);
          }}
          extras={selectedEnriched?.extras}
          lifecycleStatus={selectedEnriched?.status}
          isDemo={selectedEnriched?.isDemo}
          demoApplicationStatus={
            selectedEnriched?.isDemo
              ? getDemoAppFor(selectedEnriched.view.induction.id)
              : null
          }
          onDemoSubmit={(inductionId, { skills }) => {
            setDemoSubmissions((prev) => ({
              ...prev,
              [inductionId]: {
                status: 'Submitted',
                submittedAt: new Date().toISOString().slice(0, 10),
                remarks: `Sample submission received (Skills: ${skills}).`,
              },
            }));
          }}
        />
      </div>
    </div>
  );
}
