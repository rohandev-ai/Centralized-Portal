import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Info,
  Mail,
  MapPin,
  Plus,
  Search,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { ClubEmblem } from '@/components/ClubEmblem';
import {
  ContentContainer,
  EmptyState,
  PageHeader,
} from '@/components/dashboard';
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
import { getSampleClubMeta } from '@/data/clubAdminDemoData';
import {
  getSamplePendingClubRequests,
  type ClubGovernanceStatus,
} from '@/data/superAdminDemoData';
import {
  SOCIETY_CATEGORIES,
  type ClubEmblemKind,
  type InductionOpenStatus,
  type SocietyCategory,
} from '@/types/platform';

interface UnifiedClubItem {
  id: string;
  name: string;
  monogram: string;
  emblem: ClubEmblemKind;
  category: SocietyCategory;
  shortIntro: string;
  fullDescription: string;
  facultyAdvisor: string;
  advisorIsSample: boolean;
  contactEmail: string;
  meetingVenue: string;
  foundedYear: string;
  inductionStatus?: InductionOpenStatus;
  memberCount: number;
  eventCount: number;
  assignedAdmins: Array<{ name: string; email: string; designation: string }>;
  status: ClubGovernanceStatus;
  isVisible: boolean;
  requestedBy?: string;
  submittedAt?: string;
  isDemo: boolean;
}

interface PendingConfirmAction {
  club: UnifiedClubItem;
  nextStatus: ClubGovernanceStatus;
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
}

function statusBadgeVariant(status: ClubGovernanceStatus) {
  switch (status) {
    case 'Active':
      return 'success' as const;
    case 'Pending':
      return 'warning' as const;
    case 'Suspended':
    case 'Rejected':
      return 'danger' as const;
    default:
      return 'default' as const;
  }
}

