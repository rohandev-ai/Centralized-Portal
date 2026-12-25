import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Info,
  Mail,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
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
import { getDemoMembers, type DemoMemberEntry } from '@/data/memberDemoData';
import {
  getClubMemberDirectory,
  getMemberActiveClub,
} from '@/services/memberPortal';
import { formatIsoDate } from '@/utils/permissions';

type YearCohortKey =
  | 'Alumni'
  | '4th Year'
  | '3rd Year'
  | '2nd Year'
  | '1st Year'
  | 'Other';

const ORDERED_YEAR_COHORTS: readonly Exclude<YearCohortKey, 'Other'>[] = [
  'Alumni',
  '4th Year',
  '3rd Year',
  '2nd Year',
  '1st Year',
];

const YEAR_COHORT_DESCRIPTIONS: Record<YearCohortKey, string> = {
  Alumni: 'Graduated former members and mentors supporting the club',
  '4th Year': 'Senior cohort, Executive Body leads, and graduating coordinators',
  '3rd Year': 'Pre-final year coordinators and project leads',
  '2nd Year': 'Active sophomore builders, organizers, and contributors',
  '1st Year': 'Newly inducted members and trainees',
  Other: 'Additional member records',
};

function resolveYearCohort(rawYear: string): YearCohortKey {
  const normalized = rawYear.toLowerCase();
  if (normalized.includes('alumni') || normalized.includes('graduat')) {
    return 'Alumni';
  }
  if (normalized.includes('4th') || normalized.includes('final')) return '4th Year';
  if (normalized.includes('3rd')) return '3rd Year';
  if (normalized.includes('2nd')) return '2nd Year';
  if (normalized.includes('1st')) return '1st Year';
  return 'Other';
}

/**
 * Vertical Year-Wise University & Alumni Directory for the Club Member Dashboard.
 * Groups strictly stacked vertically in exact order:
 *   1. Alumni
 *   2. 4th Year
 *   3. 3rd Year
 *   4. 2nd Year
 *   5. 1st Year
 *
 * Every member row is clickable and opens a polished Member Profile dialog
 * without leaving the Members section or losing the selected club context.
 */
