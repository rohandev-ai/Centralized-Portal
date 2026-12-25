import { useMemo, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import {
  Archive,
  Calendar,
  Edit3,
  Info,
  MapPin,
  Plus,
  Search,
  Users,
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
  getSampleClubEvents,
  getSampleParticipantsForDemoEvent,
} from '@/data/clubAdminDemoData';
import { getClubById } from '@/services/clubAdminPortal';
import { getRegistrationStatusTone } from '@/services/externalPortal';
import type { EventRegistrationStatus, PlatformEvent } from '@/types/platform';
import { formatIsoDate, getEventLifecycle } from '@/utils/permissions';

const REG_STATUSES: readonly EventRegistrationStatus[] = [
  'Registered',
  'Under Review',
  'Confirmed',
  'Waitlisted',
  'Cancelled',
];

function extractTeamInfo(note: string): { isTeam: boolean; teamName?: string } {
  const match = note.match(/team\s*[:\-]\s*([^.,;\n]+)/i);
  if (match) return { isTeam: true, teamName: match[1].trim() };
  if (/\bteam\b/i.test(note)) return { isTeam: true };
  return { isTeam: false };
}

interface DisplayEvent extends PlatformEvent {
  isDemo?: boolean;
}

interface ParticipantRow {
  id: string;
  name: string;
  email: string;
  registeredAt: string;
  status: EventRegistrationStatus;
  isTeam: boolean;
  teamName?: string;
  note?: string;
  isDemo: boolean;
}

/**
 * Club Admin / EB Events Management with integrated Participants / Registrations
 * drawer inside each event (no separate Registration nav section).
 * Real events display ONLY real `state.eventRegistrations`.
 * Clearly labelled sample events display sample participants (`isDemo: true`).
 */
export function ClubAdminEventsPage() {
  const { clubId = '' } = useParams<{ clubId: string }>();
  const {
    state,
    createEvent,
    updateEvent,
    updateEventRegistrationStatus,
  } = usePlatform();

  const club = useMemo(() => getClubById(state, clubId), [state, clubId]);
  const [demoEdits, setDemoEdits] = useState<Record<string, Partial<DisplayEvent>>>({});
  const [hiddenDemoIds, setHiddenDemoIds] = useState<string[]>([]);
  const [demoParticipantStatus, setDemoParticipantStatus] = useState<
    Record<string, EventRegistrationStatus>
  >({});

  const { events, hasDemoEvents } = useMemo<{
    events: DisplayEvent[];
    hasDemoEvents: boolean;
  }>(() => {
    const real: DisplayEvent[] = state.events
      .filter((e) => e.clubId === clubId && !e.archived)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((e) => ({ ...e, isDemo: false }));
    if (real.length >= 4) return { events: real, hasDemoEvents: false };
    const sup: DisplayEvent[] = getSampleClubEvents(clubId)
      .filter((s) => !hiddenDemoIds.includes(s.id))
      .slice(0, 4 - real.length)
      .map((s) => ({ ...s, ...demoEdits[s.id] }));
    return {
      events: [...real, ...sup].sort((a, b) => b.date.localeCompare(a.date)),
      hasDemoEvents: sup.length > 0,
    };
  }, [state.events, clubId, hiddenDemoIds, demoEdits]);

  const [editing, setEditing] = useState<DisplayEvent | 'new' | null>(null);
  const [title, setTitle] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('5:00 PM – 8:00 PM');
  const [venue, setVenue] = useState('');
  const [deadline, setDeadline] = useState('');
  const [requirements, setRequirements] = useState('');
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [allowExternal, setAllowExternal] = useState(false);
  const [externalNote, setExternalNote] = useState('');

  const [participantsEvent, setParticipantsEvent] = useState<DisplayEvent | null>(null);
  const [pQuery, setPQuery] = useState('');
  const [pStatus, setPStatus] = useState<'All' | EventRegistrationStatus>('All');
  const [feedback, setFeedback] = useState('');

  const participants = useMemo<ParticipantRow[]>(() => {
    if (!participantsEvent) return [];
    const q = pQuery.trim().toLowerCase();

    const rows: ParticipantRow[] = participantsEvent.isDemo
      ? getSampleParticipantsForDemoEvent(participantsEvent.id).map((sp) => ({
          id: sp.id,
          name: sp.name,
          email: sp.email,
          registeredAt: sp.registeredAt,
          status: demoParticipantStatus[sp.id] ?? sp.status,
          isTeam: sp.registrationType === 'Team',
          teamName: sp.teamName,
          isDemo: true,
        }))
      : state.eventRegistrations
          .filter((r) => r.eventId === participantsEvent.id)
          .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
          .map((r) => {
            const team = extractTeamInfo(r.note);
            return {
              id: r.id,
              name: r.studentName,
              email: r.email,
              registeredAt: r.registeredAt,
              status: r.status,
              isTeam: team.isTeam,
              teamName: team.teamName,
              note: r.note,
              isDemo: false,
            };
          });

    return rows
      .filter((r) => (pStatus === 'All' ? true : r.status === pStatus))
      .filter((r) => {
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          (r.teamName ?? '').toLowerCase().includes(q) ||
          (r.note ?? '').toLowerCase().includes(q)
        );
      });
  }, [participantsEvent, state.eventRegistrations, demoParticipantStatus, pQuery, pStatus]);

  if (!club) return null;

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3000);
  };

  const openEditor = (target: DisplayEvent | 'new') => {
    setEditing(target);
    if (target === 'new') {
      const evDate = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);
      const dlDate = new Date(Date.now() + 8 * 86400000).toISOString().slice(0, 10);
      setTitle('');
      setShortDesc('');
      setDate(evDate);
      setTime('5:00 PM – 8:00 PM');
      setVenue(club.meetingVenue);
      setDeadline(dlDate);
      setRequirements('Open to eligible participants.');
      setRegistrationOpen(true);
      setAllowExternal(false);
      setExternalNote('');
    } else {
      setTitle(target.title);
      setShortDesc(target.shortDescription);
      setDate(target.date);
      setTime(target.time);
      setVenue(target.venue);
      setDeadline(target.registrationDeadline);
      setRequirements(target.requirements);
      setRegistrationOpen(target.registrationOpen);
      setAllowExternal(Boolean(target.allowExternal));
      setExternalNote(target.externalEligibilityNote ?? '');
    }
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !shortDesc.trim()) return;

    const payload = {
      clubId,
      title: title.trim(),
      category: club.category,
      poster: editing && editing !== 'new' ? editing.poster : club.banner,
      shortDescription: shortDesc.trim(),
      fullDescription: shortDesc.trim(),
      date,
      time: time.trim(),
      venue: venue.trim() || club.meetingVenue,
      registrationDeadline: deadline || date,
      registrationOpen,
      requirements: requirements.trim() || 'Open to eligible participants.',
      schedule:
        editing && editing !== 'new'
          ? editing.schedule
          : [`${time.trim()} — Main session`],
      allowExternal,
      externalEligibilityNote: externalNote.trim() || undefined,
    };

    if (editing && editing !== 'new' && editing.isDemo) {
      setDemoEdits((prev) => ({ ...prev, [editing.id]: payload }));
      notify('Updated sample event in local demo view.');
      setEditing(null);
      return;
    }

    const res =
      editing && editing !== 'new'
        ? updateEvent(editing.id, payload)
        : createEvent(payload);
    notify(res.message);
    if (res.ok) setEditing(null);
  };

  return (
    <ContentContainer className="space-y-6">
      <PageHeader
        eyebrow={club.name}
        title="Events"
        description={`Create and manage ${club.name} events, registration windows, and participant lists. Registration management lives directly inside each event.`}
        actions={
          <Button type="button" size="sm" onClick={() => openEditor('new')}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>New Event</span>
          </Button>
        }
      />

      {feedback && (
        <div role="status" className="rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs font-medium text-[#0F1B2D]">
          {feedback}
        </div>
      )}

      {hasDemoEvents && (
        <div className="flex items-start gap-2 rounded-lg border border-[#3B6EA5]/25 bg-[#EEF3F9] px-4 py-2.5 text-xs text-[#0F1B2D]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6EA5]" strokeWidth={1.75} />
          <p>
            <strong>Prototype Preview:</strong> Events labelled <em>Sample Data</em>{' '}
            include sample participants for demonstration. Real events always show only real registrations.
          </p>
        </div>
      )}

      {events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No active club events"
          description="Create an event to publish it to the campus calendar."
          action={<Button type="button" size="sm" onClick={() => openEditor('new')}>Create Event</Button>}
        />
      ) : (
        <div className="space-y-4">
          {events.map((ev) => {
            const lc = getEventLifecycle(ev);
            const regCount = ev.isDemo
              ? getSampleParticipantsForDemoEvent(ev.id).length
              : state.eventRegistrations.filter(
                  (r) => r.eventId === ev.id && r.status !== 'Cancelled'
                ).length;
            return (
              <Card key={ev.id} className="overflow-hidden">
                <div className="flex flex-col sm:flex-row">
                  <div className="aspect-[16/9] w-full shrink-0 bg-[#132542] sm:aspect-auto sm:w-48">
                    <img src={ev.poster} alt={ev.title} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={lc === 'Completed' ? 'default' : lc === 'Ongoing' ? 'warning' : 'success'}>
                          {lc}
                        </Badge>
                        {ev.isDemo && <Badge variant="warning">Sample Data</Badge>}
                        <Badge variant={ev.allowExternal ? 'primary' : 'outline'}>
                          {ev.allowExternal ? 'External Open' : 'NITR Only'}
                        </Badge>
                        <Badge variant={ev.registrationOpen ? 'success' : 'danger'}>
                          {ev.registrationOpen ? 'Reg Open' : 'Reg Closed'}
                        </Badge>
                      </div>
                      <h2 className="text-base font-semibold text-[#0F1B2D]">{ev.title}</h2>
                      <p className="line-clamp-2 text-xs text-[#52627A]">{ev.shortDescription}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#52627A]">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
                          {formatIsoDate(ev.date)} · {ev.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#3B6EA5]" strokeWidth={1.75} />
                          {ev.venue}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#DCE3EE] pt-3">
                      <Button
                        type="button"
                        variant="navy"
                        size="sm"
                        onClick={() => {
                          setParticipantsEvent(ev);
                          setPQuery('');
                          setPStatus('All');
                        }}
                      >
                        <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Participants ({regCount})</span>
                      </Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => openEditor(ev)}>
                        <Edit3 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Edit</span>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (ev.isDemo) {
                            setDemoEdits((p) => ({
                              ...p,
                              [ev.id]: { ...p[ev.id], registrationOpen: !ev.registrationOpen },
                            }));
                            notify(`Sample event registration ${ev.registrationOpen ? 'closed' : 'reopened'} locally.`);
                          } else {
                            notify(updateEvent(ev.id, { registrationOpen: !ev.registrationOpen }).message);
                          }
                        }}
                      >
                        {ev.registrationOpen ? 'Close Reg' : 'Reopen Reg'}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (ev.isDemo) {
                            setDemoEdits((p) => ({
                              ...p,
                              [ev.id]: { ...p[ev.id], lifecycleOverride: 'Completed', registrationOpen: false },
                            }));
                            notify('Marked sample event as Completed locally.');
                          } else {
                            notify(updateEvent(ev.id, { lifecycleOverride: 'Completed', registrationOpen: false }).message);
                          }
                        }}
                      >
                        Mark Completed
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (ev.isDemo) {
                            setHiddenDemoIds((p) => [...p, ev.id]);
                            notify('Archived sample event from local demo view.');
                          } else {
                            notify(updateEvent(ev.id, { archived: true, registrationOpen: false }).message);
                          }
                        }}
                      >
                        <Archive className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Archive</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Participants / Registrations Modal */}
      <Dialog open={Boolean(participantsEvent)} onOpenChange={(o) => !o && setParticipantsEvent(null)}>
        <DialogContent className="top-1/2 max-h-[88vh] max-w-3xl -translate-y-1/2 overflow-y-auto p-6">
          {participantsEvent && (
            <div className="space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="navy">{participantsEvent.category}</Badge>
                  {participantsEvent.isDemo && <Badge variant="warning">Sample Data</Badge>}
                </div>
                <DialogTitle className="mt-2 font-editorial text-2xl font-semibold text-[#0F1B2D]">
                  Participants — {participantsEvent.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#52627A]">
                  {participantsEvent.isDemo
                    ? 'Displaying clearly labelled sample participants for this demo event only.'
                    : 'Showing real registration records only. Individual and team registrations are detected from submitted notes.'}
                </DialogDescription>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52627A]" />
                  <input
                    value={pQuery}
                    onChange={(e) => setPQuery(e.target.value)}
                    placeholder="Search participant, email, or team..."
                    className="h-9 w-full rounded-lg border border-[#DCE3EE] bg-[#F5F8FC] pr-3 pl-9 text-xs"
                  />
                </div>
                <select
                  value={pStatus}
                  onChange={(e) => setPStatus(e.target.value as 'All' | EventRegistrationStatus)}
                  className="h-9 rounded-lg border border-[#DCE3EE] bg-white px-3 text-xs"
                >
                  <option value="All">All Statuses</option>
                  {REG_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {participants.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No participants registered yet"
                  description="Registrations submitted by students or external guests for this event will appear here."
                />
              ) : (
                <div className="divide-y divide-[#DCE3EE] rounded-[10px] border border-[#DCE3EE]">
                  {participants.map((reg) => (
                    <div key={reg.id} className="flex flex-col gap-2.5 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-[#0F1B2D]">{reg.name}</p>
                          <Badge variant={getRegistrationStatusTone(reg.status)}>{reg.status}</Badge>
                          <Badge variant="outline">
                            {reg.isTeam ? (reg.teamName ? `Team: ${reg.teamName}` : 'Team') : 'Individual'}
                          </Badge>
                          {reg.isDemo && <Badge variant="warning">Sample</Badge>}
                        </div>
                        <p className="text-xs text-[#52627A]">
                          {reg.email} · Registered {formatIsoDate(reg.registeredAt)}
                        </p>
                        {reg.note && (
                          <p className="text-xs text-[#52627A]">Note: {reg.note}</p>
                        )}
                      </div>
                      <select
                        aria-label={`Update status for ${reg.name}`}
                        value={reg.status}
                        onChange={(e) => {
                          const next = e.target.value as EventRegistrationStatus;
                          if (reg.isDemo) {
                            setDemoParticipantStatus((p) => ({ ...p, [reg.id]: next }));
                            notify(`Updated sample participant status to "${next}" locally.`);
                          } else {
                            notify(updateEventRegistrationStatus(reg.id, next, '').message);
                          }
                        }}
                        className="h-8 rounded-md border border-[#DCE3EE] bg-[#F5F8FC] px-2.5 text-xs font-medium"
                      >
                        {REG_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create / Edit Event Modal */}
      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="top-1/2 max-h-[88vh] max-w-xl -translate-y-1/2 overflow-y-auto p-6">
          <DialogTitle className="font-editorial text-xl font-semibold text-[#0F1B2D]">
            {editing === 'new' ? 'Create Event' : 'Edit Event'}
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs text-[#52627A]">
            Configure schedule, registration dates, and eligibility.
          </DialogDescription>
          <form onSubmit={handleSave} className="mt-4 space-y-3.5">
            <div>
              <label htmlFor="eb-ev-title" className="block text-xs font-semibold text-[#0F1B2D]">Event Title *</label>
              <input id="eb-ev-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="eb-ev-desc" className="block text-xs font-semibold text-[#0F1B2D]">Description *</label>
              <textarea id="eb-ev-desc" required rows={3} value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} className="mt-1 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="eb-ev-date" className="block text-xs font-semibold text-[#0F1B2D]">Event Date</label>
                <input id="eb-ev-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
              </div>
              <div>
                <label htmlFor="eb-ev-dl" className="block text-xs font-semibold text-[#0F1B2D]">Registration Closing Date</label>
                <input id="eb-ev-dl" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
              </div>
              <div>
                <label htmlFor="eb-ev-time" className="block text-xs font-semibold text-[#0F1B2D]">Time</label>
                <input id="eb-ev-time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
              </div>
              <div>
                <label htmlFor="eb-ev-venue" className="block text-xs font-semibold text-[#0F1B2D]">Venue</label>
                <input id="eb-ev-venue" value={venue} onChange={(e) => setVenue(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
              </div>
            </div>
            <div>
              <label htmlFor="eb-ev-req" className="block text-xs font-semibold text-[#0F1B2D]">Requirements</label>
              <input id="eb-ev-req" value={requirements} onChange={(e) => setRequirements(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#DCE3EE] bg-white px-3 text-sm" />
            </div>
            <div className="space-y-2 rounded-[10px] border border-[#DCE3EE] bg-[#F5F8FC] p-3.5 text-xs">
              <label className="flex cursor-pointer items-center gap-2 font-medium text-[#0F1B2D]">
                <input type="checkbox" checked={registrationOpen} onChange={(e) => setRegistrationOpen(e.target.checked)} className="accent-[#3B6EA5]" />
                <span>Open event registration</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 font-medium text-[#0F1B2D]">
                <input type="checkbox" checked={allowExternal} onChange={(e) => setAllowExternal(e.target.checked)} className="accent-[#3B6EA5]" />
                <span>Allow external (non-NITR) participants</span>
              </label>
              {allowExternal && (
                <input value={externalNote} onChange={(e) => setExternalNote(e.target.value)} placeholder="External eligibility note..." className="mt-1 h-8 w-full rounded-md border border-[#DCE3EE] bg-white px-2.5 text-xs" />
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-[#DCE3EE] pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" size="sm">Save Event</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </ContentContainer>
  );
}
