import { useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileText, Info, Search } from 'lucide-react';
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
import {
  getSampleApplications,
  getSampleInductions,
} from '@/data/clubAdminDemoData';
import { getClubById } from '@/services/clubAdminPortal';
import { getApplicationStatusTone } from '@/services/studentPortal';
import type { ApplicationStatus, InductionApplication } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';

const STATUSES: readonly ApplicationStatus[] = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Selected',
  'Rejected',
];

interface DisplayApplication extends InductionApplication {
  isDemo?: boolean;
}

export function ClubAdminApplicationsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialInd = searchParams.get('induction') ?? 'all';

  const { state, updateApplicationStatus, confirmApplicantMembership } = usePlatform();

  const [inductionFilter, setInductionFilter] = useState(initialInd);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [demoOverrides, setDemoOverrides] = useState<
    Record<string, Partial<Pick<InductionApplication, 'status' | 'remarks' | 'membershipConfirmed'>>>
  >({});
  const [selected, setSelected] = useState<DisplayApplication | null>(null);
  const [statusDraft, setStatusDraft] = useState<ApplicationStatus>('Under Review');
  const [remarksDraft, setRemarksDraft] = useState('');
  const [designationDraft, setDesignationDraft] = useState('Core Member');
  const [feedback, setFeedback] = useState('');

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const inductions = useMemo(() => {
    const real = state.inductions.filter((i) => i.clubId === clubId);
    if (!club) return real;
    const sample = getSampleInductions(clubId, club.name, club.banner);
    const existingIds = new Set(real.map((i) => i.id));
    return [...real, ...sample.filter((s) => !existingIds.has(s.id))];
  }, [state.inductions, clubId, club]);

  const { clubApps, hasDemoApps } = useMemo<{
    clubApps: DisplayApplication[];
    hasDemoApps: boolean;
  }>(() => {
    const real: DisplayApplication[] = state.applications
      .filter((a) => a.clubId === clubId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((a) => ({ ...a, isDemo: false }));
    if (real.length >= 5) return { clubApps: real, hasDemoApps: false };
    const sup: DisplayApplication[] = getSampleApplications(clubId)
      .slice(0, 5 - real.length)
      .map((s) => ({ ...s, ...demoOverrides[s.id] }));
    return { clubApps: [...real, ...sup], hasDemoApps: sup.length > 0 };
  }, [state.applications, clubId, demoOverrides]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clubApps.filter((a) => {
      if (inductionFilter !== 'all' && a.inductionId !== inductionFilter) return false;
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.applicantName.toLowerCase().includes(q) ||
        a.rollNumber.toLowerCase().includes(q) ||
        a.department.toLowerCase().includes(q) ||
        a.skills.toLowerCase().includes(q)
      );
    });
  }, [clubApps, inductionFilter, query, statusFilter]);

  const openReview = (app: DisplayApplication) => {
    setSelected(app);
    setStatusDraft(app.status);
    setRemarksDraft(app.remarks);
    setDesignationDraft('Core Member');
  };

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const applyDecision = (
    app: DisplayApplication,
    nextStatus: ApplicationStatus,
    nextRemarks: string
  ) => {
    if (app.isDemo) {
      setDemoOverrides((prev) => ({
        ...prev,
        [app.id]: { ...prev[app.id], status: nextStatus, remarks: nextRemarks },
      }));
      setSelected({ ...app, status: nextStatus, remarks: nextRemarks });
      setStatusDraft(nextStatus);
      notify(`Updated sample application to "${nextStatus}" (local demo view only).`);
      return;
    }
    const res = updateApplicationStatus(app.id, nextStatus, nextRemarks);
    notify(res.message);
    if (res.ok) {
      setSelected({ ...app, status: nextStatus, remarks: nextRemarks });
      setStatusDraft(nextStatus);
    }
  };

  const quickDecision = (app: DisplayApplication, nextStatus: ApplicationStatus) => {
    applyDecision(app, nextStatus, remarksDraft || app.remarks);
  };

  if (!club) return null;

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Applications"
        description={`Review induction applications submitted exclusively to ${club.name}. Filter by induction cycle or review stage.`}
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      {hasDemoApps && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Rows labelled <em>Sample Data</em>{' '}
            demonstrate every review stage alongside real student applications.
          </p>
        </div>
      )}

      <Card className="space-y-3 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52627A]" strokeWidth={1.75} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search applicant, branch, or skills..."
              aria-label="Search applications"
              className="h-9 w-full rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] pr-3 pl-9 text-sm focus:border-[#3B6EA5] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by induction"
            value={inductionFilter}
            onChange={(e) => {
              const val = e.target.value;
              setInductionFilter(val);
              setSearchParams(val === 'all' ? {} : { induction: val });
            }}
            className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs font-medium text-[#0F1B2D] focus:border-[#3B6EA5] focus:outline-none"
          >
            <option value="all">All Induction Cycles</option>
            {inductions.map((ind) => (
              <option key={ind.id} value={ind.id}>{ind.title}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', ...STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`cursor-pointer rounded-md border px-3 py-1 text-xs font-medium ${
                statusFilter === s
                  ? 'border-[#132542] bg-[#132542] text-white'
                  : 'border-[#DCE3EE] bg-white text-[#52627A] hover:bg-[#EEF3F9]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications found"
          description="No induction applications match your current filter criteria."
        />
      ) : (
        <Card className="divide-y divide-[#DCE3EE]">
          {filtered.map((app) => {
            const ind = inductions.find((i) => i.id === app.inductionId);
            return (
              <div key={app.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-[#0F1B2D]">{app.applicantName}</p>
                    <Badge variant={getApplicationStatusTone(app.status)}>{app.status}</Badge>
                    {app.isDemo && <Badge variant="warning">Sample Data</Badge>}
                    {app.membershipConfirmed && <Badge variant="success">Confirmed Member</Badge>}
                  </div>
                  <p className="text-xs text-[#52627A]">
                    {app.department} · {app.year} · {ind?.title ?? 'Induction'} · Submitted {formatIsoDate(app.submittedAt)}
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => openReview(app)}>
                  Review Application
                </Button>
              </div>
            );
          })}
        </Card>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="top-1/2 max-h-[88vh] max-w-2xl -translate-y-1/2 overflow-y-auto p-6">
          {selected && (
            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={getApplicationStatusTone(selected.status)}>{selected.status}</Badge>
                  {selected.isDemo && <Badge variant="warning">Sample Data</Badge>}
                </div>
                <DialogTitle className="mt-2 font-editorial text-2xl font-semibold text-[#0F1B2D]">
                  {selected.applicantName}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#52627A]">
                  {selected.rollNumber} · {selected.email} · {selected.department} ({selected.year})
                </DialogDescription>
              </div>

              {/* Submitted Form Answers */}
              <div className="space-y-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs">
                <div>
                  <p className="font-semibold text-[#0F1B2D]">Why do you want to join?</p>
                  <p className="mt-0.5 text-[#52627A]">{selected.whyJoin}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#0F1B2D]">Skills &amp; Interests</p>
                  <p className="mt-0.5 text-[#52627A]">{selected.skills}</p>
                </div>
                {selected.experience && (
                  <div>
                    <p className="font-semibold text-[#0F1B2D]">Prior Experience</p>
                    <p className="mt-0.5 text-[#52627A]">{selected.experience}</p>
                  </div>
                )}
                {Object.entries(selected.customAnswers).map(([q, ans]) => (
                  <div key={q}>
                    <p className="font-semibold text-[#0F1B2D]">{q}</p>
                    <p className="mt-0.5 text-[#52627A]">{ans || '—'}</p>
                  </div>
                ))}
              </div>

              {/* Quick Stage Decisions */}
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => quickDecision(selected, 'Shortlisted')}>
                  Shortlist
                </Button>
                <Button type="button" variant="navy" size="sm" onClick={() => quickDecision(selected, 'Selected')}>
                  Mark Selected
                </Button>
                <Button type="button" variant="destructiveOutline" size="sm" onClick={() => quickDecision(selected, 'Rejected')}>
                  Reject
                </Button>
              </div>

              <div className="space-y-3 border-t border-[#DCE3EE] pt-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="eb-app-st" className="block text-xs font-semibold text-[#0F1B2D]">Stage / Status</label>
                    <select
                      id="eb-app-st"
                      value={statusDraft}
                      onChange={(e) => setStatusDraft(e.target.value as ApplicationStatus)}
                      className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm"
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="eb-app-rem" className="block text-xs font-semibold text-[#0F1B2D]">Internal Review Remarks</label>
                  <textarea
                    id="eb-app-rem"
                    rows={2}
                    value={remarksDraft}
                    onChange={(e) => setRemarksDraft(e.target.value)}
                    placeholder="Feedback or next-round notes..."
                    className="mt-1 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => applyDecision(selected, statusDraft, remarksDraft)}
                >
                  Save Decision &amp; Remarks
                </Button>
              </div>

              {selected.status === 'Selected' && !selected.membershipConfirmed && (
                <div className="space-y-2 rounded-[10px] border border-[#17734A]/25 bg-[#ECF7F1] p-4">
                  <p className="text-xs font-semibold text-[#17734A]">
                    Confirm Approved Membership (grants Club Member access on the same student account)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      value={designationDraft}
                      onChange={(e) => setDesignationDraft(e.target.value)}
                      placeholder="Designation tag"
                      className="h-9 flex-1 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs"
                    />
                    <Button
                      type="button"
                      variant="navy"
                      size="sm"
                      onClick={() => {
                        if (selected.isDemo) {
                          setDemoOverrides((prev) => ({
                            ...prev,
                            [selected.id]: { ...prev[selected.id], membershipConfirmed: true },
                          }));
                          notify(
                            `Marked ${selected.applicantName} as confirmed in local demo view only.`
                          );
                          setSelected(null);
                          return;
                        }
                        const res = confirmApplicantMembership(selected.id, designationDraft);
                        notify(res.message);
                        if (res.ok) setSelected(null);
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Confirm Member</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
