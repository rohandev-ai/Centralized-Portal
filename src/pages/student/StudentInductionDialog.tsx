import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  FileCheck2,
  GraduationCap,
  Info,
  ListChecks,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePlatform } from '@/context/PlatformContext';
import {
  getDefaultInductionExtras,
  type InductionDetailExtras,
  type InductionLifecycleStatus,
} from '@/data/studentInductionDemoData';
import {
  getApplicationStatusTone,
  type StudentInductionView,
} from '@/services/studentPortal';
import type { ApplicationStatus } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';

export interface StudentInductionDialogProps {
  item: StudentInductionView | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Optional enriched metadata (selection stages, instructions, docs). */
  extras?: InductionDetailExtras;
  /** Optional 4-state status override (`Open` | `Upcoming` | `Closed` | `Completed`). */
  lifecycleStatus?: InductionLifecycleStatus;
  /** Marks clearly labelled sample inductions so submissions remain local demo state. */
  isDemo?: boolean;
  /** Existing demo-only application status override (prevents duplicate sample submit). */
  demoApplicationStatus?: {
    status: ApplicationStatus;
    submittedAt: string;
    remarks: string;
  } | null;
  /** Handles local prototype submission for sample inductions without altering real state. */
  onDemoSubmit?: (inductionId: string, payload: { whyJoin: string; skills: string }) => void;
}

function statusBadgeVariant(status: InductionLifecycleStatus) {
  if (status === 'Open') return 'success' as const;
  if (status === 'Upcoming') return 'warning' as const;
  if (status === 'Completed') return 'navy' as const;
  return 'default' as const;
}