export function MemberDirectoryPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const { state, currentUser } = usePlatform();
  const [query, setQuery] = useState('');
  const [collapsedYears, setCollapsedYears] = useState<Record<string, boolean>>({});
  const [selectedMember, setSelectedMember] = useState<DemoMemberEntry | null>(
    null
  );

  useEffect(() => {
    setQuery('');
    setCollapsedYears({});
    setSelectedMember(null);
  }, [clubId]);

  const club = useMemo(
    () => getMemberActiveClub(state, clubId),
    [state, clubId]
  );

  // Combine real active members with clearly-labelled sample Alumni & student records.
  // Never mixes Alumni into the 4th Year cohort or overwrites real members.
  const { members, hasDemoMembers } = useMemo(() => {
    const real: DemoMemberEntry[] = getClubMemberDirectory(state, clubId).map(
      (m) => {
        const userRecord = state.users.find((u) => u.id === m.userId);
        const completed = state.tasks
          .filter(
            (t) =>
              t.clubId === clubId &&
              t.assignedToUserId === m.userId &&
              t.status === 'Completed'
          )
          .map((t) => t.title);
        // Only expose official institutional email for the signed-in user themselves
        // or active club executives (never exposing private contact details).
        const permittedEmail =
          m.userId === currentUser?.id || m.role === 'club_admin'
            ? userRecord?.email
            : undefined;
        return {
          ...m,
          team: m.role === 'club_admin' ? 'Executive Body' : m.department,
          contactEmail: permittedEmail,
          bio: userRecord?.bio,
          highlights: completed.length > 0 ? completed : undefined,
          isDemo: false,
        };
      }
    );

    const demoPool = getDemoMembers(clubId);
    const hasRealAlumni = real.some(
      (m) => resolveYearCohort(m.year) === 'Alumni'
    );
    const demoAlumni = hasRealAlumni
      ? []
      : demoPool.filter((m) => resolveYearCohort(m.year) === 'Alumni');
    const demoStudents =
      real.length >= 6
        ? []
        : demoPool
            .filter((m) => resolveYearCohort(m.year) !== 'Alumni')
            .slice(0, Math.max(0, 6 - real.length));

    const supplements = [...demoAlumni, ...demoStudents];
    return {
      members: [...real, ...supplements],
      hasDemoMembers: supplements.length > 0,
    };
  }, [state, clubId, currentUser]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        m.team.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.year.toLowerCase().includes(q) ||
        (m.alumniBatch?.toLowerCase().includes(q) ?? false)
    );
  }, [members, query]);

  const groupedCohorts = useMemo(() => {
    const buckets: Record<YearCohortKey, DemoMemberEntry[]> = {
      Alumni: [],
      '4th Year': [],
      '3rd Year': [],
      '2nd Year': [],
      '1st Year': [],
      Other: [],
    };

    for (const member of filtered) {
      buckets[resolveYearCohort(member.year)].push(member);
    }

    for (const key of Object.keys(buckets) as YearCohortKey[]) {
      buckets[key].sort((a, b) => {
        if (key === 'Alumni' && a.alumniBatch && b.alumniBatch) {
          const cmp = b.alumniBatch.localeCompare(a.alumniBatch);
          if (cmp !== 0) return cmp;
        }
        if (a.role !== b.role) return a.role === 'club_admin' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
    }

    const sections: Array<{ key: YearCohortKey; items: DemoMemberEntry[] }> =
      ORDERED_YEAR_COHORTS.map((key) => ({ key, items: buckets[key] }));

    if (buckets.Other.length > 0) {
      sections.push({ key: 'Other', items: buckets.Other });
    }

    return query.trim()
      ? sections.filter((section) => section.items.length > 0)
      : sections;
  }, [filtered, query]);

  const toggleCohort = (yearKey: YearCohortKey) => {
    setCollapsedYears((prev) => ({ ...prev, [yearKey]: !prev[yearKey] }));
  };

  if (!club) return null;

  return (
    <ContentContainer size="narrow" className="space-y-6">
      <PageHeader
        eyebrow={`${club.name} · Directory`}
        title="Members"
        description={`University & alumni directory for ${club.name}, organized vertically from Alumni down to 1st Year. Click any member to inspect their profile.`}
      />

      {hasDemoMembers && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
            strokeWidth={1.75}
          />
          <p>
            <strong>Prototype Preview:</strong> Members marked{' '}
            <em>Sample</em> are demo alumni and student records for visual
            testing — they are not actual NIT Rourkela club members.
          </p>
        </div>
      )}

      {/* Member Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52627A]"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, alumni batch, designation, or team..."
            aria-label="Search club members"
            className="h-10 w-full rounded-lg border border-[#DCE3EE] bg-white pr-9 pl-9 text-sm text-[#0F1B2D] placeholder:text-[#52627A]/70 focus:border-[#3B6EA5] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#52627A] hover:bg-[#EEF3F9] hover:text-[#0F1B2D]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <p className="text-xs text-[#52627A] tabular-nums">
          <strong className="font-semibold text-[#0F1B2D]">
            {filtered.length}
          </strong>{' '}
          {filtered.length === 1 ? 'member' : 'members'} across{' '}
          {groupedCohorts.filter((c) => c.items.length > 0).length} active{' '}
          {groupedCohorts.filter((c) => c.items.length > 0).length === 1
            ? 'group'
            : 'groups'}
        </p>
      </div>

      {/* Vertical Cohorts: Alumni -> 4th Year -> 3rd Year -> 2nd Year -> 1st Year */}
      {groupedCohorts.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching members found"
          description={`No members in ${club.name} match "${query}".`}
        />
      ) : (
        <div className="space-y-8">
          {groupedCohorts.map(({ key, items }) => {
            const isCollapsed = Boolean(collapsedYears[key]);
            const isAlumni = key === 'Alumni';
            return (
              <section
                key={key}
                aria-labelledby={`cohort-heading-${key.replace(/\s+/g, '-')}`}
                className="space-y-3"
              >
                <button
                  type="button"
                  onClick={() => toggleCohort(key)}
                  aria-expanded={!isCollapsed}
                  className={`group flex w-full cursor-pointer items-center justify-between gap-4 border-b-2 pb-3 text-left transition-colors ${
                    isAlumni
                      ? 'border-[#132542]/35 hover:border-[#132542]'
                      : 'border-[#132542]/15 hover:border-[#3B6EA5]/55'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {isAlumni && (
                        <GraduationCap
                          className="h-5 w-5 shrink-0 text-[#132542]"
                          strokeWidth={1.75}
                        />
                      )}
                      <h2
                        id={`cohort-heading-${key.replace(/\s+/g, '-')}`}
                        className="font-editorial text-2xl font-semibold tracking-[-0.015em] text-[#0F1B2D]"
                      >
                        {key}
                      </h2>
                      <Badge
                        variant={isAlumni ? 'navy' : 'outline'}
                        className="tabular-nums"
                      >
                        {items.length} {items.length === 1 ? 'member' : 'members'}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-[#52627A]">
                      {YEAR_COHORT_DESCRIPTIONS[key]}
                    </p>
                  </div>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE3EE] bg-white text-[#52627A] transition-colors group-hover:border-[#3B6EA5]/40 group-hover:text-[#0F1B2D]">
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isCollapsed ? '-rotate-90' : 'rotate-0'
                      }`}
                      strokeWidth={1.75}
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
                      className="overflow-hidden"
                    >
                      {items.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-[#DCE3EE] bg-white px-4 py-5 text-xs text-[#52627A]">
                          No members currently recorded in {key} for {club.name}.
                        </p>
                      ) : (
                        <div className="relative ml-3 space-y-3 border-l-2 border-[#DCE3EE] pl-5 sm:ml-4 sm:pl-6">
                          {items.map((entry) => {
                            const isMe = entry.userId === currentUser?.id;
                            const entryIsAlumni =
                              resolveYearCohort(entry.year) === 'Alumni';
                            return (
                              <div key={entry.membershipId} className="relative">
                                <span
                                  aria-hidden="true"
                                  className={`absolute top-6 -left-[27px] h-2.5 w-2.5 rounded-full ring-4 ring-[#F5F8FC] sm:-left-[31px] ${
                                    entryIsAlumni
                                      ? 'bg-[#060D1A]'
                                      : entry.role === 'club_admin'
                                      ? 'bg-[#132542]'
                                      : 'bg-[#3B6EA5]'
                                  }`}
                                />

                                <button
                                  type="button"
                                  onClick={() => setSelectedMember(entry)}
                                  aria-label={`View profile for ${entry.name}`}
                                  className="block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B6EA5]"
                                >
                                  <Card
                                    className={`group flex flex-col gap-3 p-4 transition-all sm:flex-row sm:items-center sm:justify-between ${
                                      isMe
                                        ? 'border-[#3B6EA5]/45 bg-[#EEF3F9]/60 hover:border-[#3B6EA5]'
                                        : 'hover:border-[#3B6EA5]/45 hover:bg-white hover:shadow-sm'
                                    }`}
                                  >
                                    <div className="flex min-w-0 items-center gap-3.5">
                                      <span
                                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] text-xs font-semibold tracking-[0.04em] transition-transform duration-200 group-hover:scale-[1.03] ${
                                          entryIsAlumni
                                            ? 'bg-[#060D1A] text-[#9FD0FF] ring-1 ring-[#9FD0FF]/35'
                                            : 'bg-[#132542] text-[#9FD0FF]'
                                        }`}
                                      >
                                        {entry.avatarInitials}
                                      </span>
                                      <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <p className="truncate text-[15px] font-semibold text-[#0F1B2D] transition-colors group-hover:text-[#3B6EA5]">
                                            {entry.name}
                                          </p>
                                          {isMe && (
                                            <span className="text-[11px] font-semibold text-[#3B6EA5]">
                                              (You)
                                            </span>
                                          )}
                                          {entry.isDemo && (
                                            <Badge
                                              variant="warning"
                                              className="text-[10px]"
                                            >
                                              Sample
                                            </Badge>
                                          )}
                                        </div>
                                        <p className="mt-0.5 text-xs font-medium text-[#0F1B2D]/85">
                                          {entry.designation}
                                        </p>
                                        <p className="mt-0.5 text-xs text-[#52627A]">
                                          {entry.team}
                                          {entry.alumniBatch
                                            ? ` · ${entry.alumniBatch}`
                                            : entry.team !== entry.department &&
                                              entry.department
                                            ? ` · ${entry.department}`
                                            : ''}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-3 sm:justify-end">
                                      <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end sm:gap-1">
                                        <Badge
                                          variant={
                                            entryIsAlumni ||
                                            entry.role === 'club_admin'
                                              ? 'navy'
                                              : 'outline'
                                          }
                                        >
                                          {entryIsAlumni ? (
                                            'Alumni'
                                          ) : entry.role === 'club_admin' ? (
                                            <span className="inline-flex items-center gap-1">
                                              <ShieldCheck
                                                className="h-3 w-3"
                                                strokeWidth={1.75}
                                              />
                                              EB / Admin
                                            </span>
                                          ) : (
                                            'Member'
                                          )}
                                        </Badge>
                                        <span className="text-[11px] text-[#52627A]">
                                          Joined {formatIsoDate(entry.joinedAt)}
                                        </span>
                                      </div>
                                      <ChevronRight
                                        aria-hidden="true"
                                        className="hidden h-4 w-4 text-[#52627A]/60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#3B6EA5] sm:block"
                                        strokeWidth={1.75}
                                      />
                                    </div>
                                  </Card>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            );
          })}
        </div>
      )}

      {/* Clickable Member Profile Detail Dialog */}
      <Dialog
        open={Boolean(selectedMember)}
        onOpenChange={(open) => {
          if (!open) setSelectedMember(null);
        }}
      >
        <DialogContent className="top-1/2 max-h-[88vh] max-w-xl -translate-y-1/2 overflow-y-auto p-0">
          {selectedMember && (
            <>
              <div className="border-b border-[#DCE3EE] bg-[#060D1A] px-6 py-6 text-white">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#9FD0FF]/35 bg-[#132542] text-xl font-bold tracking-[0.04em] text-[#9FD0FF]">
                    {selectedMember.avatarInitials}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="ice">
                        {resolveYearCohort(selectedMember.year) === 'Alumni'
                          ? selectedMember.alumniBatch
                            ? `Alumni · ${selectedMember.alumniBatch}`
                            : 'Alumni'
                          : selectedMember.year}
                      </Badge>
                      {selectedMember.role === 'club_admin' && (
                        <Badge variant="navy" className="border border-white/20">
                          EB / Admin
                        </Badge>
                      )}
                      {selectedMember.isDemo && (
                        <Badge variant="warning">Sample Data</Badge>
                      )}
                    </div>
                    <DialogTitle className="mt-2 font-editorial text-2xl leading-tight font-semibold text-white">
                      {selectedMember.name}
                    </DialogTitle>
                    <DialogDescription className="mt-1 text-xs font-medium text-[#9FD0FF]">
                      {selectedMember.designation} · {club.name}
                    </DialogDescription>
                  </div>
                </div>
              </div>

              <div className="space-y-5 p-6">
                {selectedMember.bio && (
                  <p className="text-sm leading-relaxed text-[#52627A]">
                    {selectedMember.bio}
                  </p>
                )}

                <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
                  <div className="flex items-start gap-2.5">
                    <Building2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
                      strokeWidth={1.75}
                    />
                    <div>
                      <dt className="text-[#52627A]">Branch / Department</dt>
                      <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
                        {selectedMember.department}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <GraduationCap
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
                      strokeWidth={1.75}
                    />
                    <div>
                      <dt className="text-[#52627A]">Standing</dt>
                      <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
                        {resolveYearCohort(selectedMember.year) === 'Alumni'
                          ? selectedMember.alumniBatch
                            ? `Alumni (${selectedMember.alumniBatch})`
                            : 'Alumni'
                          : selectedMember.year}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Users
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
                      strokeWidth={1.75}
                    />
                    <div>
                      <dt className="text-[#52627A]">Club &amp; Team</dt>
                      <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
                        {club.name} — {selectedMember.team}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Calendar
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
                      strokeWidth={1.75}
                    />
                    <div>
                      <dt className="text-[#52627A]">Joined</dt>
                      <dd className="mt-0.5 font-semibold text-[#0F1B2D]">
                        {formatIsoDate(selectedMember.joinedAt)}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 sm:col-span-2">
                    <Mail
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]"
                      strokeWidth={1.75}
                    />
                    <div className="min-w-0">
                      <dt className="text-[#52627A]">
                        Permitted Contact (Official Email)
                      </dt>
                      <dd className="mt-0.5 truncate font-semibold text-[#0F1B2D]">
                        {selectedMember.contactEmail
                          ? selectedMember.contactEmail
                          : `Available via club office (${club.contactEmail})`}
                      </dd>
                    </div>
                  </div>
                </dl>

                {selectedMember.highlights &&
                  selectedMember.highlights.length > 0 && (
                    <div className="space-y-2.5">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                        <Award
                          className="h-3.5 w-3.5 text-[#3B6EA5]"
                          strokeWidth={1.75}
                        />
                        <span>Contributions &amp; Highlights</span>
                      </h4>
                      <ul className="space-y-1.5 text-xs text-[#0F1B2D]">
                        {selectedMember.highlights.map((item) => (
                          <li
                            key={item}
                            className="rounded-md border border-[#DCE3EE] bg-white px-3 py-2"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE3EE] pt-4">
                  <span className="text-[11px] text-[#52627A]">
                    {selectedMember.isDemo
                      ? 'Sample profile for prototype demonstration.'
                      : 'Private phone numbers and roll numbers remain hidden.'}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedMember(null)}
                  >
                    Back to Members
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
