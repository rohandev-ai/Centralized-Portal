import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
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
  getApplicationStatusTone,
  getStudentApplicationViews,
  type StudentApplicationView,
} from '@/services/studentPortal';
import type { ApplicationStatus } from '@/types/platform';
import { formatIsoDate, formatTimeAgo } from '@/utils/permissions';

const STATUS_FILTERS: readonly ('All' | ApplicationStatus)[] = [
  'All',
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Selected',
  'Rejected',
];

const TIMELINE_STAGES: readonly ApplicationStatus[] = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Selected',
];

function ApplicationTimeline({ status }: { status: ApplicationStatus }) {
  const isRejected = status === 'Rejected';
  const activeIdx = isRejected
    ? 1
    : Math.max(0, TIMELINE_STAGES.indexOf(status));

  return (
    <ol
      aria-label="Application status timeline"
      className="mt-3 flex flex-wrap items-center gap-2 text-[11px]"
    >
      {TIMELINE_STAGES.map((stage, idx) => {
        const done = !isRejected && idx <= activeIdx;
        const rejectedHere = isRejected && idx === 1;
        return (
          <li key={stage} className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium ${
                rejectedHere
                  ? 'border-[#B42318]/30 bg-[#FDF2F1] text-[#B42318]'
                  : done
                  ? 'border-[#17734A]/25 bg-[#ECF7F1] text-[#17734A]'
                  : 'border-[#DCE3EE] bg-[#F5F8FC] text-[#52627A]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  rejectedHere
                    ? 'bg-[#B42318]'
                    : done
                    ? 'bg-[#17734A]'
                    : 'bg-[#C4D0E1]'
                }`}
              />
              <span>{rejectedHere ? 'Rejected' : stage}</span>
            </span>
            {idx < TIMELINE_STAGES.length - 1 && (
              <span aria-hidden="true" className="h-px w-3 bg-[#DCE3EE]" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function StudentApplicationsPage() {
  const { state, currentUser } = usePlatform();
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [detail, setDetail] = useState<StudentApplicationView | null>(null);

  const views = useMemo(
    () => (currentUser ? getStudentApplicationViews(state, currentUser) : []),
    [state, currentUser]
  );

  const filtered = useMemo(
    () =>
      statusFilter === 'All'
        ? views
        : views.filter((v) => v.application.status === statusFilter),
    [views, statusFilter]
  );

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow="My Tracking"
        title="My Applications"
        description="Track every club induction application, review status, organizer remarks, and next steps. Membership is enabled only after final club confirmation."
        actions={
          <Button asChild size="sm">
            <Link to="/student/inductions">Browse Inductions</Link>
          </Button>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {STATUS_FILTERS.map((status) => {
          const count =
            status === 'All'
              ? views.length
              : views.filter((v) => v.application.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === status
                  ? 'border-[#132542] bg-[#132542] text-white'
                  : 'border-[#DCE3EE] bg-white text-[#52627A] hover:bg-[#EEF3F9] hover:text-[#0F1B2D]'
              }`}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={
            statusFilter === 'All'
              ? 'No applications submitted yet'
              : `No ${statusFilter.toLowerCase()} applications`
          }
          description="Explore open club inductions to submit your first application."
          action={
            <Button asChild size="sm">
              <Link to="/student/inductions">Explore Inductions</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const { application, club, induction, nextStep } = item;
            return (
              <Card key={application.id} className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={getApplicationStatusTone(application.status)}>
                        {application.status}
                      </Badge>
                      {application.membershipConfirmed && (
                        <Badge variant="success">Membership Confirmed</Badge>
                      )}
                      {club && <Badge variant="outline">{club.category}</Badge>}
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-[#0F1B2D]">
                        {club?.name ?? 'Campus Club'}
                      </h2>
                      <p className="text-xs text-[#52627A]">
                        {induction?.title ?? 'Induction Cycle'} · Submitted{' '}
                        {formatIsoDate(application.submittedAt)} · Updated{' '}
                        {formatTimeAgo(application.updatedAt)}
                      </p>
                      <ApplicationTimeline status={application.status} />
                    </div>
                    <p className="text-xs leading-relaxed text-[#52627A]">
                      <strong className="text-[#0F1B2D]">Next step:</strong>{' '}
                      {nextStep}
                    </p>
                    {application.remarks && (
                      <p className="rounded-md border border-[#DCE3EE] bg-[#F5F8FC] px-3 py-2 text-xs text-[#0F1B2D]">
                        <strong className="font-semibold">Club remarks:</strong>{' '}
                        {application.remarks}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDetail(item)}
                    >
                      View Submission
                    </Button>
                    {application.membershipConfirmed && club && (
                      <Button asChild variant="navy" size="sm">
                        <Link to={`/member/clubs/${club.id}`}>Open Workspace</Link>
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(detail)}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
      >
        <DialogContent className="top-1/2 max-h-[85vh] max-w-xl -translate-y-1/2 overflow-y-auto p-6">
          {detail && (
            <div className="space-y-4">
              <div>
                <Badge variant={getApplicationStatusTone(detail.application.status)}>
                  {detail.application.status}
                </Badge>
                <DialogTitle className="font-editorial mt-2 text-xl font-semibold text-[#0F1B2D]">
                  {detail.club?.name ?? 'Club Application'}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#52627A]">
                  {detail.induction?.title} · Submitted{' '}
                  {formatIsoDate(detail.application.submittedAt)}
                </DialogDescription>
              </div>

              <div className="space-y-3 border-t border-[#DCE3EE] pt-4 text-xs">
                <div>
                  <p className="font-semibold text-[#0F1B2D]">Why join</p>
                  <p className="mt-1 leading-relaxed text-[#52627A]">
                    {detail.application.whyJoin}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#0F1B2D]">Skills &amp; Interests</p>
                  <p className="mt-1 text-[#52627A]">{detail.application.skills}</p>
                </div>
                {detail.application.experience && (
                  <div>
                    <p className="font-semibold text-[#0F1B2D]">Experience</p>
                    <p className="mt-1 text-[#52627A]">
                      {detail.application.experience}
                    </p>
                  </div>
                )}
                {Object.entries(detail.application.customAnswers).map(([q, a]) => (
                  <div key={q}>
                    <p className="font-semibold text-[#0F1B2D]">{q}</p>
                    <p className="mt-1 text-[#52627A]">{a || '—'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
