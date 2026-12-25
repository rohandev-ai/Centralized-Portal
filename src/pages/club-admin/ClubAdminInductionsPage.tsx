import { useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Calendar,
  ClipboardList,
  Edit3,
  FileText,
  Info,
  Plus,
  Trash2,
} from 'lucide-react';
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
  getDefaultInductionFields,
  getDefaultInductionStages,
  getSampleApplications,
  getSampleInductions,
  type InductionFieldType,
  type InductionFormField,
  type InductionStageTask,
} from '@/data/clubAdminDemoData';
import { getClubById } from '@/services/clubAdminPortal';
import { resolveInductionWindowState } from '@/services/studentPortal';
import type { InductionCampaign } from '@/types/platform';
import { formatIsoDate } from '@/utils/permissions';

const FIELD_TYPES: Array<{ value: InductionFieldType; label: string }> = [
  { value: 'short_text', label: 'Short text' },
  { value: 'long_text', label: 'Long text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone number' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'single_choice', label: 'Single choice' },
  { value: 'multiple_choice', label: 'Multiple choice' },
  { value: 'file_upload', label: 'File upload (placeholder)' },
];

type LifecycleLabel = 'Draft' | 'Upcoming' | 'Open' | 'Closed' | 'Completed';

interface DisplayInduction extends InductionCampaign {
  demoStatus?: 'Open' | 'Upcoming' | 'Closed';
  isDemo?: boolean;
}

