import { useEffect, useMemo, useState, type FormEvent } from 'react';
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
  Plus,
  Search,
  ShieldCheck,
  UserMinus,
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
import {
  ACADEMIC_YEARS,
  MEMBER_DESIGNATION_TAGS,
  getSampleAlumniForClub,
  getSampleMembersByYear,
  type ClubAdminSampleMember,
} from '@/data/clubAdminDemoData';
import { getClubById, getClubRoster } from '@/services/clubAdminPortal';
import { formatIsoDate } from '@/utils/permissions';

type YearCohortKey = 'Alumni' | '4th Year' | '3rd Year' | '2nd Year' | '1st Year' | 'Other';

const ORDERED_COHORTS: readonly Exclude<YearCohortKey, 'Other'>[] = [
  'Alumni',
  '4th Year',
  '3rd Year',
  '2nd Year',
  '1st Year',
];

function resolveCohort(raw: string): YearCohortKey {
  const n = raw.toLowerCase();
  if (n.includes('alumni') || n.includes('graduat')) return 'Alumni';
  if (n.includes('4th') || n.includes('final')) return '4th Year';
  if (n.includes('3rd')) return '3rd Year';
  if (n.includes('2nd')) return '2nd Year';
  if (n.includes('1st')) return '1st Year';
  return 'Other';
}

interface RosterViewItem {
  id: string;
  userId: string;
  name: string;
  avatarInitials: string;
  department: string;
  year: string;
  alumniBatch?: string;
  designation: string;
  team: string;
  email: string;
  rollNumber?: string;
  joinedAt: string;
  role: 'member' | 'club_admin';
  highlights: string[];
  isDemo: boolean;
}