export function SuperAdminClubsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status');
  const { state, createClub, updateClubGovernance } = usePlatform();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | SocietyCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ClubGovernanceStatus>(
    initialStatus && ['Active', 'Pending', 'Inactive', 'Suspended', 'Rejected'].includes(initialStatus)
      ? (initialStatus as ClubGovernanceStatus)
      : 'ALL'
  );

  const [realStatusOverrides, setRealStatusOverrides] = useState<
    Record<string, ClubGovernanceStatus>
  >({});
  const [demoStatusOverrides, setDemoStatusOverrides] = useState<
    Record<string, ClubGovernanceStatus>
  >({});

  const [detail, setDetail] = useState<UnifiedClubItem | null>(null);
  const [confirmAction, setConfirmAction] = useState<PendingConfirmAction | null>(null);
  const [creating, setCreating] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Create new club form
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SocietyCategory>('Technical');
  const [intro, setIntro] = useState('');
  const [venue, setVenue] = useState('Student Activity Centre');
  const [email, setEmail] = useState('');
  const [indStatus, setIndStatus] = useState<InductionOpenStatus>('OPEN');

  const sampleRequests = useMemo(() => getSamplePendingClubRequests(), []);

  const allClubs = useMemo<UnifiedClubItem[]>(() => {
    const realItems: UnifiedClubItem[] = state.clubs.map((club) => {
      const sampleMeta = getSampleClubMeta(club.id);
      const assignedAdmins = state.memberships
        .filter((m) => m.clubId === club.id && m.status === 'active' && m.role === 'club_admin')
        .map((m) => {
          const user = state.users.find((u) => u.id === m.userId);
          return {
            name: user?.name ?? 'Authorized EB',
            email: user?.email ?? '',
            designation: m.designation,
          };
        });

      const derived: ClubGovernanceStatus =
        realStatusOverrides[club.id] ??
        (!club.sacApproved ? 'Pending' : club.isVisible ? 'Active' : 'Inactive');

      return {
        id: club.id,
        name: club.name,
        monogram: club.monogram,
        emblem: club.emblem,
        category: club.category,
        shortIntro: club.shortIntro,
        fullDescription: club.fullDescription,
        facultyAdvisor: club.facultyAdvisor || sampleMeta.facultyAdvisor,
        advisorIsSample: !club.facultyAdvisor,
        contactEmail: club.contactEmail,
        meetingVenue: club.meetingVenue,
        foundedYear: club.foundedYear,
        inductionStatus: club.inductionStatus,
        memberCount: state.memberships.filter(
          (m) => m.clubId === club.id && m.status === 'active'
        ).length,
        eventCount: state.events.filter((e) => e.clubId === club.id && !e.archived).length,
        assignedAdmins,
        status: derived,
        isVisible: club.isVisible,
        isDemo: false,
      };
    });

    const demoItems: UnifiedClubItem[] = sampleRequests.map((req) => ({
      id: req.id,
      name: req.name,
      monogram: req.monogram,
      emblem: req.emblem,
      category: req.category,
      shortIntro: req.shortIntro,
      fullDescription: req.fullDescription,
      facultyAdvisor: req.facultyAdvisor,
      advisorIsSample: true,
      contactEmail: req.contactEmail,
      meetingVenue: req.meetingVenue,
      foundedYear: req.foundedYear,
      memberCount: 0,
      eventCount: 0,
      assignedAdmins: [],
      status: demoStatusOverrides[req.id] ?? req.status,
      isVisible: (demoStatusOverrides[req.id] ?? req.status) === 'Active',
      requestedBy: req.requestedBy,
      submittedAt: req.submittedAt,
      isDemo: true,
    }));

    return [...demoItems, ...realItems].sort((a, b) => {
      if (a.status === 'Pending' && b.status !== 'Pending') return -1;
      if (b.status === 'Pending' && a.status !== 'Pending') return 1;
      return a.name.localeCompare(b.name);
    });
  }, [state.clubs, state.memberships, state.users, state.events, sampleRequests, realStatusOverrides, demoStatusOverrides]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allClubs.filter((c) => {
      if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.facultyAdvisor.toLowerCase().includes(q) ||
        c.shortIntro.toLowerCase().includes(q)
      );
    });
  }, [allClubs, query, categoryFilter, statusFilter]);

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const applyClubStatus = (club: UnifiedClubItem, nextStatus: ClubGovernanceStatus) => {
    if (club.isDemo) {
      setDemoStatusOverrides((p) => ({ ...p, [club.id]: nextStatus }));
      if (detail?.id === club.id) {
        setDetail({ ...club, status: nextStatus, isVisible: nextStatus === 'Active' });
      }
      notify(`Sample club request "${club.name}" marked as ${nextStatus} (demo state).`);
      return;
    }

    setRealStatusOverrides((p) => ({ ...p, [club.id]: nextStatus }));
    if (nextStatus === 'Active') {
      notify(updateClubGovernance(club.id, { sacApproved: true, isVisible: true }).message);
    } else if (nextStatus === 'Inactive' || nextStatus === 'Suspended') {
      notify(updateClubGovernance(club.id, { isVisible: false }).message);
    } else if (nextStatus === 'Rejected') {
      notify(updateClubGovernance(club.id, { sacApproved: false, isVisible: false }).message);
    }
    if (detail?.id === club.id) {
      setDetail({ ...club, status: nextStatus, isVisible: nextStatus === 'Active' });
    }
  };

  const requestStatusChange = (club: UnifiedClubItem, nextStatus: ClubGovernanceStatus) => {
    if (nextStatus === 'Active' && club.status === 'Pending') {
      applyClubStatus(club, 'Active');
      return;
    }
    setConfirmAction({
      club,
      nextStatus,
      title: `${nextStatus === 'Rejected' ? 'Reject' : nextStatus === 'Suspended' ? 'Suspend' : nextStatus === 'Inactive' ? 'Deactivate' : 'Activate'} ${club.name}?`,
      message:
        nextStatus === 'Suspended'
          ? `Suspending ${club.name} immediately hides it from public discovery until reinstated by Super Admin.`
          : nextStatus === 'Inactive'
          ? `Deactivating ${club.name} removes it from public listings while preserving its historical records.`
          : nextStatus === 'Rejected'
          ? `Rejecting this registration request records a declined status.`
          : `Activating ${club.name} makes the club visible and operational across the portal.`,
      confirmLabel:
        nextStatus === 'Rejected'
          ? 'Confirm Reject'
          : nextStatus === 'Suspended'
          ? 'Confirm Suspend'
          : nextStatus === 'Inactive'
          ? 'Confirm Deactivate'
          : 'Confirm Activate',
      destructive: nextStatus === 'Suspended' || nextStatus === 'Rejected' || nextStatus === 'Inactive',
    });
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !intro.trim()) return;
    const res = createClub({
      name,
      category,
      shortIntro: intro,
      meetingVenue: venue,
      contactEmail: email,
      inductionStatus: indStatus,
    });
    notify(res.message);
    if (res.ok) {
      setCreating(false);
      setName('');
      setIntro('');
      setEmail('');
    }
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="Central Administration"
        title="Clubs"
        description="Oversee every society on Campus Connect, review new club registration requests, inspect assigned Club Admins/EB, and manage governance status."
        actions={
          <Button type="button" size="sm" onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>Register Club</span>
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
          <strong>Prototype Note:</strong> Entries tagged <em>Sample Request</em> demonstrate
          pending club charter approvals without altering real clubs.
        </p>
      </div>

      {/* Filters */}
      <Card className="space-y-3 p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52627A]" strokeWidth={1.75} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search club name, category, or faculty advisor..."
              aria-label="Search clubs"
              className="h-9 w-full rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] pr-3 pl-9 text-sm focus:border-[#3B6EA5] focus:bg-white focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | SocietyCategory)}
            className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs font-medium"
          >
            <option value="ALL">All Categories</option>
            {SOCIETY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'Pending', 'Active', 'Inactive', 'Suspended', 'Rejected'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setSearchParams(st === 'ALL' ? {} : { status: st });
              }}
              className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-medium ${
                statusFilter === st
                  ? 'border-[#132542] bg-[#132542] text-white'
                  : 'border-[#DCE3EE] bg-white text-[#52627A] hover:bg-[#EEF3F9]'
              }`}
            >
              {st === 'ALL' ? 'All Statuses' : st}
            </button>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No clubs match your filter"
          description="Adjust search terms or select another status filter."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((club) => (
            <Card key={club.id} className="flex flex-col justify-between p-5">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="shrink-0 overflow-hidden rounded-lg [&_div]:h-10 [&_div]:w-10 [&_div]:rounded-lg [&_div]:border-[#DCE3EE]">
                      <ClubEmblem kind={club.emblem} monogram={club.monogram} variant="light" size="sm" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="truncate text-base font-semibold text-[#0F1B2D]">{club.name}</h2>
                        {club.isDemo && <Badge variant="warning">Sample Request</Badge>}
                      </div>
                      <p className="text-xs text-[#52627A]">{club.category}</p>
                    </div>
                  </div>
                  <Badge variant={statusBadgeVariant(club.status)}>{club.status}</Badge>
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-[#52627A]">
                  {club.shortIntro}
                </p>

                <div className="grid grid-cols-1 gap-1.5 rounded-lg bg-[#F5F8FC] px-3 py-2 text-[11px] text-[#52627A] sm:grid-cols-2">
                  <span className="flex items-center gap-1.5 truncate">
                    <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#3B6EA5]" />
                    <span className="truncate">{club.facultyAdvisor}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 shrink-0 text-[#3B6EA5]" />
                    {club.isDemo
                      ? `Requested by ${club.requestedBy ?? 'Student'}`
                      : `${club.assignedAdmins.length} EB Admin · ${club.memberCount} members`}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE3EE] pt-3.5">
                <div className="flex flex-wrap gap-1.5">
                  {club.status === 'Pending' ? (
                    <>
                      <Button type="button" variant="navy" size="sm" onClick={() => requestStatusChange(club, 'Active')}>
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Approve</span>
                      </Button>
                      <Button type="button" variant="destructiveOutline" size="sm" onClick={() => requestStatusChange(club, 'Rejected')}>
                        <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Reject</span>
                      </Button>
                    </>
                  ) : club.status === 'Active' ? (
                    <>
                      <Button type="button" variant="outline" size="sm" onClick={() => requestStatusChange(club, 'Inactive')}>
                        Deactivate
                      </Button>
                      <Button type="button" variant="destructiveOutline" size="sm" onClick={() => requestStatusChange(club, 'Suspended')}>
                        Suspend
                      </Button>
                    </>
                  ) : (
                    <Button type="button" variant="navy" size="sm" onClick={() => requestStatusChange(club, 'Active')}>
                      Activate
                    </Button>
                  )}
                </div>

                <Button type="button" variant="ghost" size="sm" onClick={() => setDetail(club)}>
                  Details
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Club Details Dialog */}
      <Dialog open={Boolean(detail)} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="top-1/2 max-h-[88vh] max-w-xl -translate-y-1/2 overflow-y-auto p-6">
          {detail && (
            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="shrink-0 overflow-hidden rounded-xl [&_div]:h-12 [&_div]:w-12 [&_div]:rounded-xl [&_div]:border-[#DCE3EE]">
                  <ClubEmblem kind={detail.emblem} monogram={detail.monogram} variant="light" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusBadgeVariant(detail.status)}>{detail.status}</Badge>
                    <Badge variant="outline">{detail.category}</Badge>
                    {detail.isDemo && <Badge variant="warning">Sample Request</Badge>}
                  </div>
                  <DialogTitle className="mt-1.5 font-editorial text-2xl font-semibold text-[#0F1B2D]">
                    {detail.name}
                  </DialogTitle>
                  <DialogDescription className="mt-1 text-sm leading-relaxed text-[#52627A]">
                    {detail.fullDescription}
                  </DialogDescription>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <UserCheck className="mt-0.5 h-4 w-4 text-[#3B6EA5]" />
                  <div>
                    <dt className="text-[#52627A]">Faculty Advisor</dt>
                    <dd className="font-semibold text-[#0F1B2D]">{detail.facultyAdvisor}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 text-[#3B6EA5]" />
                  <div className="min-w-0">
                    <dt className="text-[#52627A]">Official Contact Email</dt>
                    <dd className="truncate font-semibold text-[#0F1B2D]">{detail.contactEmail}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 text-[#3B6EA5]" />
                  <div>
                    <dt className="text-[#52627A]">Venue</dt>
                    <dd className="font-semibold text-[#0F1B2D]">{detail.meetingVenue}</dd>
                  </div>
                </div>
                <div>
                  <dt className="text-[#52627A]">Activity Summary</dt>
                  <dd className="font-semibold text-[#0F1B2D]">
                    {detail.memberCount} members · {detail.eventCount} events
                  </dd>
                </div>
              </dl>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                  Assigned Club Admins / EB ({detail.assignedAdmins.length})
                </h4>
                {detail.assignedAdmins.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[#DCE3EE] px-3 py-2.5 text-xs text-[#52627A]">
                    No active Club Admin / EB accounts assigned yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#DCE3EE] rounded-lg border border-[#DCE3EE]">
                    {detail.assignedAdmins.map((adm, i) => (
                      <li key={`${adm.email}-${i}`} className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
                        <div>
                          <p className="font-semibold text-[#0F1B2D]">{adm.name}</p>
                          <p className="text-[#52627A]">{adm.email}</p>
                        </div>
                        <Badge variant="navy">{adm.designation}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-[#DCE3EE] pt-4">
                {detail.status === 'Active' && (
                  <Button type="button" variant="destructiveOutline" size="sm" onClick={() => requestStatusChange(detail, 'Suspended')}>
                    Suspend Club
                  </Button>
                )}
                {detail.status !== 'Active' && (
                  <Button type="button" variant="navy" size="sm" onClick={() => requestStatusChange(detail, 'Active')}>
                    {detail.status === 'Pending' ? 'Approve Club' : 'Activate Club'}
                  </Button>
                )}
                <Button type="button" variant="outline" size="sm" onClick={() => setDetail(null)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={Boolean(confirmAction)} onOpenChange={(o) => !o && setConfirmAction(null)}>
        <DialogContent className="top-1/2 max-w-md -translate-y-1/2 p-6">
          {confirmAction && (
            <div className="space-y-4">
              <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
                {confirmAction.title}
              </DialogTitle>
              <DialogDescription className="text-sm text-[#52627A]">
                {confirmAction.message}
              </DialogDescription>
              <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setConfirmAction(null)}>
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={confirmAction.destructive ? 'destructive' : 'navy'}
                  onClick={() => {
                    applyClubStatus(confirmAction.club, confirmAction.nextStatus);
                    setConfirmAction(null);
                  }}
                >
                  {confirmAction.confirmLabel}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Register New Club Modal */}
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="top-1/2 max-w-lg -translate-y-1/2 p-6">
          <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
            Register New Club
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs text-[#52627A]">
            Adds a club to the central portal registry.
          </DialogDescription>
          <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="sa-c-name" className="block text-xs font-semibold text-[#0F1B2D]">Club Name *</label>
              <input id="sa-c-name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] px-3 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sa-c-cat" className="block text-xs font-semibold text-[#0F1B2D]">Category</label>
                <select id="sa-c-cat" value={category} onChange={(e) => setCategory(e.target.value as SocietyCategory)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm">
                  {SOCIETY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="sa-c-ind" className="block text-xs font-semibold text-[#0F1B2D]">Induction Status</label>
                <select id="sa-c-ind" value={indStatus} onChange={(e) => setIndStatus(e.target.value as InductionOpenStatus)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm">
                  <option value="OPEN">OPEN</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="sa-c-intro" className="block text-xs font-semibold text-[#0F1B2D]">Short Description *</label>
              <textarea id="sa-c-intro" required rows={2} value={intro} onChange={(e) => setIntro(e.target.value)} className="mt-1 w-full rounded-lg border border-[#DCE3EE] px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sa-c-venue" className="block text-xs font-semibold text-[#0F1B2D]">Venue</label>
                <input id="sa-c-venue" value={venue} onChange={(e) => setVenue(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] px-3 text-sm" />
              </div>
              <div>
                <label htmlFor="sa-c-email" className="block text-xs font-semibold text-[#0F1B2D]">Official Club Email</label>
                <input id="sa-c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] px-3 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setCreating(false)}>Cancel</Button>
              <Button type="submit" size="sm">Create Club</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