export function ClubAdminInductionsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const {
    state,
    toggleClubInductionStatus,
    upsertInductionCampaign,
    archiveInductionCampaign,
  } = usePlatform();

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);

  // Per-induction local builder config (form fields, stages, status overrides, demo edits)
  const [fieldsByInd, setFieldsByInd] = useState<Record<string, InductionFormField[]>>({});
  const [stagesByInd, setStagesByInd] = useState<Record<string, InductionStageTask[]>>({});
  const [statusOverrides, setStatusOverrides] = useState<Record<string, LifecycleLabel>>({});
  const [demoEdits, setDemoEdits] = useState<Record<string, Partial<DisplayInduction>>>({});
  const [hiddenDemoIds, setHiddenDemoIds] = useState<string[]>([]);

  const { campaigns, hasDemoCampaigns } = useMemo(() => {
    const real: DisplayInduction[] = state.inductions
      .filter((i) => i.clubId === clubId && !i.archived)
      .map((i) => ({ ...i, isDemo: false }));
    if (!club || real.length >= 3) return { campaigns: real, hasDemoCampaigns: false };
    const sup: DisplayInduction[] = getSampleInductions(clubId, club.name, club.banner)
      .filter((s) => !hiddenDemoIds.includes(s.id))
      .slice(0, 3 - real.length)
      .map((s) => ({ ...s, ...demoEdits[s.id] }));
    return { campaigns: [...real, ...sup], hasDemoCampaigns: sup.length > 0 };
  }, [state.inductions, clubId, club, hiddenDemoIds, demoEdits]);

  const sampleAppsForClub = useMemo(() => getSampleApplications(clubId), [clubId]);

  const [detailTarget, setDetailTarget] = useState<DisplayInduction | null>(null);
  const [editing, setEditing] = useState<DisplayInduction | 'new' | null>(null);
  const [title, setTitle] = useState('');
  const [intro, setIntro] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [openingDate, setOpeningDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [draftFields, setDraftFields] = useState<InductionFormField[]>([]);
  const [draftStages, setDraftStages] = useState<InductionStageTask[]>([]);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<InductionFieldType>('short_text');
  const [newFieldReq, setNewFieldReq] = useState(true);
  const [newStageTitle, setNewStageTitle] = useState('');
  const [feedback, setFeedback] = useState('');

  if (!club) return null;

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const getFields = (camp: InductionCampaign): InductionFormField[] =>
    fieldsByInd[camp.id] ??
    (camp.customQuestions.length > 0
      ? camp.customQuestions.map((q, i) => ({
          id: `q-${i}`,
          label: q,
          type: 'long_text',
          required: true,
        }))
      : getDefaultInductionFields());

  const getStages = (camp: InductionCampaign): InductionStageTask[] =>
    stagesByInd[camp.id] ?? getDefaultInductionStages();

  const getLifecycle = (camp: DisplayInduction): LifecycleLabel =>
    statusOverrides[camp.id] ?? camp.demoStatus ?? resolveInductionWindowState(club, camp);

  const openEditor = (target: DisplayInduction | 'new') => {
    setEditing(target);
    if (target === 'new') {
      const today = new Date().toISOString().slice(0, 10);
      const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      setTitle(`${club.name} Induction Cycle`);
      setIntro('');
      setEligibility('1st & 2nd Year NITR Students');
      setOpeningDate(today);
      setDeadline(nextWeek);
      setDraftFields(getDefaultInductionFields());
      setDraftStages(getDefaultInductionStages());
    } else {
      setTitle(target.title);
      setIntro(target.intro);
      setEligibility(target.eligibility);
      setOpeningDate(target.openingDate);
      setDeadline(target.deadline);
      setDraftFields(getFields(target));
      setDraftStages(getStages(target));
    }
  };

  const addField = () => {
    if (!newFieldLabel.trim()) return;
    setDraftFields((prev) => [
      ...prev,
      {
        id: `fld-${Date.now()}`,
        label: newFieldLabel.trim(),
        type: newFieldType,
        required: newFieldReq,
      },
    ]);
    setNewFieldLabel('');
  };

  const moveField = (idx: number, dir: -1 | 1) => {
    setDraftFields((prev) => {
      const next = [...prev];
      const swap = idx + dir;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });
  };

  const addStage = () => {
    if (!newStageTitle.trim()) return;
    setDraftStages((prev) => [
      ...prev,
      {
        id: `stg-${Date.now()}`,
        title: newStageTitle.trim(),
        description: 'Configured selection round.',
        status: 'Pending',
      },
    ]);
    setNewStageTitle('');
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !intro.trim()) return;
    const customQuestions = draftFields.map((f) => f.label);

    if (editing && editing !== 'new' && editing.isDemo) {
      setDemoEdits((prev) => ({
        ...prev,
        [editing.id]: {
          title: title.trim(),
          intro: intro.trim(),
          eligibility: eligibility.trim() || 'All NITR Students',
          openingDate,
          deadline,
          customQuestions,
        },
      }));
      setFieldsByInd((p) => ({ ...p, [editing.id]: draftFields }));
      setStagesByInd((p) => ({ ...p, [editing.id]: draftStages }));
      notify('Updated sample induction cycle in local demo view.');
      setEditing(null);
      return;
    }

    const idToUse = editing && editing !== 'new' ? editing.id : undefined;

    const res = upsertInductionCampaign({
      id: idToUse,
      clubId,
      title: title.trim(),
      banner: editing && editing !== 'new' ? editing.banner : club.banner,
      intro: intro.trim(),
      eligibility: eligibility.trim() || 'All NITR Students',
      openingDate,
      deadline,
      customQuestions,
    });

    const targetKey = idToUse ?? campaigns[campaigns.length - 1]?.id;
    if (targetKey) {
      setFieldsByInd((p) => ({ ...p, [targetKey]: draftFields }));
      setStagesByInd((p) => ({ ...p, [targetKey]: draftStages }));
    }
    notify(res.message);
    if (res.ok) setEditing(null);
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        badge={
          <Badge variant={club.inductionStatus === 'OPEN' ? 'success' : 'default'}>
            Club Status: {club.inductionStatus}
          </Badge>
        }
        title="Inductions"
        description="Manage induction cycles, form builder fields, selection stages/tasks, and application windows."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const next = club.inductionStatus === 'OPEN' ? 'CLOSED' : 'OPEN';
                notify(toggleClubInductionStatus(clubId, next).message);
              }}
            >
              {club.inductionStatus === 'OPEN' ? 'Close Applications' : 'Open Applications'}
            </Button>
            <Button type="button" size="sm" onClick={() => openEditor('new')}>
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              <span>New Induction</span>
            </Button>
          </>
        }
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      {hasDemoCampaigns && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Induction cycles labelled{' '}
            <em>Sample Data</em> supplement sparse club records with Open, Upcoming, and Closed examples.
          </p>
        </div>
      )}

      {campaigns.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No active induction cycles"
          description="Create an induction campaign with a custom application form and selection stages."
          action={<Button type="button" size="sm" onClick={() => openEditor('new')}>New Induction</Button>}
        />
      ) : (
        <div className="space-y-4">
          {campaigns.map((camp) => {
            const status = getLifecycle(camp);
            const realAppCount = state.applications.filter((a) => a.inductionId === camp.id).length;
            const demoAppCount = camp.isDemo
              ? sampleAppsForClub.filter((a) => a.inductionId === camp.id).length
              : 0;
            const appCount = realAppCount + demoAppCount;
            const fields = getFields(camp);
            const stages = getStages(camp);
            return (
              <Card key={camp.id} className="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          status === 'Open'
                            ? 'success'
                            : status === 'Upcoming'
                            ? 'warning'
                            : 'default'
                        }
                      >
                        {status}
                      </Badge>
                      {camp.isDemo && <Badge variant="warning">Sample Data</Badge>}
                      <Badge variant="outline">{appCount} applications</Badge>
                      <Badge variant="outline">{fields.length} form fields</Badge>
                      <Badge variant="outline">{stages.length} stages</Badge>
                    </div>
                    <h2 className="text-base font-semibold text-[#0F1B2D]">{camp.title}</h2>
                    <p className="line-clamp-2 text-sm text-[#52627A]">{camp.intro}</p>
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#52627A]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
                        {formatIsoDate(camp.openingDate)} – {formatIsoDate(camp.deadline)}
                      </span>
                      <span>Eligibility: {camp.eligibility}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button type="button" variant="navy" size="sm" onClick={() => setDetailTarget(camp)}>
                      Details
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/club-admin/${clubId}/applications?induction=${camp.id}`}>
                        <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Applications ({appCount})</span>
                      </Link>
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => openEditor(camp)}>
                      <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Edit &amp; Form</span>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Induction Detail Modal */}
      <Dialog open={Boolean(detailTarget)} onOpenChange={(o) => !o && setDetailTarget(null)}>
        <DialogContent className="top-1/2 max-h-[88vh] max-w-2xl -translate-y-1/2 overflow-y-auto p-6">
          {detailTarget && (
            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary">{getLifecycle(detailTarget)}</Badge>
                  <span className="text-xs text-[#52627A]">
                    {formatIsoDate(detailTarget.openingDate)} – {formatIsoDate(detailTarget.deadline)}
                  </span>
                </div>
                <DialogTitle className="mt-2 font-editorial text-2xl font-semibold text-[#0F1B2D]">
                  {detailTarget.title}
                </DialogTitle>
                <DialogDescription className="mt-1.5 text-sm leading-relaxed text-[#52627A]">
                  {detailTarget.intro}
                </DialogDescription>
              </div>

              <div>
                <h4 className="text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                  Application Form Fields ({getFields(detailTarget).length})
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {getFields(detailTarget).map((f) => (
                    <li key={f.id} className="flex items-center justify-between gap-2 rounded-md border border-[#DCE3EE] bg-[#F5F8FC] px-3 py-2">
                      <span className="font-medium text-[#0F1B2D]">{f.label}</span>
                      <span className="shrink-0 text-[#52627A]">
                        {f.type.replace('_', ' ')} · {f.required ? 'Required' : 'Optional'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold tracking-[0.08em] text-[#52627A] uppercase">
                  Selection Stages / Tasks
                </h4>
                <ol className="mt-2 space-y-2 text-xs">
                  {getStages(detailTarget).map((s, idx) => (
                    <li key={s.id} className="flex items-start justify-between gap-3 rounded-md border border-[#DCE3EE] bg-white px-3 py-2.5">
                      <div>
                        <p className="font-semibold text-[#0F1B2D]">
                          {idx + 1}. {s.title}
                        </p>
                        <p className="mt-0.5 text-[#52627A]">{s.description}</p>
                      </div>
                      <Badge variant="outline">{s.status}</Badge>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE3EE] pt-4">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setStatusOverrides((p) => ({ ...p, [detailTarget.id]: 'Completed' }));
                      notify('Marked induction as Completed.');
                    }}
                  >
                    Mark Completed
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (detailTarget.isDemo) {
                        setHiddenDemoIds((prev) => [...prev, detailTarget.id]);
                        notify('Archived sample induction from local demo view.');
                      } else {
                        notify(archiveInductionCampaign(detailTarget.id, true).message);
                      }
                      setDetailTarget(null);
                    }}
                  >
                    <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Archive</span>
                  </Button>
                </div>
                <Button asChild size="sm">
                  <Link
                    to={`/club-admin/${clubId}/applications?induction=${detailTarget.id}`}
                    onClick={() => setDetailTarget(null)}
                  >
                    View Applications
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create / Edit Induction + Form Builder + Selection Stages */}
      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="top-1/2 max-h-[90vh] max-w-2xl -translate-y-1/2 overflow-y-auto p-6">
          <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
            {editing === 'new' ? 'Create New Induction' : 'Edit Induction & Form Builder'}
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs text-[#52627A]">
            Configure details, application form fields, and selection stages.
          </DialogDescription>

          <form onSubmit={handleSave} className="mt-4 space-y-5">
            <div className="space-y-3">
              <div>
                <label htmlFor="eb-ind-title" className="block text-xs font-semibold text-[#0F1B2D]">Title *</label>
                <input id="eb-ind-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none" />
              </div>
              <div>
                <label htmlFor="eb-ind-intro" className="block text-xs font-semibold text-[#0F1B2D]">Description &amp; Instructions *</label>
                <textarea id="eb-ind-intro" required rows={2} value={intro} onChange={(e) => setIntro(e.target.value)} className="mt-1 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm focus:border-[#3B6EA5] focus:outline-none" />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="eb-ind-elig" className="block text-xs font-semibold text-[#0F1B2D]">Eligibility</label>
                  <input id="eb-ind-elig" value={eligibility} onChange={(e) => setEligibility(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none" />
                </div>
                <div>
                  <label htmlFor="eb-ind-open" className="block text-xs font-semibold text-[#0F1B2D]">Opening Date</label>
                  <input id="eb-ind-open" type="date" value={openingDate} onChange={(e) => setOpeningDate(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none" />
                </div>
                <div>
                  <label htmlFor="eb-ind-close" className="block text-xs font-semibold text-[#0F1B2D]">Closing Date</label>
                  <input id="eb-ind-close" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm focus:border-[#3B6EA5] focus:outline-none" />
                </div>
              </div>
            </div>

            {/* Form Builder */}
            <div className="space-y-2.5 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4">
              <h4 className="text-xs font-semibold tracking-[0.08em] text-[#0F1B2D] uppercase">
                Application Form Builder
              </h4>
              <div className="space-y-1.5">
                {draftFields.map((f, idx) => (
                  <div key={f.id} className="flex items-center justify-between gap-2 rounded-md border border-[#DCE3EE] bg-white px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0F1B2D]">{f.label}</p>
                      <p className="text-[11px] text-[#52627A]">
                        {f.type.replace('_', ' ')} · {f.required ? 'Required' : 'Optional'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button type="button" onClick={() => moveField(idx, -1)} aria-label="Move up" className="cursor-pointer rounded p-1 text-[#52627A] hover:bg-[#EEF3F9]">
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => moveField(idx, 1)} aria-label="Move down" className="cursor-pointer rounded p-1 text-[#52627A] hover:bg-[#EEF3F9]">
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => setDraftFields((p) => p.filter((x) => x.id !== f.id))} aria-label="Remove field" className="cursor-pointer rounded p-1 text-[#B42318] hover:bg-[#FDF2F1]">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <input
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  placeholder="New field label..."
                  className="h-8 flex-1 rounded-md border border-[#DCE3EE] bg-white px-2.5 text-xs"
                />
                <select
                  value={newFieldType}
                  onChange={(e) => setNewFieldType(e.target.value as InductionFieldType)}
                  className="h-8 rounded-md border border-[#DCE3EE] bg-white px-2 text-xs"
                >
                  {FIELD_TYPES.map((ft) => (
                    <option key={ft.value} value={ft.value}>{ft.label}</option>
                  ))}
                </select>
                <label className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[#0F1B2D]">
                  <input type="checkbox" checked={newFieldReq} onChange={(e) => setNewFieldReq(e.target.checked)} className="accent-[#3B6EA5]" />
                  Req
                </label>
                <Button type="button" variant="outline" size="sm" onClick={addField}>
                  Add Field
                </Button>
              </div>
            </div>

            {/* Selection Stages */}
            <div className="space-y-2.5 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-4">
              <h4 className="text-xs font-semibold tracking-[0.08em] text-[#0F1B2D] uppercase">
                Selection Stages / Tasks
              </h4>
              <div className="space-y-1.5">
                {draftStages.map((s, idx) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 rounded-md border border-[#DCE3EE] bg-white px-3 py-2 text-xs">
                    <span className="font-medium text-[#0F1B2D]">{idx + 1}. {s.title}</span>
                    <button type="button" onClick={() => setDraftStages((p) => p.filter((x) => x.id !== s.id))} aria-label="Remove stage" className="cursor-pointer rounded p-1 text-[#B42318] hover:bg-[#FDF2F1]">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  value={newStageTitle}
                  onChange={(e) => setNewStageTitle(e.target.value)}
                  placeholder="Add stage (e.g., Technical Evaluation)..."
                  className="h-8 flex-1 rounded-md border border-[#DCE3EE] bg-white px-2.5 text-xs"
                />
                <Button type="button" variant="outline" size="sm" onClick={addStage}>Add Stage</Button>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" size="sm">Save Induction</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