export function ClubAdminMembersPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const {
    state,
    updateMemberDesignation,
    updateMemberStatus,
  } = usePlatform();

  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<RosterViewItem | null>(null);
  const [tagDraft, setTagDraft] = useState('Core Member');
  const [confirmRemove, setConfirmRemove] = useState(false);

  // Local club-scoped prototype additions & sample overrides
  const [addedLocalMembers, setAddedLocalMembers] = useState<RosterViewItem[]>([]);
  const [sampleTagOverrides, setSampleTagOverrides] = useState<Record<string, string>>({});
  const [hiddenSampleIds, setHiddenSampleIds] = useState<string[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [addUserId, setAddUserId] = useState('');
  const [addDesignation, setAddDesignation] = useState<string>('Member');
  const [addTeam, setAddTeam] = useState('Core Team');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    setQuery('');
    setCollapsed({});
    setSelected(null);
    setConfirmRemove(false);
    setAddedLocalMembers([]);
    setSampleTagOverrides({});
    setHiddenSampleIds([]);
  }, [clubId]);

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const activeRoster = useMemo(
    () => getClubRoster(state, clubId).filter((r) => r.membership.status === 'active'),
    [state, clubId]
  );

  // Eligible existing NITR students not yet in this club
  const candidateStudents = useMemo(() => {
    const existingIds = new Set([
      ...activeRoster.map((r) => r.user.id),
      ...addedLocalMembers.map((m) => m.userId),
    ]);
    return state.users.filter(
      (u) => u.platformRole === 'student' && u.accountStatus !== 'inactive' && !existingIds.has(u.id)
    );
  }, [state.users, activeRoster, addedLocalMembers]);

  const sampleAlumni: ClubAdminSampleMember[] = useMemo(
    () => getSampleAlumniForClub(clubId),
    [clubId]
  );

  const sampleYearMembers: ClubAdminSampleMember[] = useMemo(
    () => getSampleMembersByYear(clubId),
    [clubId]
  );

  const members = useMemo<RosterViewItem[]>(() => {
    const realItems: RosterViewItem[] = activeRoster.map(({ membership, user }) => ({
      id: membership.id,
      userId: user.id,
      name: user.name,
      avatarInitials: user.avatarInitials,
      department: user.department,
      year: user.year,
      designation: membership.designation,
      team: membership.role === 'club_admin' ? 'Executive Body' : user.department,
      email: user.email,
      rollNumber: user.rollNumber,
      joinedAt: membership.joinedAt,
      role: membership.role,
      highlights: state.tasks
        .filter((t) => t.clubId === clubId && t.assignedToUserId === user.id && t.status === 'Completed')
        .map((t) => t.title),
      isDemo: false,
    }));

    const existingItems = [...realItems, ...addedLocalMembers];

    const supplementedYears: RosterViewItem[] = [];
    for (const yr of ACADEMIC_YEARS) {
      const existingCount = existingItems.filter((m) => resolveCohort(m.year) === yr).length;
      const needed = Math.max(0, (yr === '1st Year' ? 4 : 3) - existingCount);
      if (needed > 0) {
        sampleYearMembers
          .filter((s) => s.year === yr && !hiddenSampleIds.includes(s.id))
          .slice(0, needed)
          .forEach((s) => {
            supplementedYears.push({
              id: s.id,
              userId: s.id,
              name: s.name,
              avatarInitials: s.avatarInitials,
              department: s.department,
              year: s.year,
              designation: sampleTagOverrides[s.id] ?? s.designation,
              team: s.team,
              email: s.email,
              joinedAt: s.joinedAt,
              role: s.role,
              highlights: s.highlights,
              isDemo: true,
            });
          });
      }
    }

    const alumniItems: RosterViewItem[] = sampleAlumni
      .filter((a) => !hiddenSampleIds.includes(a.id))
      .map((a) => ({
        id: a.id,
        userId: a.id,
        name: a.name,
        avatarInitials: a.avatarInitials,
        department: a.department,
        year: a.year,
        alumniBatch: a.alumniBatch,
        designation: sampleTagOverrides[a.id] ?? a.designation,
        team: a.team,
        email: a.email,
        joinedAt: a.joinedAt,
        role: a.role,
        highlights: a.highlights,
        isDemo: true,
      }));

    return [...existingItems, ...supplementedYears, ...alumniItems];
  }, [
    activeRoster,
    addedLocalMembers,
    sampleAlumni,
    sampleYearMembers,
    sampleTagOverrides,
    hiddenSampleIds,
    state.tasks,
    clubId,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        m.team.toLowerCase().includes(q) ||
        m.year.toLowerCase().includes(q)
    );
  }, [members, query]);

  const groups = useMemo(() => {
    const buckets: Record<YearCohortKey, RosterViewItem[]> = {
      Alumni: [],
      '4th Year': [],
      '3rd Year': [],
      '2nd Year': [],
      '1st Year': [],
      Other: [],
    };
    for (const m of filtered) {
      buckets[resolveCohort(m.year)].push(m);
    }
    const list: Array<{ key: YearCohortKey; items: RosterViewItem[] }> =
      ORDERED_COHORTS.map((key) => ({ key, items: buckets[key] }));
    if (buckets.Other.length > 0) list.push({ key: 'Other', items: buckets.Other });
    return query.trim() ? list.filter((g) => g.items.length > 0) : list;
  }, [filtered, query]);

  if (!club) return null;

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const openProfile = (m: RosterViewItem) => {
    setSelected(m);
    setTagDraft(m.designation);
    setConfirmRemove(false);
  };

  const handleAddMember = (e: FormEvent) => {
    e.preventDefault();
    const picked = state.users.find((u) => u.id === (addUserId || candidateStudents[0]?.id));
    if (!picked) return;
    setAddedLocalMembers((prev) => [
      ...prev,
      {
        id: `local-mem-${picked.id}-${Date.now()}`,
        userId: picked.id,
        name: picked.name,
        avatarInitials: picked.avatarInitials,
        department: picked.department,
        year: picked.year,
        designation: addDesignation,
        team: addTeam.trim() || 'Core Team',
        email: picked.email,
        rollNumber: picked.rollNumber,
        joinedAt: new Date().toISOString().slice(0, 10),
        role: 'member',
        highlights: [],
        isDemo: true,
      },
    ]);
    notify(`Added ${picked.name} to ${club.name} (${addDesignation}) in prototype state.`);
    setAddOpen(false);
    setAddUserId('');
  };

  const handleSaveTag = () => {
    if (!selected) return;
    if (!selected.isDemo) {
      const res = updateMemberDesignation(clubId, selected.id, tagDraft);
      notify(res.message);
      if (res.ok) setSelected({ ...selected, designation: tagDraft });
    } else {
      setAddedLocalMembers((prev) =>
        prev.map((m) => (m.id === selected.id ? { ...m, designation: tagDraft } : m))
      );
      setSampleTagOverrides((prev) => ({ ...prev, [selected.id]: tagDraft }));
      setSelected({ ...selected, designation: tagDraft });
      notify(`Updated designation tag to "${tagDraft}" (sample record).`);
    }
  };

  const handleConfirmRemove = () => {
    if (!selected) return;
    if (!selected.isDemo) {
      const res = updateMemberStatus(clubId, selected.id, 'inactive');
      notify(res.message);
    } else {
      setAddedLocalMembers((prev) => prev.filter((m) => m.id !== selected.id));
      setHiddenSampleIds((prev) => [...prev, selected.id]);
      notify(`Removed ${selected.name} from ${club.name} view (student account preserved).`);
    }
    setConfirmRemove(false);
    setSelected(null);
  };

  return (
    <ContentContainer size="narrow" className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Members"
        description={`Vertical alumni and year-wise roster for ${club.name}. Add students, assign designation tags, or remove members without deleting their portal account.`}
        actions={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setAddUserId(candidateStudents[0]?.id ?? '');
              setAddOpen(true);
            }}
            disabled={candidateStudents.length === 0}
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>Add Member</span>
          </Button>
        }
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
        <p>
          <strong>Prototype Note:</strong> Entries tagged <em>Sample</em> are
          demo alumni records or local additions. Removing a member archives only
          their {club.name} membership — their student portal account remains intact.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52627A]" strokeWidth={1.75} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, branch, tag, or year..."
            aria-label="Search club members"
            className="h-10 w-full rounded-lg border border-[#DCE3EE] bg-white pr-9 pl-9 text-sm text-[#0F1B2D] focus:border-[#3B6EA5] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-full p-1 text-[#52627A]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <p className="text-xs text-[#52627A] tabular-nums">
          <strong className="text-[#0F1B2D]">{filtered.length}</strong> total entries
        </p>
      </div>

      {/* Vertical Cohorts: Alumni -> 4th -> 3rd -> 2nd -> 1st */}
      {groups.length === 0 ? (
        <EmptyState icon={Users} title="No members match" description="Try another search query." />
      ) : (
        <div className="space-y-8">
          {groups.map(({ key, items }) => {
            const isCollapsed = Boolean(collapsed[key]);
            const isAlumni = key === 'Alumni';
            return (
              <section key={key} className="space-y-3">
                <button
                  type="button"
                  onClick={() => setCollapsed((p) => ({ ...p, [key]: !p[key] }))}
                  aria-expanded={!isCollapsed}
                  className="group flex w-full cursor-pointer items-center justify-between gap-4 border-b-2 border-[#132542]/15 pb-3 text-left hover:border-[#3B6EA5]/50"
                >
                  <div className="flex items-center gap-2.5">
                    {isAlumni && <GraduationCap className="h-5 w-5 text-[#132542]" strokeWidth={1.75} />}
                    <h2 className="font-editorial text-2xl font-semibold text-[#0F1B2D]">{key}</h2>
                    <Badge variant={isAlumni ? 'navy' : 'outline'} className="tabular-nums">
                      {items.length}
                    </Badge>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-[#52627A] transition-transform ${isCollapsed ? '-rotate-90' : ''}`}
                    strokeWidth={1.75}
                  />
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
                        <p className="rounded-lg border border-dashed border-[#DCE3EE] bg-white px-4 py-4 text-xs text-[#52627A]">
                          No members currently in {key}.
                        </p>
                      ) : (
                        <div className="relative ml-3 space-y-3 border-l-2 border-[#DCE3EE] pl-5 sm:ml-4 sm:pl-6">
                          {items.map((entry) => (
                            <div key={entry.id} className="relative">
                              <span
                                aria-hidden="true"
                                className={`absolute top-6 -left-[27px] h-2.5 w-2.5 rounded-full ring-4 ring-[#F5F8FC] sm:-left-[31px] ${
                                  isAlumni ? 'bg-[#060D1A]' : entry.role === 'club_admin' ? 'bg-[#132542]' : 'bg-[#3B6EA5]'
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => openProfile(entry)}
                                className="block w-full cursor-pointer text-left"
                              >
                                <Card className="group flex flex-col gap-3 p-4 transition-colors hover:border-[#3B6EA5]/50 sm:flex-row sm:items-center sm:justify-between">
                                  <div className="flex min-w-0 items-center gap-3.5">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#132542] text-xs font-semibold text-[#9FD0FF]">
                                      {entry.avatarInitials}
                                    </span>
                                    <div className="min-w-0">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <p className="truncate text-[15px] font-semibold text-[#0F1B2D] group-hover:text-[#3B6EA5]">
                                          {entry.name}
                                        </p>
                                        {entry.isDemo && <Badge variant="warning" className="text-[10px]">Sample</Badge>}
                                      </div>
                                      <p className="text-xs font-medium text-[#0F1B2D]/85">{entry.designation}</p>
                                      <p className="text-xs text-[#52627A]">
                                        {entry.department}
                                        {entry.alumniBatch ? ` · ${entry.alumniBatch}` : ` · ${entry.team}`}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex shrink-0 items-center gap-2">
                                    <Badge variant={isAlumni || entry.role === 'club_admin' ? 'navy' : 'outline'}>
                                      {isAlumni ? 'Alumni' : entry.role === 'club_admin' ? 'EB / Admin' : 'Member'}
                                    </Badge>
                                    <ChevronRight className="hidden h-4 w-4 text-[#52627A]/60 sm:block" strokeWidth={1.75} />
                                  </div>
                                </Card>
                              </button>
                            </div>
                          ))}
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

      {/* Member Management & Profile Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="top-1/2 max-h-[88vh] max-w-lg -translate-y-1/2 overflow-y-auto p-0">
          {selected && (
            <>
              <div className="bg-[#060D1A] px-6 py-5 text-white">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#9FD0FF]/35 bg-[#132542] text-lg font-bold text-[#9FD0FF]">
                    {selected.avatarInitials}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="ice">{selected.alumniBatch ? `Alumni · ${selected.alumniBatch}` : selected.year}</Badge>
                      {selected.isDemo && <Badge variant="warning">Sample Data</Badge>}
                    </div>
                    <DialogTitle className="mt-1.5 font-editorial text-2xl font-semibold text-white">
                      {selected.name}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-[#9FD0FF]">
                      {selected.designation} · {club.name}
                    </DialogDescription>
                  </div>
                </div>
              </div>

              <div className="space-y-5 p-6">
                <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <Building2 className="mt-0.5 h-4 w-4 text-[#3B6EA5]" strokeWidth={1.75} />
                    <div>
                      <dt className="text-[#52627A]">Branch</dt>
                      <dd className="font-semibold text-[#0F1B2D]">{selected.department}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Calendar className="mt-0.5 h-4 w-4 text-[#3B6EA5]" strokeWidth={1.75} />
                    <div>
                      <dt className="text-[#52627A]">Joined</dt>
                      <dd className="font-semibold text-[#0F1B2D]">{formatIsoDate(selected.joinedAt)}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 sm:col-span-2">
                    <Mail className="mt-0.5 h-4 w-4 text-[#3B6EA5]" strokeWidth={1.75} />
                    <div className="min-w-0">
                      <dt className="text-[#52627A]">Permitted EB Contact</dt>
                      <dd className="truncate font-semibold text-[#0F1B2D]">
                        {selected.email}
                        {selected.rollNumber ? ` · ${selected.rollNumber}` : ''}
                      </dd>
                    </div>
                  </div>
                </dl>

                {selected.highlights.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                      <Award className="h-3.5 w-3.5 text-[#3B6EA5]" />
                      <span>Contributions &amp; Tasks</span>
                    </h4>
                    <ul className="space-y-1.5 text-xs text-[#0F1B2D]">
                      {selected.highlights.map((h) => (
                        <li key={h} className="rounded-md border border-[#DCE3EE] bg-white px-3 py-2">{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Assign Designation Tag */}
                <div className="space-y-2 border-t border-[#DCE3EE] pt-4">
                  <label htmlFor="eb-tag" className="flex items-center gap-1.5 text-xs font-semibold text-[#0F1B2D]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#3B6EA5]" />
                    <span>Assign Membership Tag / Designation</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {MEMBER_DESIGNATION_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setTagDraft(tag)}
                        className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                          tagDraft === tag
                            ? 'border-[#132542] bg-[#132542] text-white'
                            : 'border-[#DCE3EE] bg-white text-[#52627A] hover:bg-[#EEF3F9]'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      id="eb-tag"
                      value={tagDraft}
                      onChange={(e) => setTagDraft(e.target.value)}
                      className="h-9 flex-1 rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
                    />
                    <Button type="button" size="sm" onClick={handleSaveTag}>
                      Save Tag
                    </Button>
                  </div>
                </div>

                {/* Remove Member Confirmation */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE3EE] pt-4">
                  {confirmRemove ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-[#B42318]">
                        Remove from {club.name}?
                      </span>
                      <Button type="button" variant="destructive" size="sm" onClick={handleConfirmRemove}>
                        Confirm Remove
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmRemove(false)}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="destructiveOutline"
                      size="sm"
                      onClick={() => setConfirmRemove(true)}
                    >
                      <UserMinus className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Remove from Club</span>
                    </Button>
                  )}
                  <Button type="button" variant="outline" size="sm" onClick={() => setSelected(null)}>
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Existing Student Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="top-1/2 max-w-md -translate-y-1/2 p-6">
          <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
            Add Existing Student
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs text-[#52627A]">
            Add a registered NIT Rourkela student to {club.name}. Their existing portal account is reused.
          </DialogDescription>
          <form onSubmit={handleAddMember} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="add-stu" className="block text-xs font-semibold text-[#0F1B2D]">Student</label>
              <select
                id="add-stu"
                value={addUserId || candidateStudents[0]?.id || ''}
                onChange={(e) => setAddUserId(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
              >
                {candidateStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.year} · {s.department})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="add-desig" className="block text-xs font-semibold text-[#0F1B2D]">Designation Tag</label>
              <select
                id="add-desig"
                value={addDesignation}
                onChange={(e) => setAddDesignation(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
              >
                {MEMBER_DESIGNATION_TAGS.map((tag) => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="add-team" className="block text-xs font-semibold text-[#0F1B2D]">Domain / Team</label>
              <input
                id="add-team"
                value={addTeam}
                onChange={(e) => setAddTeam(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Add Member</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