export function StudentInductionDialog({
  item,
  open,
  onOpenChange,
  extras,
  lifecycleStatus,
  isDemo = false,
  demoApplicationStatus = null,
  onDemoSubmit,
}: StudentInductionDialogProps) {
  const { currentUser, submitInductionApplication } = usePlatform();
  const [whyJoin, setWhyJoin] = useState('');
  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState('');
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (open) {
      setWhyJoin('');
      setSkills('');
      setExperience('');
      setCustomAnswers({});
      setFeedback(null);
    }
  }, [open, item?.induction.id]);

  if (!item || !currentUser) return null;

  const { induction, club, windowState, membership, application, canApply } = item;
  const effectiveStatus: InductionLifecycleStatus = lifecycleStatus ?? windowState;
  const effectiveExtras =
    extras ??
    getDefaultInductionExtras(
      induction.title,
      induction.openingDate,
      induction.deadline
    );
  const existingApp = application ?? demoApplicationStatus;
  const allowSubmit =
    (isDemo ? effectiveStatus === 'Open' && !membership && !existingApp : canApply) &&
    !existingApp;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!whyJoin.trim() || !skills.trim()) {
      setFeedback({
        ok: false,
        message: 'Please explain why you want to join and list your skills or interests.',
      });
      return;
    }

    if (isDemo && onDemoSubmit) {
      onDemoSubmit(induction.id, { whyJoin: whyJoin.trim(), skills: skills.trim() });
      setFeedback({
        ok: true,
        message: `Sample application recorded for ${club?.name ?? 'this club'} (${induction.title}) in local demo state.`,
      });
      return;
    }

    const res = submitInductionApplication({
      inductionId: induction.id,
      whyJoin,
      skills,
      experience,
      customAnswers,
    });
    setFeedback(res);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-1/2 max-h-[88vh] max-w-2xl -translate-y-1/2 overflow-y-auto p-0">
        <div className="relative aspect-[16/6] w-full overflow-hidden bg-[#132542]">
          <img
            src={induction.banner}
            alt={induction.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060D1A]/85 via-[#060D1A]/30 to-transparent" />
          <div className="absolute right-5 bottom-3.5 left-5 flex flex-wrap items-center gap-2">
            {club && <Badge variant="navy">{club.category}</Badge>}
            <Badge variant={statusBadgeVariant(effectiveStatus)}>
              {effectiveStatus}
            </Badge>
            {isDemo && <Badge variant="warning">SAMPLE / DEMO</Badge>}
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <p className="text-xs font-medium text-[#52627A]">
              {club?.name ?? 'Campus Club'}
            </p>
            <DialogTitle className="font-editorial mt-1 text-xl font-semibold text-[#0F1B2D] sm:text-2xl">
              {induction.title}
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-sm leading-relaxed text-[#52627A]">
              {induction.intro}
            </DialogDescription>
          </div>

          <dl className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div>
                <dt className="text-[#52627A]">Application Window &amp; Deadline</dt>
                <dd className="font-semibold text-[#0F1B2D]">
                  {formatIsoDate(induction.openingDate)} –{' '}
                  {formatIsoDate(induction.deadline)}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <div>
                <dt className="text-[#52627A]">Eligibility Criteria</dt>
                <dd className="font-semibold text-[#0F1B2D]">
                  {induction.eligibility}
                </dd>
              </div>
            </div>
          </dl>

          {/* Selection Stages */}
          <div className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
              <ListChecks className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
              <span>Selection Stages</span>
            </h3>
            <ol className="space-y-2 text-xs">
              {effectiveExtras.stages.map((stage, idx) => (
                <li
                  key={stage.title}
                  className="flex items-start gap-3 rounded-lg border border-[#DCE3EE] bg-white px-3.5 py-2.5"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#132542] text-[10px] font-bold text-[#9FD0FF]">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-[#0F1B2D]">{stage.title}</p>
                      <span className="text-[11px] text-[#52627A]">{stage.dateHint}</span>
                    </div>
                    <p className="mt-0.5 text-[#52627A]">{stage.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Required Documents & Instructions */}
          <div className="space-y-2 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs">
            <h3 className="flex items-center gap-1.5 font-semibold text-[#0F1B2D]">
              <FileCheck2 className="h-4 w-4 text-[#3B6EA5]" strokeWidth={1.75} />
              <span>Required Documents &amp; Instructions</span>
            </h3>
            <p className="leading-relaxed text-[#52627A]">{effectiveExtras.instructions}</p>
            <ul className="list-disc space-y-1 pl-4 text-[#0F1B2D]">
              {effectiveExtras.requiredDocuments.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>

          {feedback?.ok ? (
            <div className="space-y-4 rounded-[10px] border border-[#17734A]/25 bg-[#ECF7F1] p-5 text-center">
              <CheckCircle2
                className="mx-auto h-9 w-9 text-[#17734A]"
                strokeWidth={1.75}
              />
              <div>
                <h3 className="text-base font-semibold text-[#0F1B2D]">
                  Application Submitted
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#52627A]">
                  {feedback.message} Submitting an application does not grant Club
                  Member access — membership is enabled only after club approval
                  and confirmation.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Button type="button" size="sm" onClick={() => onOpenChange(false)}>
                  Done
                </Button>
              </div>
            </div>
          ) : membership ? (
            <div className="flex flex-col items-start justify-between gap-3 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 sm:flex-row sm:items-center">
              <p className="text-xs text-[#0F1B2D]">
                You are already an approved member of{' '}
                <strong>{club?.name ?? 'this club'}</strong>.
              </p>
              {club && (
                <Button asChild variant="navy" size="sm">
                  <Link
                    to={`/member/clubs/${club.id}`}
                    onClick={() => onOpenChange(false)}
                  >
                    Open Club Workspace
                  </Link>
                </Button>
              )}
            </div>
          ) : existingApp ? (
            <div className="space-y-2.5 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#0F1B2D]">
                  Your Application Status
                </span>
                <Badge variant={getApplicationStatusTone(existingApp.status)}>
                  {existingApp.status}
                </Badge>
              </div>
              <p className="text-[#52627A]">
                Submitted on {formatIsoDate(existingApp.submittedAt)}
                {'updatedAt' in existingApp &&
                typeof existingApp.updatedAt === 'string' &&
                existingApp.updatedAt !== existingApp.submittedAt
                  ? ` · Updated ${formatIsoDate(existingApp.updatedAt)}`
                  : ''}
              </p>
              {existingApp.remarks && (
                <p className="rounded-md border border-[#3B6EA5]/20 bg-[#EEF3F9] px-3 py-2 text-[#0F1B2D]">
                  <strong>Club Remarks:</strong> {existingApp.remarks}
                </p>
              )}
              <p className="text-[11px] text-[#52627A]">
                Duplicate applications are blocked for this induction. You remain
                a non-member until the club approves and confirms membership.
              </p>
            </div>
          ) : !allowSubmit ? (
            <div className="flex items-start gap-2.5 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4 text-xs text-[#52627A]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
              <p>
                {effectiveStatus === 'Upcoming'
                  ? `Applications open on ${formatIsoDate(induction.openingDate)}. Check back when the cycle begins.`
                  : effectiveStatus === 'Completed'
                  ? 'This induction cycle has been completed and archived for reference.'
                  : 'This induction cycle is currently closed for new applications.'}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-2 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-3.5 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[#52627A]">Applicant:</span>{' '}
                  <strong className="text-[#0F1B2D]">{currentUser.name}</strong>
                </div>
                <div>
                  <span className="text-[#52627A]">Roll No:</span>{' '}
                  <strong className="text-[#0F1B2D]">{currentUser.rollNumber}</strong>
                </div>
                <div>
                  <span className="text-[#52627A]">Department:</span>{' '}
                  <strong className="text-[#0F1B2D]">{currentUser.department}</strong>
                </div>
                <div>
                  <span className="text-[#52627A]">Year:</span>{' '}
                  <strong className="text-[#0F1B2D]">{currentUser.year}</strong>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ind-why"
                  className="block text-xs font-semibold text-[#0F1B2D]"
                >
                  Why do you want to join? *
                </label>
                <textarea
                  id="ind-why"
                  rows={3}
                  required
                  value={whyJoin}
                  onChange={(e) => setWhyJoin(e.target.value)}
                  placeholder="Share your interest in the club and what you hope to learn or contribute..."
                  className="mt-1.5 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm text-[#0F1B2D] focus:border-[#3B6EA5] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ind-skills"
                  className="block text-xs font-semibold text-[#0F1B2D]"
                >
                  Skills &amp; Interests *
                </label>
                <input
                  id="ind-skills"
                  type="text"
                  required
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g., C++, Figma, debating, instrumentation, event logistics"
                  className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm text-[#0F1B2D] focus:border-[#3B6EA5] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ind-exp"
                  className="block text-xs font-semibold text-[#0F1B2D]"
                >
                  Prior Experience / Links (Optional)
                </label>
                <textarea
                  id="ind-exp"
                  rows={2}
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="Projects, school clubs, portfolios, or GitHub links..."
                  className="mt-1.5 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm text-[#0F1B2D] focus:border-[#3B6EA5] focus:outline-none"
                />
              </div>

              {induction.customQuestions.map((question, idx) => (
                <div key={question}>
                  <label
                    htmlFor={`ind-custom-${idx}`}
                    className="block text-xs font-semibold text-[#0F1B2D]"
                  >
                    {question}
                  </label>
                  <input
                    id={`ind-custom-${idx}`}
                    type="text"
                    value={customAnswers[question] ?? ''}
                    onChange={(e) =>
                      setCustomAnswers((prev) => ({
                        ...prev,
                        [question]: e.target.value,
                      }))
                    }
                    className="mt-1.5 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm text-[#0F1B2D] focus:border-[#3B6EA5] focus:outline-none"
                  />
                </div>
              ))}

              <p className="text-[11px] leading-relaxed text-[#52627A]">
                Note: Applying does not immediately grant Club Member access. The
                club Executive Body reviews applications and confirms selected
                members.
              </p>

              {feedback && !feedback.ok && (
                <p className="rounded-lg border border-[#B42318]/25 bg-[#FDF2F1] px-3 py-2 text-xs text-[#B42318]">
                  {feedback.message}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-2 border-t border-[#DCE3EE] pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Submit Application
                </Button>
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
